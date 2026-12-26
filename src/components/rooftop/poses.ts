import * as THREE from "three";
import type { Figure, Side } from "@/components/canal/Figure";
import { before, sign } from "@/components/canal/poses";

/** Poses for the last pictures of Over de daken. Each starts from the rest pose (see `Figure.blend`). */
const W = new THREE.Vector3();
const POLE = new THREE.Vector3();
const AXIS = new THREE.Vector3();

/** Turns a hand over about the line of its forearm (radians). */
function wrist(f: Figure, side: Side, angle: number) {
  f.turn(`${side}Hand`, f.at(`${side}Hand`, AXIS).sub(f.at(`${side}ForeArm`, POLE)).normalize(), angle);
}

/**
 * On one knee beside the skylight, on tiles that rise `slope` metres per metre to their left: the upper knee down, the
 * lower foot braced. One hand on the edge (`rest`), the other on the glass (`touch`; `over`: palm down, from above) or
 * on the edge as well. `look` 0: down through the glass, 1: up and around.
 */
export function kneel(f: Figure, slope: number, rest: THREE.Vector3, touch: THREE.Vector3, look: number, over: boolean) {
  const low: Side = slope < 0 ? "Left" : "Right";
  const high: Side = slope < 0 ? "Right" : "Left";
  const out = sign(low);
  f.lift(-0.44);
  f.dir(1, 0, 0, AXIS);
  f.turn("Spine02", AXIS, 0.42 - 0.2 * look);
  f.turn("Spine", AXIS, 0.34 - 0.12 * look);
  f.turn("Head", AXIS, 0.12 - 0.62 * look);
  f.turn("Head", f.dir(0, 1, 0, AXIS), out * 0.5 * look);
  f.reach("Leg", low, before(f, out * 0.26, slope * out * 0.26 + 0.09, 0.2, W), f.dir(out * 0.55, 0.4, 1, POLE));
  f.reach("Leg", high, before(f, -out * 0.12, -slope * out * 0.12 + 0.12, -0.42, W), f.dir(-out * 0.1, -0.7, 1, POLE));
  f.turn(`${high}Foot`, f.dir(1, 0, 0, AXIS), 0.5);
  f.reach("Arm", low, rest, f.dir(out, -0.2, -0.5, POLE));
  f.reach("Arm", high, touch, f.dir(-out, over ? 0.35 : -0.3, -0.4, POLE));
  if (over) wrist(f, high, out * 2.6);
}

/** Letting yourself down through an opening: a hand on either edge, legs hanging. */
export function lower(f: Figure, left: THREE.Vector3, right: THREE.Vector3) {
  f.dir(1, 0, 0, AXIS);
  f.turn("Spine02", AXIS, 0.14);
  f.turn("Head", AXIS, 0.3);
  f.reach("Arm", "Left", left, f.dir(1, 0.2, -0.9, POLE));
  f.reach("Arm", "Right", right, f.dir(-1, 0.2, -0.9, POLE));
  f.reach("Leg", "Left", before(f, 0.1, 0.24, 0.12, W), f.dir(0.1, 0.1, 1, POLE));
  f.reach("Leg", "Right", before(f, -0.1, 0.12, -0.04, W), f.dir(-0.1, 0.1, 1, POLE));
}

/** With a fist on a door (`hit`, in the world) and the other hand flat beside it, looking over the shoulder in between. */
export function bang(f: Figure, hit: THREE.Vector3, lean: THREE.Vector3, look: number) {
  f.dir(1, 0, 0, AXIS);
  f.turn("Spine02", AXIS, 0.1);
  f.turn("Head", f.dir(0, 1, 0, AXIS), 0.95 * look);
  f.reach("Leg", "Left", before(f, 0.12, 0.09, 0.14, W), f.dir(0.1, 0, 1, POLE));
  f.reach("Leg", "Right", before(f, -0.13, 0.1, -0.18, W), f.dir(-0.1, 0, 1, POLE));
  f.reach("Arm", "Right", hit, f.dir(-0.6, -1, -0.1, POLE));
  wrist(f, "Right", -1.88);
  f.reach("Arm", "Left", lean, f.dir(0.8, -0.8, -0.2, POLE));
}
