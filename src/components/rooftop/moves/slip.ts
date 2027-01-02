import * as THREE from "three";
import { AT, BODY, SIDES, foot, hand, type Pose } from "./pose";
import { ease } from "./spring";
import { Track } from "./track";

/**
 * A tile gives way under the foot on the low side: it shoots down, the body drops on its hip against the roof, both hands
 * claw at the tiles while it slides, a shoe finds a hold, and they push themselves up again.
 * Told as if the roof were level, the high side to the left; `tilt` lays it on the slope. Every height is from the tiles.
 */
const A = BODY.ankle.y;
export const SLIP = new Track([
  // the foot is gone
  { t: 0, hips: [0.02, 0.62, -0.12], turn: [0.4, 0.1, -0.1], chest: [0.75, 0.15, -0.2], head: [0.1, 0, 0], footL: [0.12, A, -0.12, 0.1, 0.4], footR: [-0.3, A, 0.16, -0.1, 0.3],
    handL: [[0.5, 0.2, 0.35], [0.6, 0.3, -0.6], 0.3], handR: [[-0.42, 0.75, 0.3], [-0.6, -0.3, -0.5], 0] },
  { t: 0.15, hips: [-0.06, 0.4, -0.12], turn: [0.35, 0.3, -0.35], chest: [0.72, 0.45, -0.42], head: [0.2, 0.2, -0.1], footL: [0.05, A, -0.24, 0.5, 0.5], footR: [-0.72, A - 0.03, 0.2, 0.1, 0.2],
    handL: [[0.52, 0.06, 0.2], [0.5, 0.6, -0.5], 0.8], handR: [[-0.3, 0.72, 0.42], [-0.5, -0.2, -0.5], 0] },
  // down on the hip, the chest against the tiles
  { t: 0.33, hips: [-0.16, 0.15, -0.12], turn: [0.85, 0.85, -0.25], chest: [1.28, 1.05, -0.2], head: [0.45, 0.6, 0], footL: [-0.34, 0.1, -0.42, 1.2, 0.9], footR: [-0.9, 0.1, 0.06, 0.75, 0.3],
    handL: [[0.52, 0.05, -0.1], [-0.1, 0.8, -0.8], 1], handR: [[0.36, 0.06, 0.42], [-0.4, 0.8, 0.5], 1] },
  // sliding: the hands are dragged along, one lets go and grabs again
  { t: 0.56, hips: [-0.18, 0.14, -0.1], turn: [0.95, 0.95, -0.15], chest: [1.34, 1.15, -0.1], head: [0.35, 0.75, 0], footL: [-0.5, 0.1, -0.36, 1.15, 0.9], footR: [-0.94, 0.1, 0.12, 0.7, 0.3],
    handL: [[0.56, 0.05, -0.12], [-0.1, 0.8, -0.8], 1], handR: [[0.44, 0.12, 0.36], [-0.4, 0.8, 0.5], 0.6] },
  { t: 0.8, hips: [-0.16, 0.15, -0.08], turn: [0.9, 0.9, -0.2], chest: [1.3, 1.1, -0.12], head: [0.3, 0.7, 0], footL: [-0.6, 0.1, -0.28, 1, 0.8], footR: [-0.9, 0.11, 0.14, 0.4, 0.5],
    handL: [[0.5, 0.05, -0.08], [-0.1, 0.8, -0.8], 1], handR: [[0.5, 0.05, 0.34], [-0.4, 0.8, 0.5], 1] },
  // a shoe holds
  { t: 1.05, hips: [-0.13, 0.2, -0.08], turn: [0.85, 0.82, -0.25], chest: [1.22, 1, -0.16], head: [0.25, 0.6, 0], footL: [-0.5, 0.11, -0.3, 0.9, 0.8], footR: [-0.72, A, 0.12, 0.35, 0.6],
    handL: [[0.46, 0.05, -0.06], [-0.1, 0.8, -0.8], 1], handR: [[0.47, 0.05, 0.32], [-0.4, 0.8, 0.5], 1] },
  // not a sound; the head comes up and looks back
  { t: 1.6, hips: [-0.13, 0.19, -0.08], turn: [0.85, 0.8, -0.25], chest: [1.2, 0.96, -0.16], head: [0.12, 0.35, 0.05], footL: [-0.48, 0.11, -0.3, 0.9, 0.8], footR: [-0.72, A, 0.12, 0.35, 0.6] },
  // and up, on the hands first
  { t: 1.95, hips: [-0.1, 0.4, -0.12], turn: [0.6, 0.45, -0.25], chest: [1, 0.55, -0.25], head: [0.15, 0.2, 0], footL: [-0.16, 0.2, -0.2, 0.6, 0.7], footR: [-0.46, A, 0.14, 0.3, 0.5],
    handL: [[0.46, 0.05, 0.1], [0.3, 0.6, -0.8], 1], handR: [[0.26, 0.06, 0.45], [-0.6, 0.5, 0.2], 0.9] },
  { t: 2.35, hips: [0, 0.6, -0.14], turn: [0.42, 0.1, -0.05], chest: [0.84, 0.12, -0.12], head: [0.1, 0, 0], footL: [0.14, A, -0.08, 0.12, 0.4], footR: [-0.16, A, 0.06, 0.2, 0.4],
    handL: [[0.48, 0.05, 0.36], [0.7, 0.2, -0.6], 1], handR: [[-0.25, 0.64, 0.42], [-0.55, -0.35, -0.6], 0] },
]);
/** How far down the roof they are after `t` seconds, as a part of the whole slide. */
export const slid = (t: number) => {
  const u = Math.max(0, Math.min(1, (t - 0.03) / 1.07));
  return 1 - (1 - u ** 1.5) ** 2;
};

const Q = new THREE.Quaternion();
const R = new THREE.Quaternion();
const E = new THREE.Euler();
const V = new THREE.Vector3();
const AHEAD = new THREE.Vector3(0, 0, 1);

/** Lays a pose told for a level roof on one that rises `slope` metres per metre to the left. */
export function tilt(p: Pose, slope: number) {
  const a = Math.atan(slope);
  Q.setFromAxisAngle(AHEAD, a);
  const points = [...SIDES.map(foot), ...SIDES.map(hand), ...SIDES.map((s) => hand(s) + 3)];
  for (const i of points) {
    V.set(p[i], p[i + 1], p[i + 2]).applyQuaternion(Q);
    ((p[i] = V.x), (p[i + 1] = V.y), (p[i + 2] = V.z));
  }
  // who lies down lies along the roof; who gets up stands up straight, not square to the tiles
  const [x, y] = [p[AT.hips], p[AT.hips + 1]];
  ((p[AT.hips] = x * Math.cos(a)), (p[AT.hips + 1] = x * Math.sin(a) + y));
  Q.setFromAxisAngle(AHEAD, a * ease(0.52, 0.2, y));
  for (const i of [AT.hipsTurn, AT.chest, AT.head]) {
    E.setFromQuaternion(R.setFromEuler(E.set(p[i], p[i + 1], p[i + 2], "YXZ")).premultiply(Q), "YXZ");
    ((p[i] = E.x), (p[i + 1] = E.y), (p[i + 2] = E.z));
  }
  for (const s of SIDES) p[foot(s) + 6] += a * 0.9;
  return p;
}
