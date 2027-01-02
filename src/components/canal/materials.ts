/**
 * Materials of the kit. `flat` wears the picture library (see detailShader.ts and library.ts): brick,
 * tiles, timber, stone, panes with rooms behind them, and what weather, water and fire did to it.
 */
import * as THREE from "three";
import { TUNING } from "@/game/tuning";
import { fragColor, fragCommon, fragHollow, fragLight, fragLights, fragNormal, fragRoughness, KIND, SEED } from "./detailShader";
import { leafMaterial, plantMaterial, plantShadow, sway } from "./foliage";
import { pictures, stof } from "./library";
import { OWN } from "./looks";

export { sway } from "./foliage";

/**
 * Light in the windows: positions (x, z, strength) of up to four fires (chapter 5) and a master
 * switch. At 0 every window is dark; `useWindowGlow` in Kit.tsx lights a few behind the blackout.
 */
export const glow = {
  uFire: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(0, 9999, 0)) },
  uWindowGlow: { value: 0 },
};

/** Surface families for the detail shader, stored per vertex as `kind`, by the name of the material. */
const { brick, roof, wood, stone, window: glass, soot, cobble, plaster, metal, bark, cloth, jute, paint, rubble } = KIND;
export const SURFACE: Record<string, number> = {
  Brick: brick, BrickDark: brick, Roof: roof, RoofRed: roof, Slate: roof, Wood: wood, WoodDark: wood, WoodTar: wood, WoodWhite: paint, Shutter: paint,
  Stone: stone, StonePale: stone, Sandstone: stone, Relief: stone, Cobble: cobble, Stucco: plaster, Lead: metal, Bark: bark,
  Awning: cloth, AwningPale: cloth, Jute: jute, JuteDark: jute, Sand: jute, Glass: glass, WindowDark: glass, Soot: soot, Rubble: rubble, Paper: plaster, Thatch: bark, Hay: bark,
};

/** What the place and the season do to everything that stands in it. */
export interface Place {
  /** Height of the water for walls that stand in it: a wet band, algae, moss. */
  water?: number;
  /** Height of the ground: hardly any light reaches the corner of a wall and the street. */
  floor?: number;
  /** How wet the roofs are after the rain: 0 damp, 1 they shine under the moon. */
  wet?: number;
  /** Hoarfrost and remains of snow, 0 to 1. */
  frost?: number;
  /** Rooms behind the windows, and the light in them; without it the panes are blacked out. */
  rooms?: [number, number, number];
}
const FAR = -1000;
const place = {
  uWaterLine: { value: FAR },
  uFloor: { value: FAR },
  uWet: { value: 0 },
  uFrost: { value: 0 },
  uRoomLight: { value: new THREE.Color(0, 0, 0) },
  uRooms: { value: pictures.rooms },
  uFlames: { value: pictures.flames },
  uKey: { value: new THREE.Vector3(0, 1, 0) },
};

/** Where the key light of the scene stands (`Night`). */
export const setKey = (x: number, y: number, z: number) => void place.uKey.value.set(x, y, z).normalize();

/** Sets the place of the scene that is mounted; call it without one when the scene goes. */
export function setPlace(p: Place = {}) {
  place.uWaterLine.value = p.water ?? FAR;
  place.uFloor.value = p.floor ?? FAR;
  place.uWet.value = p.wet ?? 0;
  place.uFrost.value = p.frost ?? 0;
  if (p.rooms) place.uRoomLight.value.setRGB(...p.rooms);
  define("ROOMS", !!p.rooms);
}

/** Vertex colours carry the base colour of a model, `kind` and `part` say what each piece is made of. */
function detailMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0.02 });
  if (!TUNING.gfx.detail) return m;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, glow, place, stof, { uTimeW: sway.uTime });
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nattribute float kind;\nattribute vec4 part;\nvarying float vKind;\nvarying float vSeed;\nvarying vec3 vWPos;\nvarying vec3 vWNor;\nvarying vec3 vPat;\nvarying vec4 vPart;",
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        bool own = kind > ${OWN - 0.5};
        float kd = own ? kind - ${OWN}.0 : kind;
        vKind = floor(kd + 0.001);
        vPart = part;
        float sd = (kd - vKind) * ${(1 / SEED).toFixed(2)};
        vec4 wp = vec4(transformed, 1.0);
        vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp;
          wn = mat3(instanceMatrix) * wn;
          // each copy of a model draws its own lots: other boards, other rooms, another lit window
          sd = fract(sd + dot(instanceMatrix[3].xyz, vec3(0.713, 0.317, 0.519)));
          // a house that is stretched gets taller panes, not stretched ones
          vPart.yw *= length(instanceMatrix[1].xyz);
        #endif
        vSeed = floor(fract(sd) * 255.0) / 255.0;
        vWPos = (modelMatrix * wp).xyz;
        vWNor = normalize(mat3(modelMatrix) * wn);
        vPat = vWPos;
        // a model that moves carries its pattern along (each copy starts at another place in it)
        if (own) {
          vWNor = objectNormal;
          vPat = transformed;
          #ifdef USE_INSTANCING
            vPat += vec3(1.7, 0.9, 2.3) * float(gl_InstanceID);
          #endif
        }`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${fragCommon}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${fragColor}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n${fragRoughness}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${fragNormal}`)
      .replace("#include <lights_fragment_begin>", fragLights)
      .replace("#include <aomap_fragment>", `#include <aomap_fragment>\n${fragHollow}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${fragLight}`);
  };
  return m;
}

export const MATERIALS = {
  flat: detailMaterial(),
  leaf: leafMaterial(),
  plant: plantMaterial(),
  lamp: new THREE.MeshStandardMaterial({ color: "#ffd98a", emissive: "#ffd27a", emissiveIntensity: 2.4, toneMapped: false }),
};
export const PLANT_SHADOW = plantShadow();
export type Kind = keyof typeof MATERIALS;
export const kindOf = (name: string): Kind => (name === "Lamp" ? "lamp" : name === "Leaf" ? "leaf" : "flat");

/** Changing a define recompiles the kit material once, so it happens before a minigame's warm-up. */
function define(name: string, on: boolean) {
  const m = MATERIALS.flat;
  if ((name in (m.defines ?? {})) === on) return;
  const { [name]: _, ...rest } = (m.defines ?? {}) as Record<string, string>;
  m.defines = on ? { ...rest, [name]: "" } : rest;
  m.needsUpdate = true;
}

/** Puts the picture library on the kit, with or without relief. */
export function setLibrary({ colour, relief }: { colour: THREE.DataArrayTexture; relief: THREE.DataArrayTexture | null }) {
  stof.uStof.value = colour;
  stof.uRelief.value = relief;
  define("HIFI", !!relief);
}
