/**
 * Cards that always face the camera, all drawn in one call: halos around lamps, flames, smoke, spray.
 * Fire and smoke are pictures from the library (a filmed loop of flames, photographed puffs), the rest
 * is computed in the shader.
 */
import * as THREE from "three";
import { pictures } from "./library";
import { FLAMES } from "./panes";

const NOISE = /* glsl */ `
float ch(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float cn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(ch(i), ch(i + vec2(1.0, 0.0)), f.x), mix(ch(i + vec2(0.0, 1.0)), ch(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p) { return 0.5 * cn(p) + 0.27 * cn(p * 2.1 + 3.1) + 0.15 * cn(p * 4.3 + 7.7) + 0.08 * cn(p * 8.9 + 1.3); }`;

const vert = /* glsl */ `
attribute vec4 aPos;
attribute vec4 aShape;
attribute vec3 aTint;
uniform float uUpright;
varying vec2 vUv;
varying vec4 vCard;
varying vec3 vTint;
varying float vDist;
varying float vUp;
#include <common>
#include <fog_pars_vertex>
void main() {
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  // a mirror looks at the world upside down (real.ts), but a flame keeps standing up: then turn it around instead
  right *= 1.0 - 2.0 * uUpright * step(up.y, 0.0);
  up = normalize(mix(up, vec3(0.0, 1.0, 0.0), uUpright));
  vec3 p = aPos.xyz + right * position.x * aShape.x + up * position.y * aShape.y;
  vec4 mvPosition = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  vUv = position.xy;
  vCard = vec4(aPos.w, aShape.zw, 0.0);
  vTint = aTint;
  vDist = -mvPosition.z;
  vUp = p.y;
  #include <fog_vertex>
}`;

/** Light on top of what is there. It covers nothing itself, so a mirror (`real.ts`) still shows the sky behind it. */
export const GLEAM = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } as const;

/** Each picture sets `col` (linear light) and `a`; `vUv` runs -0.5..0.5, `vCard` = strength, seed, age. */
const LOOKS = {
  /** What a lens makes of a lamp: a small hot core and a wide faint skirt. */
  halo: /* glsl */ `
    float d = length(vUv) * 2.0;
    float edge = clamp(1.0 - d, 0.0, 1.0);
    a = 0.75 * exp(-d * d * 42.0) + 0.3 * edge * edge * exp(-d * 3.2) + 0.05 * edge * edge;
    col = mix(vTint, vec3(1.0, 0.95, 0.85), exp(-d * d * 60.0));`,
  /** Tongues of fire: the filmed loop of flames, every card at a moment of its own, half of them mirrored. */
  flame: /* glsl */ `
    float seed = vCard.y;
    float y = vUv.y + 0.5;
    // the wind pulls at the tips
    float x = vUv.x + (cn(vec2(seed * 9.0, y * 1.6 - uTime * 0.9)) - 0.5) * 0.34 * y * y;
    vec2 p = vec2((fract(seed * 7.31) < 0.5 ? x : -x) + 0.5, y);
    // narrower toward the top, and never a straight edge at the border of the picture
    float side = smoothstep(0.5, 0.24 - 0.1 * y, abs(x) + 0.08 * (cn(vec2(vUv.x * 9.0 + seed * 30.0, y * 7.0 - uTime * 3.0)) - 0.5));
    // and round at the foot: a flame grows out of something, it does not stand on a line
    side *= smoothstep(0.0, 0.05 + 1.1 * x * x, y - 0.05 * cn(vec2(vUv.x * 14.0 + seed * 11.0, uTime * 2.0)));
    float heat = flameAt(p, uTime * (0.85 + 0.4 * fract(seed * 3.7)) + seed * 17.0) * side * (1.3 - 0.3 * y) * vCard.x;
    a = smoothstep(0.02, 0.5, heat) * 0.9;
    col = fireColor(heat * 1.18) * vTint;`,
  /** Billows of smoke: photographed puffs, turned so the light comes from the fire below (the tint). */
  smoke: /* glsl */ `
    float seed = vCard.y, age = vCard.z;
    float turn = 3.1416 + (fract(seed * 5.17) - 0.5) * 1.7 + age * (fract(seed * 2.3) - 0.5) * 1.6;
    float c = cos(turn), s = sin(turn);
    vec2 r = mat2(c, -s, s, c) * vUv;
    // the edge keeps churning
    r += (vec2(cn(r * 5.0 + seed * 40.0 + uTime * 0.21), cn(r * 5.0 - seed * 23.0 - uTime * 0.17)) - 0.5) * 0.075;
    float i = floor(fract(seed * 1.93) * 4.0);
    vec4 t = texture(uSmoke, (vec2(mod(i, 2.0), floor(i / 2.0)) + clamp(r + 0.5, 0.01, 0.99)) * 0.5);
    a = t.a * smoothstep(1.02, 0.72, length(vUv) * 2.0);
    float l = t.r * t.r;
    col = vTint * (0.16 + 1.5 * l * l);`,
  /** A handful of drops and a little spray between them. */
  drops: /* glsl */ `
    float d = length(vUv) * 2.0;
    vec2 q = vUv * 7.0 + vCard.y * 31.0;
    vec2 cell = floor(q);
    vec2 at = vec2(ch(cell), ch(cell + 9.0)) * 0.6 + 0.2;
    float r = 0.1 + 0.2 * ch(cell + 4.0);
    float drop = smoothstep(r, r * 0.6, length((fract(q) - at) * vec2(1.25, 0.85))) * step(ch(cell + 2.0), 0.75);
    float mist = 0.28 * fbm(vUv * 5.0 + vCard.y * 9.0) * (1.0 - vCard.z);
    a = max(drop * 0.9, mist) * smoothstep(1.0, 0.55, d);
    col = vTint * (0.7 + 0.8 * drop * smoothstep(0.2, -0.3, vUv.y));`,
} as const;
export type CardLook = keyof typeof LOOKS;

