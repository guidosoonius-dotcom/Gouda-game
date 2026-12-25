"use client";

/**
 * What stands along a canal or a street, photographed once for its reflections. When the scene is
 * complete, both rows (quay, houses, trees, lamps) are drawn flat into one texture, seen from the
 * middle; water and wet stones then look up where a reflected ray meets that row. A true mirror
 * image would draw the whole set again every frame; this costs two texture reads per pixel.
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { warmAlso } from "./curtain";

export interface MirrorSpec {
  /** Where the rows begin, left and right of the middle, and how far behind that the fronts stand. */
  half: number;
  depth: number;
  /** The stretch along Z (from the far end to the near end) and the height that is kept. */
  from: number;
  to: number;
  height: number;
  /** Top of the quay wall, which stands `half` from the middle (0: none). */
  quay?: number;
  /** Something that crosses the water at this Z (a bridge). */
  crossZ?: number;
}

const W = 2048;
const H = 512;
const CROSS = 256;

/** Takes away what has no place in the picture (guards with their searchlight, beams, the boat); returns what puts it back. */
function hideMovers(gl: THREE.WebGLRenderer, scene: THREE.Scene) {
  const hidden: THREE.Object3D[] = [];
  scene.traverse((o) => {
    if (o.visible && o.userData.noMirror) (hidden.push(o), (o.visible = false));
  });
  return () => {
    hidden.forEach((o) => (o.visible = true));
    // the next shadow pass goes by the lights counted last: count them again, or it makes a second set of shaders
    gl.compile(NOTHING, new THREE.Camera(), scene);
  };
}
const NOTHING = new THREE.Object3D();

export function useMirror(spec: MirrorSpec) {
  const { gl, scene } = useThree();
  const rows = useMemo(() => {
    const t = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    t.texture.anisotropy = 4;
    return t;
  }, []);
  const cross = useMemo(() => new THREE.WebGLRenderTarget(CROSS, CROSS, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }), []);
  useEffect(() => () => (rows.dispose(), cross.dispose()), [rows, cross]);
  const uniforms = useMemo(
    () => ({
      uRows: { value: rows.texture },
      uCross: { value: cross.texture },
      uMirror: { value: new THREE.Vector4(spec.half, spec.half + spec.depth, spec.from, spec.to - spec.from) },
      uMirrorH: { value: new THREE.Vector3(spec.height, spec.quay ?? 0, spec.crossZ ?? -9999) },
      uMirrorOn: { value: 0 },
    }),
    [rows, cross, spec],
  );

  // drawn into a texture, without haze, every material needs a shader of its own: they compile behind the
  // curtain with the others
  useEffect(
    () =>
      warmAlso((gl) => {
        const restore = hideMovers(gl, scene); // their lights too: the number of lights is part of every shader
        const seen: THREE.Object3D[] = [];
        scene.traverseVisible((o) => void seen.push(o));
        // compile() also takes what is hidden; it only walks through what it is given, so it gets the list
        const list = { traverse: (f: (o: THREE.Object3D) => void) => seen.forEach(f), traverseVisible: () => {} };
        const { fog } = scene;
        scene.fog = null;
        gl.setRenderTarget(rows);
        const done = gl.compileAsync(list as unknown as THREE.Object3D, new THREE.OrthographicCamera(), scene);
        gl.setRenderTarget(null);
        scene.fog = fog;
        restore();
        return done;
      }),
    [scene, rows],
  );

  const frame = useRef(0);
  useFrame(() => {
    // the third frame: everything is mounted, instanced and lit, and the shadow map exists
    if (++frame.current !== 3) return;
    const restore = hideMovers(gl, scene);
    const { background, fog } = scene;
    const colour = gl.getClearColor(new THREE.Color());
    const alpha = gl.getClearAlpha();
    const auto = gl.shadowMap.autoUpdate;
    scene.background = null;
    scene.fog = null;
    gl.shadowMap.autoUpdate = false;
    gl.setClearColor(0x000000, 0);
    const mid = (spec.from + spec.to) / 2;
    const long = (spec.to - spec.from) / 2;
    const cam = new THREE.OrthographicCamera(-long, long, spec.height, 0, 0, spec.depth + 9);
    gl.setRenderTarget(rows);
    gl.clear();
    const autoClear = gl.autoClear;
    gl.autoClear = false;
    for (const side of [1, -1]) {
      cam.position.set(side * (spec.half - 0.3), 0, mid);
      cam.up.set(0, 1, 0);
      cam.lookAt(side * 100, 0, mid);
      rows.viewport.set(0, side > 0 ? H / 2 : 0, W, H / 2);
      rows.scissor.copy(rows.viewport);
      rows.scissorTest = true;
      gl.setRenderTarget(rows);
      gl.render(scene, cam);
    }
    rows.viewport.set(0, 0, W, H);
    rows.scissorTest = false;
    if (spec.crossZ !== undefined) {
      const c = new THREE.OrthographicCamera(-spec.half - 1, spec.half + 1, spec.height, 0, 0, 14);
      c.position.set(0, 0, spec.crossZ + 6);
      gl.setRenderTarget(cross);
      gl.clear();
      gl.render(scene, c);
    }
    gl.setRenderTarget(null);
    gl.autoClear = autoClear;
    gl.setClearColor(colour, alpha);
    gl.shadowMap.autoUpdate = auto;
    scene.background = background;
    scene.fog = fog;
    restore();
    uniforms.uMirrorOn.value = 1;
  });
  return uniforms;
}

