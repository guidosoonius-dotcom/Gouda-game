import * as THREE from "three";
import { TUNING } from "@/game/tuning";
import { STREET } from "./sim";

/**
 * Where the camera stands for a rider at `x`: it follows loosely in the middle of the street and closely near
 * the kerb, so the rider never leaves the picture, however narrow the phone.
 */
export function cameraX(x: number, camera: THREE.PerspectiveCamera) {
  const F = TUNING.bike.frame;
  const room = Math.max(0.6, Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect * F.dist - F.margin);
  return x - room * Math.tanh((x * (1 - F.follow)) / room);
}

/** Kees rides a little behind, on the side of the middle of the street, and around the rubble like everybody else. */
export function keesX(s: { x: number; z: number }, beside: { side: number; at: number }, dt: number) {
  const K = TUNING.bike.kees;
  if (Math.abs(s.x) > K.swap) beside.side = -Math.sign(s.x);
  beside.at += (beside.side * K.beside - beside.at) * (1 - Math.exp(-K.rate * dt));
  let x = s.x * 0.8 + beside.at;
  for (const r of STREET.rubble) {
    const dz = s.z + K.behind - r.z;
    const clear = r.r + 0.5;
    if (Math.abs(dz) >= clear) continue;
    const need = Math.sqrt(clear * clear - dz * dz);
    if (Math.abs(x - r.x) < need) x = r.x + (x < r.x ? -need : need);
  }
  return x;
}