export class Cards {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private readonly pos: THREE.InstancedBufferAttribute;
  private readonly shape: THREE.InstancedBufferAttribute;
  private readonly tint: THREE.InstancedBufferAttribute;

  /** `floor`: the height of the ground, where dust that rolls over it thins out instead of ending in a straight line. */
  constructor(readonly count: number, look: CardLook, { upright = false, haze = 0.012, floor = -1000 }: { upright?: boolean; haze?: number; floor?: number } = {}) {
    const g = new THREE.InstancedBufferGeometry();
    const plane = new THREE.PlaneGeometry(1, 1);
    g.index = plane.index;
    g.setAttribute("position", plane.attributes.position);
    g.instanceCount = count;
    const attr = (n: number) => new THREE.InstancedBufferAttribute(new Float32Array(count * n), n).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("aPos", (this.pos = attr(4)));
    g.setAttribute("aShape", (this.shape = attr(4)));
    g.setAttribute("aTint", (this.tint = attr(3)));
    (this.tint.array as Float32Array).fill(1);
    const additive = look === "halo";
    const flame = look === "flame";
    const m = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uUpright: { value: upright ? 1 : 0 }, uHaze: { value: haze }, uFloor: { value: floor } }]),
      vertexShader: vert,
      fragmentShader: `
        uniform float uTime;
        uniform float uHaze;
        uniform float uFloor;
        varying float vUp;
        varying vec2 vUv;
        varying vec4 vCard;
        varying vec3 vTint;
        varying float vDist;
        #include <common>
        #include <fog_pars_fragment>
        ${NOISE}
        ${flame ? FLAMES : ""}
        ${look === "smoke" ? "uniform sampler2D uSmoke;" : ""}
        void main() {
          vec3 col = vec3(1.0);
          float a = 0.0;
          ${LOOKS[look]}
          ${flame ? "" : "a *= vCard.x * smoothstep(uFloor, uFloor + 1.4, vUp);"}
          ${additive || flame ? "a *= exp(-vDist * uHaze);" : ""}
          // dither: a wide faint glow would otherwise show its 8-bit steps as rings
          a += (ch(gl_FragCoord.xy * 0.37) - 0.5) / 255.0 * step(0.002, a);
          if (a < 0.003) discard;
          gl_FragColor = vec4(col, min(a, 1.0));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          ${additive || flame ? "" : "#include <fog_fragment>"}
          ${flame ? "gl_FragColor = vec4(gl_FragColor.rgb * gl_FragColor.a, gl_FragColor.a * 0.55);" : ""}
        }`,
      transparent: true,
      depthWrite: false,
      // flames give light and also cover a little of what is behind them, so a stack of them does not burn out to white
      ...(additive ? GLEAM : flame ? { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor } : {}),
      fog: true,
    });
    if (flame) m.uniforms.uFlames = { value: pictures.flames };
    if (look === "smoke") m.uniforms.uSmoke = { value: pictures.smoke };
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = additive || flame ? 4 : 3;
    this.mesh.userData.noMirror = true; // water and wet stones draw the lamps themselves (`Water`, `WetStreet`)
  }

  set(i: number, x: number, y: number, z: number, w: number, h: number, strength: number, seed = i * 0.37, age = 0) {
    this.pos.setXYZW(i, x, y, z, strength);
    this.shape.setXYZW(i, w, h, seed, age);
  }

  color(i: number, r: number, g: number, b: number) {
    this.tint.setXYZ(i, r, g, b);
  }

  /** Call once a frame after the cards were set (or once, for cards that never change). */
  commit(time = 0) {
    this.pos.needsUpdate = this.shape.needsUpdate = this.tint.needsUpdate = true;
    this.mesh.material.uniforms.uTime.value = time;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
