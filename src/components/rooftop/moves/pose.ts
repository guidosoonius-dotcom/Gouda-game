import * as THREE from "three";

/**
 * A pose of the courier as a row of numbers, and the way back from those numbers to the bones. Everything that moves
 * them (steps, jumps, a slip) only says where the hips, the chest, the head, the feet and the hands are, seen from the
 * spot on the roof they stand on: x to their left, y up, z ahead. So any two poses can be mixed, and a foot can be
 * asked to stay on its tile.
 */
export type Pose = Float64Array;
export const LEFT = 0;
export const RIGHT = 1;
export const SIDES = [LEFT, RIGHT] as const;
export type Side = (typeof SIDES)[number];
/** +1 on the left, -1 on the right: everything to the side is mirrored. */
export const out = (side: Side) => 1 - 2 * side;

/** Where things are in the row. A turn is pitch (forward), yaw (to the left), roll (to the right), in radians. */
export const AT = {
  hips: 0,
  hipsTurn: 3,
  chest: 6,
  head: 9,
  /** Per side: the ankle (x, y, z), heel up (tip), the turn of the foot, how the roof lies under it (pitch, roll), the knee outward. */
  foot: 12,
  /** Per side: the wrist (x, y, z), which way the elbow points (x, y, z), how flat the palm lies on the roof (0 to 1),
   *  and how far the hand is turned palm down (radians). */
  hand: 28,
} as const;
export const FOOT = 8;
export const HAND = 8;
const SIZE = 44;
export const foot = (side: Side) => AT.foot + FOOT * side;
export const hand = (side: Side) => AT.hand + HAND * side;

/** The courier at rest (m), measured on `koerier.glb`: where the joints are, from the soles up. */
export const BODY = {
  hips: 0.968,
  leg: { x: 0.09, y: 0.878, upper: 0.364, lower: 0.38 },
  ankle: { x: 0.145, y: 0.146, z: -0.051 },
  /** The ball of the foot and the back of the heel, seen from the ankle. */
  ball: { y: -0.105, z: 0.1 },
  heel: { y: -0.146, z: -0.065 },
  chest: 1.343,
  shoulder: { x: 0.172, y: 1.388, z: -0.054 },
  arm: { upper: 0.257, lower: 0.242 },
} as const;

export function makePose(): Pose {
  const p = new Float64Array(SIZE);
  p[1] = BODY.hips;
  for (const s of SIDES) {
    p.set([out(s) * BODY.ankle.x, BODY.ankle.y, BODY.ankle.z], foot(s));
    p.set([out(s) * 0.27, 0.93, 0.02, out(s) * 0.4, -0.2, -1, 0, 0.6], hand(s));
  }
  return p;
}

export function mix(a: Pose, b: Pose, w: number, to: Pose = a) {
  for (let i = 0; i < SIZE; i++) to[i] = a[i] + (b[i] - a[i]) * w;
  return to;
}

const Y = new THREE.Vector3(0, 1, 0);
const E = new THREE.Euler();
export const turned = (p: Pose, at: number, q: THREE.Quaternion) => q.setFromEuler(E.set(p[at], p[at + 1], p[at + 2], "YXZ"));

const H = new THREE.Quaternion();
const C = new THREE.Quaternion();
const S = new THREE.Quaternion();
const P = new THREE.Vector3();
/** The pieces of the back from the hips to the base of the neck, and the shoulder on top of it, at rest. */
export const BACK = [0.124, 0.124, 0.127];
const ON_CHEST = new THREE.Vector3(BODY.shoulder.x, BODY.shoulder.y - BODY.chest, BODY.shoulder.z + 0.025);

/** Where the chest (the top of the back) is in this pose. */
function top(p: Pose, to: THREE.Vector3) {
  turned(p, AT.hipsTurn, H);
  turned(p, AT.chest, C);
  to.set(p[0], p[1], p[2]);
  for (let i = 0; i < 3; i++) to.add(P.copy(Y).applyQuaternion(S.slerpQuaternions(H, C, i / 3)).multiplyScalar(BACK[i]));
  return to;
}
/** Where a shoulder is in this pose; leaves the turn of the chest in `turn`. */
export function shoulder(p: Pose, side: Side, to: THREE.Vector3, turn?: THREE.Quaternion) {
  top(p, to).add(P.copy(ON_CHEST).setX(out(side) * ON_CHEST.x).applyQuaternion(C));
  turn?.copy(C);
  return to;
}
/** Where a hip joint is in this pose. */
export function hipJoint(p: Pose, side: Side, to: THREE.Vector3) {
  turned(p, AT.hipsTurn, H);
  return to.set(out(side) * BODY.leg.x, BODY.leg.y - BODY.hips, 0).applyQuaternion(H).add(P.set(p[0], p[1], p[2]));
}
