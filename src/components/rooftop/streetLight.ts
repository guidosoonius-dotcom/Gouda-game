import * as THREE from "three";
import { TUNING } from "@/game/tuning";
import { GUTTER, RIDGE_Z, ridgeAt, roofAt } from "./layout";
import type { RoofSim } from "./sim";
import { vanX } from "./street";

const T = TUNING.rooftop;
/** The hand with the torch, above the street. */
export const HAND = 1.62;

/** Where the torch of the patrol points: the gutter, or the edge of a flat roof. */
export const torchSpot = (s: RoofSim, out: THREE.Vector3) => out.set(s.patrol.torch, Math.min(roofAt(s.patrol.torch, GUTTER) + 0.5, ridgeAt(s.patrol.torch)), RIDGE_Z + GUTTER);

/** A lamp as the torch of the patrol. */
export function torch(s: RoofSim, lamp: THREE.SpotLight, target: THREE.Object3D) {
  lamp.position.set(s.patrol.x + 0.25, HAND, T.patrol.z - 0.35);
  torchSpot(s, target.position);
  const away = lamp.position.distanceTo(target.position);
  lamp.angle = Math.min(0.5, Math.atan(T.patrol.r / away));
  lamp.penumbra = 0.5;
  lamp.color.setRGB(1, 0.86, 0.62);
  lamp.intensity = 3.2 * away ** 1.5 * s.patrol.on;
}

/** And as the headlights of the van: a slit of light, low over the setts. */
export function headlights(s: RoofSim, lamp: THREE.SpotLight, target: THREE.Object3D) {
  const x = vanX(s.raid ?? 0) - 2.5;
  lamp.position.set(x, 1.1, T.raid.z);
  target.position.set(x - 15, 0, T.raid.z - 0.6);
  lamp.angle = 0.36;
  lamp.penumbra = 1;
  lamp.color.setRGB(1, 0.8, 0.5);
  lamp.intensity = s.raid === null ? 0 : 60;
}
