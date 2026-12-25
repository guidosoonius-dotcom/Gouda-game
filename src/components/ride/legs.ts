import * as THREE from "three";

/** The legs of the draft horse, bent from the ground up: where a fetlock has to be decides how the pieces above it lie. */
export interface Leg {
  fore: boolean;
  /** From the top down to the fetlock, and the bones of the trunk that carry it. */
  bones: THREE.Object3D[];
  trunk: THREE.Object3D[];
  /** At rest: the joint at the top in its parent, the pieces of the leg (forward, up), the fetlock in the horse's frame. */
  top: THREE.Vector3;
  parts: [number, number][];
  foot: THREE.Vector3;
  hang: number;
}
/** Where a fetlock has to be (m, in the horse's frame) and how far its hoof is tipped onto the toe (radians). */
export interface Foothold {
  x: number;
  y: number;
  z: number;
  tip: number;
}

/** The shoulder and the hip move along with the leg, this much of the way; a straight foreleg carries the shoulder down (m). */
const GIVE = { fore: 0.3, hind: 0.15, down: 0.075, up: 0.02 };

const M = new THREE.Matrix4();
const P = new THREE.Vector3();
const V = new THREE.Vector3();
const Q = new THREE.Quaternion();
const B = new THREE.Quaternion();
const X = new THREE.Vector3(1, 0, 0);
const Z = new THREE.Vector3(0, 0, 1);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** The four legs of `paard.glb`: left hind, left fore, right hind, right fore. */
export function legsOf(b: Record<string, THREE.Object3D>): Leg[] {
  return ["LeftHind", "LeftFront", "RightHind", "RightFront"].map((name) => {
    const fore = name.endsWith("Front");
    const bones = (fore ? ["UpLeg", "Leg", "Foot"] : ["UpLeg", "Leg", "Hock", "Foot"]).map((n) => b[name + n]);
    const trunk = fore ? [b.Hips, b.Spine, b.Chest] : [b.Hips];
    const joint = [...trunk, bones[0]].reduce((sum, o) => sum.add(o.position), new THREE.Vector3());
    const foot = bones.slice(1).reduce((sum, o) => sum.add(o.position), joint.clone());
    return { fore, bones, trunk, top: bones[0].position.clone(), parts: bones.slice(1).map((o) => [o.position.z, o.position.y] as [number, number]), foot, hang: foot.x - joint.x };
  });
}

/** The foreleg: two pieces, the knee bends forward. Gives the turn of each piece (radians, backward is positive). */
function foreleg([a, b]: [number, number][], z: number, y: number) {
  const [la, lb] = [Math.hypot(...a), Math.hypot(...b)];
  const d = Math.min(Math.hypot(z, y), (la + lb) * 0.9995);
  const way = Math.atan2(z, -y);
  const up = Math.acos(clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1));
  const low = Math.acos(clamp((lb * lb + d * d - la * la) / (2 * lb * d), -1, 1));
  return [Math.atan2(a[0], -a[1]) - way - up, Math.atan2(b[0], -b[1]) - way + low];
}

/** The hind leg: thigh, shank and cannon; stifle and hock always fold together. */
function hindleg(parts: [number, number][], z: number, y: number) {
  const far = Math.hypot(z, y);
  const end = (fold: number): [number, number] => {
    let [ez, ey] = [0, 0];
    [0, fold, 0].forEach((turn, i) => {
      const [pz, py] = parts[i];
      const [s, c] = [Math.sin(turn), Math.cos(turn)];
      ez += pz * c + py * s;
      ey += py * c - pz * s;
    });
    return [ez, ey];
  };
  let [lo, hi] = [-0.75, 1.5]; // the more it folds, the shorter the leg
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (Math.hypot(...end(mid)) > far) lo = mid;
    else hi = mid;
  }
  const [ez, ey] = end(lo);
  const all = Math.atan2(ez, -ey) - Math.atan2(z, -y);
  return [all, all + lo, all];
}

/** Bends a leg so that its fetlock is at `to` and its hoof tipped as asked; the matrices of the trunk have to be up to date. */
export function bend(leg: Leg, to: Foothold) {
  M.identity();
  B.identity();
  for (const o of leg.trunk) (M.multiply(o.matrix), B.multiply(o.quaternion));
  P.copy(leg.top).applyMatrix4(M);
  // the shoulder blade and the hip swing along; a straight foreleg carries the shoulder down at the ends of its step
  const give = V.set(0, 0, (to.z - leg.foot.z) * (leg.fore ? GIVE.fore : GIVE.hind));
  const x = to.x - P.x - leg.hang;
  if (leg.fore) {
    const [reach, dz] = [leg.parts.reduce((s, p) => s + Math.hypot(...p), 0) * 0.997, to.z - P.z - give.z];
    give.y = clamp(to.y + Math.sqrt(Math.max(0, reach * reach - dz * dz - x * x)) - P.y, -GIVE.down, GIVE.up);
  }
  P.add(give);
  const [z, y] = [to.z - P.z, to.y - P.y];
  // seen along the leg it is as long as it has to be to reach sideways as well
  const down = -Math.hypot(y, x);
  const turns = leg.fore ? foreleg(leg.parts, z, down) : hindleg(leg.parts, z, down);
  const back = B.invert();
  const slant = Math.atan2(x, -y);
  leg.bones[0].position.copy(leg.top).add(give.applyQuaternion(back));
  leg.bones[0].quaternion.copy(back).multiply(Q.setFromAxisAngle(Z, slant)).multiply(Q.setFromAxisAngle(X, turns[0]));
  const last = leg.bones.length - 1;
  for (let i = 1; i < last; i++) leg.bones[i].quaternion.setFromAxisAngle(X, turns[i] - turns[i - 1]);
  // however the leg slants, the hoof stands flat
  leg.bones[last].quaternion.setFromAxisAngle(X, -turns[last - 1]).multiply(Q.setFromAxisAngle(Z, -slant)).multiply(Q.setFromAxisAngle(X, to.tip));
}