/**
 * GLSL: `mirrorAt(p, r, blur)` gives the light a reflected ray `r` from world point `p` finds on the
 * rows, with how much of the sky it covers in `a`.
 */
export const MIRROR_GLSL = /* glsl */ `
uniform sampler2D uRows;
uniform sampler2D uCross;
uniform vec4 uMirror;
uniform vec3 uMirrorH;
uniform float uMirrorOn;
vec4 rowAt(float side, float z, float y, float lod) {
  float u = (z - uMirror.z) / uMirror.w;
  // the camera of the right-hand row (+X) sees Z run from left to right, the other one from right to left
  vec2 uv = vec2(side > 0.0 ? u : 1.0 - u, clamp(y / uMirrorH.x, 0.004, 0.996) * 0.5 + (side > 0.0 ? 0.5 : 0.0));
  return textureLod(uRows, uv, lod) * step(0.0, u) * step(u, 1.0) * step(y, uMirrorH.x);
}
vec4 mirrorAt(vec3 p, vec3 r, float blur) {
  if (uMirrorOn < 0.5) return vec4(0.0);
  float side = r.x < 0.0 ? -1.0 : 1.0;
  float ax = max(abs(r.x), 0.0005);
  float t = (uMirror.x - side * p.x) / ax;
  vec3 h = p + r * t;
  if (h.y > uMirrorH.y) {
    t = (uMirror.y - side * p.x) / ax;
    h = p + r * t;
  }
  float lod = clamp(log2(1.0 + t * blur), 0.0, 5.0);
  vec4 m = rowAt(side, h.z, h.y, lod);
  // a bridge in the way, for rays that run along the water
  if (uMirrorH.z > -9000.0 && r.z < 0.0 && p.z > uMirrorH.z) {
    float tc = (uMirrorH.z - p.z) / r.z;
    vec3 c = p + r * tc;
    if (abs(c.x) < uMirror.x + 1.0 && c.y < uMirrorH.x) {
      vec4 b = textureLod(uCross, vec2(c.x / (2.0 * uMirror.x + 2.0) + 0.5, c.y / uMirrorH.x), clamp(log2(1.0 + tc * blur), 0.0, 4.0));
      m = mix(m, b, clamp(b.a, 0.0, 1.0));
    }
  }
  m.a = clamp(m.a, 0.0, 1.0);
  return m;
}`;

/** A tileable field of small waves: slope in red and green, height in blue. Made once, in a few milliseconds. */
let ripples: THREE.DataTexture | null = null;
export function rippleTexture() {
  if (ripples) return ripples;
  const n = 256;
  const h = new Float32Array(n * n);
  const sx = new Float32Array(n * n);
  const sy = new Float32Array(n * n);
  let s = 77;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let k = 0; k < 44; k++) {
    // whole waves per tile, more of the small ones, mostly along one direction (the wind)
    const len = 2 + Math.floor(Math.pow(rnd(), 1.6) * 22);
    const a = (rnd() - 0.5) * 2.6 + (rnd() < 0.15 ? Math.PI / 2 : 0);
    const kx = Math.round(Math.sin(a) * len);
    const ky = Math.round(Math.cos(a) * len);
    if (!kx && !ky) continue;
    const amp = Math.pow(Math.hypot(kx, ky), -1.15);
    const ph = rnd() * Math.PI * 2;
    const w = (Math.PI * 2) / n;
    const cx = new Float32Array(n), dx = new Float32Array(n), cy = new Float32Array(n), dy = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      cx[i] = Math.cos(kx * i * w + ph); dx[i] = Math.sin(kx * i * w + ph);
      cy[i] = Math.cos(ky * i * w); dy[i] = Math.sin(ky * i * w);
    }
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const i = y * n + x;
        const cos = cx[x] * cy[y] - dx[x] * dy[y];
        const sin = dx[x] * cy[y] + cx[x] * dy[y];
        h[i] += amp * cos;
        sx[i] -= amp * kx * sin;
        sy[i] -= amp * ky * sin;
      }
  }
  const peak = (a: Float32Array) => a.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const ps = Math.max(peak(sx), peak(sy)), ph = peak(h);
  const data = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    data[i * 4] = 127.5 + (sx[i] / ps) * 127;
    data[i * 4 + 1] = 127.5 + (sy[i] / ps) * 127;
    data[i * 4 + 2] = 127.5 + (h[i] / ph) * 127;
    data[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(data, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return (ripples = t);
}
