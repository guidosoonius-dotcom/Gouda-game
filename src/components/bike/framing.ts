import * as THREE from "three";
import { TUNING } from "@/game/tuning";
import { STREET, type BikeSim } from "./sim";

/**
 * Where the camera stands for a rider at `x`: it follows loosely in the middle of the street and closely near
 * the kerb, so the rider never leaves the picture, however narrow the phone.
 */
export function cameraX(x: number, camera: THREE.PerspectiveCamera) {
  const F = TUNING.bike.frame;
  const room = Math.max(0.6, Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect * F.dist - F.margin);
  return x - room * Math.tanh((x * (1 - F.follow)) / room);
}

/** Where Kees is; `side` and `at`: on which side of you, and how far across he has got. */
export const createKees = () => ({ side: 1, at: TUNING.bike.kees.beside as number, x: 0, z: 0, v: 0 });

/**
 * Kees waits a little further up the street, lets you pass and falls in behind: on the side of the middle of the
 * street, and around the rubble like everybody else.
 */
export function followKees(k: ReturnType<typeof createKees>, s: BikeSim, dt: number) {
  const K = TUNING.bike.kees;
  const before = k.z;
  if (s.status === "ready") k.z = s.z - K.ahead;
  // (he never rolls backwards; at a steady speed he is exactly `behind` metres behind you)
  else k.z += Math.min(0, s.z + K.behind - (s.status === "play" ? s.v / K.pull : 0) - k.z) * (1 - Math.exp(-K.pull * dt));
  k.v = Math.min(6, Math.max(0, before - k.z) / Math.max(dt, 1e-3));
  if (Math.abs(s.x) > K.swap) k.side = -Math.sign(s.x);
  k.at += (k.side * K.beside - k.at) * (1 - Math.exp(-K.rate * dt));
  k.x = s.x * 0.8 + k.at;
  for (const r of STREET.rubble) {
    const dz = k.z - r.z;
    const clear = r.r + 0.5;
    if (Math.abs(dz) >= clear) continue;
    const need = Math.sqrt(clear * clear - dz * dz);
    if (Math.abs(k.x - r.x) < need) k.x = r.x + (k.x < r.x ? -need : need);
  }
}
