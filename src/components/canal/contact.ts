import * as THREE from "three";
import type { ModelName } from "./Kit";
import { UNMIRRORED } from "./real";

/**
 * Hardly any light gets to the ground right under a thing that stands on it. Without that dark spot wheels, hooves
 * and shoes seem to float, above all in the shade, where nothing throws a shadow of its own. All of them together
 * are one draw call: soft dark spots laid over the ground (`Contact.tsx`).
 */

/** One spot in the frame of whatever stands there (m): its middle, width and length, how dark it is (0..1) and how much of it is even (0: a round blur, 0.7: a box with soft edges). */
export type Spot = [x: number, z: number, wide: number, long: number, dark: number, even?: number];

/** The things of the kit, where they touch the ground. `Model` and `Instanced` lay these by themselves. */
export const FEET: Partial<Record<ModelName, Spot[]>> = {
  fiets: [[0, 0.52, 0.16, 0.6, 0.8], [0, -0.52, 0.16, 0.6, 0.8], [0, 0, 0.6, 2, 0.3]],
  handkar: [[0.73, -0.2, 0.24, 0.6, 0.75], [-0.73, -0.2, 0.24, 0.6, 0.75], [0, -0.2, 1.9, 2.1, 0.45, 0.35]],
  zijspan: [[0.13, 0.05, 1.7, 2.6, 0.68, 0.45]],
  vracht: [[0.05, 0.4, 1.4, 2.1, 0.75, 0.62]],
  zandzakken: [[0, 0.27, 4.5, 1.5, 0.7, 0.65]],
  zak: [[0, 0, 1.15, 0.78, 0.7, 0.4]],
  puin: [[0, 0, 4.2, 4.1, 0.6, 0.55]],
  schilderhuis: [[0, 0, 1.9, 1.9, 0.75, 0.62]],
  // the hut and the wall of bags before it, each its own: one spot under both was a black pit in the pavement
  wachtpost: [[0, 0, 1.9, 1.9, 0.72, 0.55], [-1.5, 0, 1.2, 4, 0.62, 0.5]],
  aanplakbord: [[0, 0, 1.7, 0.42, 0.55, 0.3]],
  lantaarn: [[0, 0, 0.5, 0.5, 0.8]],
  verduisterlamp: [[0, 0, 0.95, 0.95, 0.75, 0.35]],
  boom_kaal: [[0, 0, 1.3, 1.3, 0.7, 0.2]],
  knotwilg: [[0, 0, 1.7, 1.7, 0.7, 0.35]],
};
/** Someone on their feet, with room for a step. */
const PERSON: Spot = [0, 0.03, 0.62, 0.92, 0.66];

/** More than any scene has. */
const MAX = 160;
/** Just above the ground (m), how high the highest pavement lies, and the distances between which the spots fade out. */
const ABOVE = 0.012;
const HIGHEST = 0.2;
const FADE = [34, 60];

interface Moving {
  object: THREE.Object3D;
  spots: Spot[];
  person: boolean;
}
const still = new Map<symbol, { at: THREE.Matrix4[]; spots: Spot[] }>();
const moving = new Set<Moving>();
let version = 0;

/** These stand still. Gives back how to take them away again. */
export function standsAt(at: THREE.Matrix4[], spots: Spot[]) {
  const key = Symbol();
  still.set(key, { at, spots });
  version++;
  return () => {
    still.delete(key);
    version++;
  };
}
/** This one goes about; its spots may change as it goes. */
export function goesOn(object: THREE.Object3D, spots: Spot[], person = false) {
  const one = { object, spots, person };
  moving.add(one);
  return () => void moving.delete(one);
}
export const walks = (object: THREE.Object3D) => goesOn(object, [PERSON], true);

const shown = (o: THREE.Object3D | null): boolean => !o || (o.visible && shown(o.parent));

