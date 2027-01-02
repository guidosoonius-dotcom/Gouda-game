import * as THREE from "three";
import { RIDGE_Z, HOUSES, houseAt, roofAt } from "../layout";
import { Courier, type Gap } from "./courier";
import { Wearer } from "./wear";
import type { Want } from "./ground";
import { ease } from "./spring";
const CAP = 0.07;
const height = (x: number, z: number) => {
  const h = HOUSES.find((q) => x >= q.x0 - 0.02 && x <= q.x1 + 0.02);
  if (!h) return -20;
  const d = Math.abs(z - RIDGE_Z);
  return Math.max(h.ridge - h.slope * d + 0.05, h.ridge + CAP - h.slope * 0.35 * d - Math.max(0, d - 0.12) * 9);
};
type V3 = [number, number, number];
interface Shot { x: number; z: number; want: (t: number, c: Courier) => Want; act?: (t: number, c: Courier, once: (k: string, f: () => void) => void) => void; cam: (t: number, c: Courier) => { at: V3; to: V3; fov?: number }; light?: number }
const go = (vx: number, vz = 0, low = 1, look = 0): Want => ({ vx, vz, low, look });
const gap = (i: number, short = false): Gap => ({ from: HOUSES[i].x1, to: HOUSES[i + 1].x0, top: HOUSES[i + 1].ridge + CAP, short });
const mix3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const L = RIDGE_Z;
export const SHOTS: Record<string, Shot> = {
  sluipen: { x: 15.9, z: L + 1.1, light: 3,
    want: (t) => t < 1.5 ? go(0, 0, 1, t < 0.3 ? 0 : t < 1 ? 0.7 : -0.3) : t < 5.2 ? go(0.95) : t < 6.8 ? go(0.6, -0.8, 0.9) : t < 8.9 ? go(0.9, 0, 0.3) : go(0, 0, 1, t < 10 ? -0.5 : 0.4),
    cam: (t) => { const k = ease(4.4, 7.6, t), a = 0.75 - 1.95 * k, r = 4 + 0.9 * Math.sin(Math.PI * k) - 0.4 * k; return { at: [Math.sin(a) * r, 0.9 + 0.85 * k, Math.cos(a) * r], to: mix3([0.1, 0.4, 0], [0.5, 0.45, -0.1], k), fov: 46 }; } },
  springen: { x: 5.6, z: L, light: 9,
    want: (t, c) => (t < 0.5 ? go(0, 0, 1) : c.walk.x > 15 ? go(0, 0, 1, 0.3) : go(4.5, 0, 0)),
    act: (t, c, once) => { if (c.walk.x > 8.5) once("j", () => c.jump(gap(4))); },
    cam: () => ({ at: [-1.6, 0.9, 5.2], to: [0.7, 0.35, 0], fov: 46 }) },
  optrekken: { x: 25.6, z: L, light: 20,
    want: (t, c) => (t < 0.3 ? go(0, 0, 0.6) : c.walk.x > 32.9 ? go(0, 0, 1, 0.4) : go(4.4, 0, 0)),
    act: (t, c, once) => { if (c.walk.x > 27.6) once("j", () => c.jump(gap(6, true))); },
    cam: (t) => ({ at: mix3([-2.6, 1.1, 4.2], [-2.3, 0.2, 3.2], ease(1.8, 3, t)), to: [0.5, 0.4, 0], fov: 46 }) },
  uitglijden: { x: 34.1, z: L + 1.0, light: 30,
    want: (t, c) => (c.doing === "slip" ? go(0) : t < 1.5 ? go(0.95) : t < 4.8 ? go(0, 0, 1, 0.5) : go(0.45, -0.75)),
    act: (t, c, once) => { if (t > 1.45) once("s", () => c.slip()); },
    cam: () => ({ at: [1.9, 0.6, 3.4], to: [0.1, 0.25, 0], fov: 46 }) },
  rennen: { x: 83.4, z: L, light: 12,
    want: (t, c) => (t < 0.6 ? go(0, 0, 1) : c.walk.x < 90 ? go(4.5, 0, 0) : go(0, 0, 1, t % 2 < 1 ? 0.5 : -0.3)),
    cam: () => ({ at: [-3.5, 1.7, 1], to: [1.6, 0.35, -0.1], fov: 52 }) },
};
let wearer: Wearer | null = null, c: Courier | null = null, t = 0;
const eye = new THREE.Vector3(), look = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), me = new THREE.Vector3();
const done = new Set<string>();
export const SHOT = typeof window === "undefined" ? null : SHOTS[new URLSearchParams(window.location.search).get("shot") ?? ""] ?? null;
export function film(bones: Record<string, THREE.Bone>, root: THREE.Object3D, group: THREE.Group, camera: THREE.PerspectiveCamera, sim: { x: number; t: number; status: string }, dt: number) {
  const s = SHOT!;
  sim.status = "ready";
  if (!wearer) { root.rotation.set(0, 0, 0); root.position.set(0, 0, 0); wearer = new Wearer(bones); }
  const first = !c;
  c ??= new Courier(s.x, s.z, Math.PI / 2, height, RIDGE_Z);
  if (Object.assign(window).__roll) {
    t += dt;
    s.act?.(t, c, (k, f) => { if (!done.has(k)) (done.add(k), f()); });
    c.step(s.want(t, c), dt);
  }
  const n = c.now();
  group.position.set(n.x, n.y, n.z);
  group.rotation.y = n.yaw;
  wearer.wear(n.pose);
  sim.x = n.x;
  sim.t = (s.light ?? 0) + t;
  // the camera follows the body, not the feet: softly, and never in steps
  const yaw = new THREE.Vector3(n.pose[0], n.pose[1] - 0.6, n.pose[2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), n.yaw);
  me.set(n.x + yaw.x, n.y + yaw.y, n.z + yaw.z);
  const v = s.cam(t, c);
  const k = first ? 1 : 1 - Math.exp(-6 * dt), ky = first ? 1 : 1 - Math.exp(-4 * dt);
  a.copy(me).add(b.set(...v.at));
  eye.x += (a.x - eye.x) * k; eye.y += (a.y - eye.y) * ky; eye.z += (a.z - eye.z) * k;
  a.copy(me).add(b.set(...v.to));
  look.x += (a.x - look.x) * k; look.y += (a.y - look.y) * ky; look.z += (a.z - look.z) * k;
  camera.position.copy(eye);
  camera.lookAt(look);
  if (camera.fov !== (v.fov ?? 50)) { camera.fov = v.fov ?? 50; camera.updateProjectionMatrix(); }
  void houseAt; void roofAt;
}
