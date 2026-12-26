import * as THREE from "three";
import type { Air } from "./air";

/** The film grade of a scene: contrast and saturation (as the CSS filter had them), plus split
 *  toning (warm highlights, cold shadows) for the burning street. */
export interface Grade {
  contrast: number;
  saturate: number;
  split?: number;
  /** Seeing by moonlight: 0 to 1, how far colours fade to a cool grey where the picture is dark. What a lamp
   *  or a searchlight falls on keeps its colour. */
  night?: number;
  /** Film toe: how far black is lifted (display space, per channel), so shadows read as dense film
   *  rather than empty pixels, with a tint of their own (cool at night, warm by day). */
  lift?: [number, number, number];
  /** Low mist and light in the haze (see `air.ts`). */
  air?: Air;
}

const BASE = THREE.ShaderChunk.tonemapping_pars_fragment;
const HOOK = "vec3 CustomToneMapping( vec3 color ) { return color; }";
const f = (v: number) => v.toFixed(3);

/**
 * The grade runs inside the tone mapping of every material, so it costs a few instructions per
 * pixel and no extra pass. (As a CSS `filter` on the canvas it made the browser composite the whole
 * screen through an offscreen surface every frame.) Works in display space, like the CSS filter did.
 */
export function applyGrade({ contrast, saturate, split = 0, night = 0, lift = [0, 0, 0] }: Grade) {
  THREE.ShaderChunk.tonemapping_pars_fragment = BASE.replace(
    HOOK,
    `vec3 CustomToneMapping( vec3 color ) {
      color = ACESFilmicToneMapping( color );
      vec3 c = pow( clamp( color, 0.0, 1.0 ), vec3( 1.0 / 2.2 ) );
      float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
      c = mix( vec3( l ), c, ${f(saturate)} );
      ${night > 0 ? `c = mix( c, l * vec3( 0.82, 0.99, 1.24 ), ${f(night)} * ( 1.0 - smoothstep( 0.3, 0.7, l ) ) );` : ""}
      c = ( c - 0.5 ) * ${f(contrast)} + 0.5;
      c += ${f(split)} * mix( vec3( -0.03, 0.0, 0.06 ), vec3( 0.07, 0.025, -0.05 ), smoothstep( 0.08, 0.6, l ) );
      vec3 toe = vec3( ${lift.map(f).join(", ")} );
      c = toe + clamp( c, 0.0, 1.0 ) * ( 1.0 - toe );
      return pow( c, vec3( 2.2 ) );
    }`,
  );
}

/** What the grade above makes of a white surface that gives this much light: how bright the screen shows it, 0 to 1. */
export function shown(light: number, { contrast, lift = [0, 0, 0] }: Pick<Grade, "contrast" | "lift">) {
  const v = light / 0.6;
  const aces = (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081);
  const c = Math.pow(Math.min(Math.max(aces, 0), 1), 1 / 2.2);
  const toe = (lift[0] + lift[1] + lift[2]) / 3;
  return toe + Math.min(Math.max((c - 0.5) * contrast + 0.5, 0), 1) * (1 - toe);
}

/**
 * The way back: for a brightness on the screen (0 to 1, in `size` steps) how many times stronger the light in the
 * scene was than what the screen gives. Between two lamps that both show as white the picture no longer knows the
 * difference: toward white the answer climbs to `white`, gradually, so that a lamp on the edge of it does not flicker.
 */
export function unshown(grade: Pick<Grade, "contrast" | "lift">, white: number, size = 256) {
  const out = new Float32Array(size);
  let light = 0;
  for (let i = 1; i < size; i++) {
    const v = i / (size - 1);
    while (light < white && shown(light, grade) < v - 0.25 / (size - 1)) light += Math.max(0.0005, light * 0.004);
    const near = Math.max(0, (v - 0.94) / 0.06);
    out[i] = (light + Math.max(0, white - light) * near * near * near) / toLight(v);
  }
  return out;
}
/** What a screen makes of a value of a picture (sRGB). */
export const toLight = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