export class ContactSpots {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private at = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage);
  private size = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage);
  private fixed = 0;
  private seen = -1;
  /** Spots laid at the moment. */
  count = 0;

  constructor() {
    const g = new THREE.InstancedBufferGeometry();
    const plane = new THREE.PlaneGeometry(2, 2);
    g.index = plane.index;
    g.setAttribute("position", plane.attributes.position);
    g.setAttribute("aAt", this.at);
    g.setAttribute("aSize", this.size);
    g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        attribute vec4 aAt;    // place, and which way it faces
        attribute vec4 aSize;  // width, length, dark, even
        varying vec2 vAt;
        varying vec2 vLook;
        void main() {
          vec2 p = position.xy * aSize.xy * 0.5;
          float s = sin(aAt.w), c = cos(aAt.w);
          vec4 seen = viewMatrix * vec4(aAt.x + p.x * c + p.y * s, aAt.y, aAt.z - p.x * s + p.y * c, 1.0);
          gl_Position = projectionMatrix * seen;
          vAt = position.xy;
          vLook = vec2(aSize.z * (1.0 - smoothstep(${FADE.map((v) => v.toFixed(1)).join(", ")}, -seen.z)), aSize.w);
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vAt;
        varying vec2 vLook;
        void main() {
          float k = 1.0 - length(max(abs(vAt) - vLook.y, 0.0)) / (1.0 - vLook.y);
          if (k <= 0.0) discard;
          gl_FragColor = vec4(0.0, 0.0, 0.0, vLook.x * k * k * (1.7 - 0.7 * k));
        }`,
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.layers.set(UNMIRRORED);
    this.mesh.frustumCulled = false;
    // before the other see-through things: smoke, spray, light
    this.mesh.renderOrder = -1;
  }

  private add(m: THREE.Matrix4, [x, z, wide, long, dark, even = 0]: Spot) {
    if (this.count >= MAX || dark < 0.02) return;
    const e = m.elements;
    const s = Math.hypot(e[8], e[10]);
    this.at.setXYZW(this.count, e[12] + x * e[0] + z * e[8], e[13] + ABOVE, e[14] + x * e[2] + z * e[10], Math.atan2(e[8], e[10]));
    this.size.setXYZW(this.count++, wide * s, long * s, dark, even);
  }

  /** Whoever stands has a spot round the feet, whoever lies down one as long as the body. */
  private body(m: THREE.Matrix4, [, z, wide, long, dark]: Spot) {
    if (this.count >= MAX) return;
    const e = m.elements;
    const [ux, uz, tall] = [e[4], e[6], Math.hypot(e[4], e[5], e[6])];
    const flat = Math.hypot(ux, uz) / tall;
    const yaw = flat > 0.3 ? Math.atan2(ux, uz) : Math.atan2(e[8], e[10]);
    // a head and a bit past the middle of a body of 1.7 m
    const [ahead, l] = [z * (1 - flat) + 0.82 * flat, long + 1.1 * flat];
    this.at.setXYZW(this.count, e[12] + Math.sin(yaw) * ahead, e[13] - 0.13 * flat + ABOVE, e[14] + Math.cos(yaw) * ahead, yaw);
    this.size.setXYZW(this.count++, wide * (1 + 0.5 * flat), l, dark, 0.4 * flat);
  }

  /** Puts every spot where its owner is now. */
  lay() {
    if (this.seen !== version) {
      this.count = 0;
      // what lies on top of something else does not touch the ground
      for (const { at, spots } of still.values()) for (const m of at) if (m.elements[13] < HIGHEST) for (const s of spots) this.add(m, s);
      this.fixed = this.count;
      this.seen = version;
    }
    this.count = this.fixed;
    for (const { object, spots, person } of moving) {
      if (!shown(object)) continue;
      object.updateWorldMatrix(true, false);
      if (person) this.body(object.matrixWorld, spots[0]);
      else for (const s of spots) this.add(object.matrixWorld, s);
    }
    this.mesh.geometry.instanceCount = this.count;
    this.at.needsUpdate = this.size.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
