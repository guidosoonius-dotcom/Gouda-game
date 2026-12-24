/**
 * Cards that always face the camera, all drawn in one call: halos around lamps, flames, smoke, spray. The
 * picture is computed in the shader, so there is no texture and nothing looks blurred up close.
 */
import * as THREE from "three";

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
#include <common>
#include <fog_pars_vertex>
void main() {
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = normalize(mix(vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), vec3(0.0, 1.0, 0.0), uUpright));
  vec3 p = aPos.xyz + right * position.x * aShape.x + up * position.y * aShape.y;
  vec4 mvPosition = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  vUv = position.xy;
  vCard = vec4(aPos.w, aShape.zw, 0.0);
  vTint = aTint;
  vDist = -mvPosition.z;
  #include <fog_vertex>
}`;

/** Each picture sets `col` (linear light) and `a`; `vUv` runs -0.5..0.5, `vCard` = strength, seed, age. */
const LOOKS = {
  /** What a lens makes of a lamp: a small hot core and a wide faint skirt. */
  halo: /* glsl */ `
    float d = length(vUv) * 2.0;
    float edge = clamp(1.0 - d, 0.0, 1.0);
    a = 0.75 * exp(-d * d * 42.0) + 0.3 * edge * edge * exp(-d * 3.2) + 0.05 * edge * edge;
    col = mix(vTint, vec3(1.0, 0.95, 0.85), exp(-d * d * 60.0));`,
  /** Tongues of fire: noise that rushes upward, hot and white low down, tearing into red tips. */
  flame: /* glsl */ `
    float y = vUv.y + 0.5;
    float seed = vCard.y;
    vec2 q = vec2(vUv.x * 2.6 + seed * 7.0, y * 2.2 - uTime * (1.7 + 0.5 * fract(seed * 3.7)));
    float warp = fbm(q * 0.9 + 11.0) - 0.5;
    float n = fbm(q + vec2(warp * 1.3, -warp * 0.6));
    float x = vUv.x + (fbm(vec2(seed * 5.0, y * 1.8 - uTime * 1.2)) - 0.5) * 0.5 * y;
    float body = 1.0 - smoothstep(0.06, 0.46 - 0.34 * y, abs(x));
    float heat = body * (1.25 - 1.15 * y) + (n - 0.5) * (0.8 + 1.3 * y) - 0.14;
    // nothing may reach the border of the card: the tips tear off well inside it
    heat -= 1.2 * smoothstep(0.72, 1.0, y) + 1.2 * smoothstep(0.36, 0.5, abs(vUv.x));
    heat *= smoothstep(0.0, 0.12, y);
    a = smoothstep(0.05, 0.5, heat) * (0.75 - 0.35 * y);
    col = mix(vec3(0.42, 0.035, 0.0), vec3(0.85, 0.2, 0.015), smoothstep(0.1, 0.5, heat));
    col = mix(col, vec3(1.0, 0.5, 0.12), smoothstep(0.5, 0.85, heat));
    col = mix(col, vec3(1.0, 0.78, 0.42), smoothstep(0.85, 1.25, heat));
    col *= 0.95 * vTint;`,
  /** Billows of smoke that churn as they rise, lit from below by the fire (the tint). */
  smoke: /* glsl */ `
    float seed = vCard.y, age = vCard.z;
    float c = cos(seed * 6.28 + age * 0.9), s = sin(seed * 6.28 + age * 0.9);
    vec2 r = mat2(c, -s, s, c) * vUv;
    vec2 q = r * (3.2 - age) + seed * 17.0;
    float w = fbm(q * 0.8 + uTime * 0.08);
    float n = fbm(q + w * 1.6 - vec2(0.0, uTime * 0.12));
    float d = length(vUv) * 2.0;
    a = smoothstep(1.0, 0.25, d + (0.5 - n) * 1.1) * smoothstep(0.1, 0.6, n + 0.25);
    // rounder than it is: lit where the billow turns toward the light below
    float lit = clamp(0.55 - vUv.y * 1.3 + (n - 0.5) * 1.5, 0.0, 1.0);
    col = vTint * (0.35 + 0.95 * lit);`,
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

  constructor(readonly count: number, look: CardLook, { upright = false, haze = 0.012 }: { upright?: boolean; haze?: number } = {}) {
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
    const additive = look === "halo" || look === "flame";
    const m = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uUpright: { value: upright ? 1 : 0 }, uHaze: { value: haze } }]),
      vertexShader: vert,
      fragmentShader: `
        uniform float uTime;
        uniform float uHaze;
        varying vec2 vUv;
        varying vec4 vCard;
        varying vec3 vTint;
        varying float vDist;
        #include <common>
        #include <fog_pars_fragment>
        ${NOISE}
        void main() {
          vec3 col = vec3(1.0);
          float a = 0.0;
          ${LOOKS[look]}
          a *= vCard.x;
          ${additive ? "a *= exp(-vDist * uHaze);" : ""}
          // dither: a wide faint glow would otherwise show its 8-bit steps as rings
          a += (ch(gl_FragCoord.xy * 0.37) - 0.5) / 255.0 * step(0.002, a);
          if (a < 0.003) discard;
          gl_FragColor = vec4(col, min(a, 1.0));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          ${additive ? "" : "#include <fog_fragment>"}
        }`,
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      fog: true,
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = additive ? 4 : 3;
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
