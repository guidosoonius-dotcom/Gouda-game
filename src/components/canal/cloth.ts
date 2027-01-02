/**
 * What makes the people's clothes cloth: folds, seams, and the dark in between. `assets/blender/cloth.py` lets the
 * clothes of each figure buckle by themselves and writes down what comes of it, in the layout of the figure's own
 * texture: how steeply the cloth climbs to the right and downward, and how much light gets in. `rimmed` (Figure.ts)
 * bends the light with it, so the figures stay as light as they were.
 */
import * as THREE from "three";
import { suspend, preload } from "suspend-react";
import { useLayoutEffect } from "react";
import { asset } from "@/lib/asset";
import { useGameStore } from "@/store/useGameStore";
import { NOISE } from "./surface";
import { stof } from "./library";

export const WORN = ["koerier", "soldaat", "man", "vrouw"] as const;
export type Worn = (typeof WORN)[number];
export const isWorn = (name: string): name is Worn => (WORN as readonly string[]).includes(name);
/** As in cloth.py: metres of height per width of the picture at full white, and the lightest shade. */
const STEEP = 1.6;
const SHADE = 1.5;

function texture(data: Uint8Array, px: number) {
  const t = new THREE.DataTexture(data, px, px);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
/** No folds at all: for whoever has no sheet, or whose sheet did not arrive. */
export const FLAT = texture(Uint8Array.of(128, 128, Math.round(255 / SHADE), 255), 1);
/** The sheet each person wears now; their materials hold on to these. */
export const WEAR: Record<Worn, { value: THREE.Texture }> = { koerier: { value: FLAT }, soldaat: { value: FLAT }, man: { value: FLAT }, vrouw: { value: FLAT } };
/** For boats, birds and the horse: no cloth at all. */
export const SMOOTH = { value: FLAT as THREE.Texture };
/** For the passers-by: cloth, of which the folds are in the model. */
export const PLAIN = { value: FLAT as THREE.Texture };

/** Three grey squares side by side become red, green and blue of one. */
export function repack(sheet: Uint8ClampedArray, px: number) {
  const out = new Uint8Array(px * px * 4);
  for (let y = 0, o = 0; y < px; y++) {
    for (let x = 0; x < px; x++, o += 4) {
      const i = (y * px * 3 + x) * 4;
      out[o] = sheet[i];
      out[o + 1] = sheet[i + px * 4];
      out[o + 2] = sheet[i + px * 8];
      out[o + 3] = 255;
    }
  }
  return out;
}

async function load(_: string, name: Worn, hifi: boolean) {
  try {
    const px = hifi ? 1024 : 512;
    const answer = await fetch(asset(`/img/people/${name}.webp`));
    if (!answer.ok) return FLAT;
    const img = await createImageBitmap(await answer.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
    const canvas = Object.assign(document.createElement("canvas"), { width: px * 3, height: px });
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0, px * 3, px);
    img.close();
    return texture(repack(ctx.getImageData(0, 0, px * 3, px).data, px), px);
  } catch {
    // a coat without folds is no reason to stop the game
    return FLAT;
  }
}
const KEY = "wear";
export function preloadWear(names: readonly string[]) {
  if (typeof window === "undefined") return;
  for (const n of names) if (isWorn(n)) preload(load, [KEY, n, useGameStore.getState().settings.hifi]);
}
/** The sheet of a person, loaded before the scene opens. */
export function useWear(name: Worn) {
  const hifi = useGameStore((s) => s.settings.hifi);
  const sheet = suspend(load, [KEY, name, hifi]);
  useLayoutEffect(() => void (WEAR[name].value = sheet), [name, sheet]);
  return WEAR[name];
}

/** GLSL for it. `bare`: skin, which has no folds and no nap. */
export const WEAR_PARS = /* glsl */ `
uniform sampler2D uWear;
uniform float uNap;                    // 1 for people: wool has a nap, a boat does not
${NOISE}
vec3 worn;
float bare;
vec4 nap;`;
export const WEAR_COLOUR = /* glsl */ `
#ifdef USE_MAP
  worn = texture2D(uWear, vMapUv).xyz;
  worn.xy = (worn.xy - ${(128 / 255).toFixed(5)}) * ${(2 * STEEP).toFixed(2)};
  worn.z *= ${SHADE.toFixed(2)} * uNap + ${((255 / Math.round(255 / SHADE)) as number).toFixed(4)} * (1.0 - uNap);
  bare = smoothstep(1.2, 1.5, diffuseColor.r / max(diffuseColor.b, 0.01)) * smoothstep(0.16, 0.3, diffuseColor.r);
  // the nap of wool: tufts of half a centimetre, gone before they are smaller than a pixel
  vec2 tuft = vMapUv * 330.0;
  nap = mix(vec4(0.5), vnoise4(tuft), uNap * (1.0 - bare) * (1.0 - smoothstep(0.35, 1.1, length(fwidth(tuft)))));
  diffuseColor.rgb *= worn.z * (0.72 + 0.56 * nap.z);
#endif`;
export const WEAR_NORMAL = /* glsl */ `
#ifdef USE_MAP
{
  vec2 climb = worn.xy * mix(1.0, 0.35, bare) + (nap.xy - 0.5) * 1.1;
  vec2 dH = vec2(dot(climb, dFdx(vMapUv)), dot(climb, dFdy(vMapUv)));
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
  vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
  float area = dot(sx, r1) * faceDirection;
  normal = normalize(abs(area) * normal - sign(area) * (dH.x * r1 + dH.y * r2));
}
#endif`;
/** In the folds there is little of the light from all around. */
export const WEAR_HOLLOW = /* glsl */ `
#ifdef USE_MAP
  float hollow = clamp(worn.z, 0.0, 1.0);
  reflectedLight.indirectDiffuse *= 0.35 + 0.65 * hollow;
  reflectedLight.indirectSpecular *= hollow;
#endif`;
export const wearUniforms = (sheet: { value: THREE.Texture }) => ({ uWear: sheet, uNap: { value: sheet === SMOOTH ? 0 : 1 }, uRnd: stof.uRnd });
