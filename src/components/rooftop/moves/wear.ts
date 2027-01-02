import * as THREE from "three";
import { AT, BODY, LEFT, SIDES, foot, hand, out, turned, type Pose, type Side } from "./pose";

const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const E = new THREE.Euler();
const H = new THREE.Quaternion();
const C = new THREE.Quaternion();
const S = new THREE.Quaternion();

interface Joint {
  bone: THREE.Bone;
  parent: number;
  /** How the bone is turned at rest, seen from the figure. */
  rest: THREE.Quaternion;
  now: THREE.Quaternion;
  at: THREE.Vector3;
  from: THREE.Vector3;
}
const ORDER = [
  "Hips", "Spine02", "Spine01", "Spine", "neck", "Head",
  "LeftShoulder", "LeftArm", "LeftForeArm", "LeftHand", "RightShoulder", "RightArm", "RightForeArm", "RightHand",
  "LeftUpLeg", "LeftLeg", "LeftFoot", "LeftToeBase", "RightUpLeg", "RightLeg", "RightFoot", "RightToeBase",
] as const;
const PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20];
const J = Object.fromEntries(ORDER.map((n, i) => [n, i])) as Record<(typeof ORDER)[number], number>;

const A = new THREE.Vector3();
const B = new THREE.Vector3();
const D = new THREE.Vector3();
const K = new THREE.Vector3();
const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const R = new THREE.Quaternion();
const T = new THREE.Quaternion();
const V = new THREE.Vector3();

/** The turn that lays the z-axis along `way` and the x-axis as near to `hinge` as that allows. */
function frame(way: THREE.Vector3, hinge: THREE.Vector3, q: THREE.Quaternion) {
  const z = A.copy(way).normalize();
  const y = B.crossVectors(z, hinge).normalize();
  return q.setFromRotationMatrix(M.makeBasis(V.crossVectors(y, z), y, z));
}

/** Puts poses on the skeleton of the courier (`Figure.bone`, in its rest pose when this is made). */
export class Wearer {
  private joints: Joint[];
  private limbs: { upper: number; lower: number; long: [number, number]; rest: [THREE.Quaternion, THREE.Quaternion] }[] = [];

  /** `size`: how tall they are, compared with the courier. Their feet still come down where they should: only the body is smaller. */
  constructor(bones: Record<string, THREE.Bone>, private readonly size = 1) {
    const root = bones.Hips.parent!;
    root.updateWorldMatrix(true, true);
    const turn = root.getWorldQuaternion(new THREE.Quaternion()).invert();
    this.joints = ORDER.map((name, i) => ({
      bone: bones[name],
      parent: PARENT[i],
      rest: bones[name].getWorldQuaternion(new THREE.Quaternion()).premultiply(turn),
      now: new THREE.Quaternion(),
      at: new THREE.Vector3(),
      from: bones[name].position.clone(),
    }));
    const place = (n: number) => root.worldToLocal(this.joints[n].bone.getWorldPosition(new THREE.Vector3()));
    for (const [u, l, e, hinge] of [
      // knees fold back about the axis to the left; elbows fold forward about the one to the right
      ["LeftUpLeg", "LeftLeg", "LeftFoot", 1], ["RightUpLeg", "RightLeg", "RightFoot", 1],
      ["LeftArm", "LeftForeArm", "LeftHand", -1], ["RightArm", "RightForeArm", "RightHand", -1],
    ] as const) {
      const [a, b, c] = [place(J[u]), place(J[l]), place(J[e])];
      const side = new THREE.Vector3(hinge, 0, 0);
      this.limbs.push({
        upper: J[u], lower: J[l],
        long: [a.distanceTo(b), b.distanceTo(c)],
        rest: [frame(b.clone().sub(a), side, new THREE.Quaternion()).invert(), frame(c.clone().sub(b), side, new THREE.Quaternion()).invert()],
      });
    }
  }

  /** Turns a bone by `delta` from how it is at rest (both seen from the figure) and works out where it is. */
  private set(i: number, delta: THREE.Quaternion) {
    const j = this.joints[i];
    j.now.copy(delta).multiply(j.rest);
    if (j.parent < 0) return void j.bone.quaternion.copy(j.now);
    const p = this.joints[j.parent];
    j.bone.quaternion.copy(Q.copy(p.now).invert()).multiply(j.now);
    this.place(i);
  }
  private place(i: number) {
    const j = this.joints[i], p = this.joints[j.parent];
    return j.at.copy(j.from).applyQuaternion(p.now).add(p.at);
  }

  /** Two bones from a joint to `target`, the knee or elbow toward `pole`. */
  private reach(limb: number, target: THREE.Vector3, pole: THREE.Vector3) {
    const { upper, lower, long, rest } = this.limbs[limb];
    const from = this.place(upper);
    const way = D.subVectors(target, from);
    const far = THREE.MathUtils.clamp(way.length(), Math.abs(long[0] - long[1]) + 0.02, (long[0] + long[1]) * 0.9985);
    way.normalize();
    const k = K.copy(pole).addScaledVector(way, -pole.dot(way)).normalize();
    const cos = (long[0] ** 2 + far ** 2 - long[1] ** 2) / (2 * long[0] * far);
    const sin = Math.sqrt(Math.max(0, 1 - cos * cos));
    // the hinge stands square to the plane of the limb
    const hinge = new THREE.Vector3().crossVectors(k, way).normalize();
    const first = new THREE.Vector3().copy(way).multiplyScalar(cos).addScaledVector(k, sin);
    const second = new THREE.Vector3().copy(way).multiplyScalar(far).addScaledVector(first, -long[0]).normalize();
    this.set(upper, frame(first, hinge, R).multiply(rest[0]));
    this.set(lower, frame(second, hinge, R).multiply(rest[1]));
    return R;
  }

  wear(p: Pose) {
    const j = this.joints;
    j[0].bone.position.set(p[0], p[1], p[2]);
    j[0].at.copy(j[0].bone.position);
    turned(p, AT.hipsTurn, H);
    turned(p, AT.chest, C);
    this.set(J.Hips, H);
    this.set(J.Spine02, S.slerpQuaternions(H, C, 1 / 3));
    this.set(J.Spine01, S.slerpQuaternions(H, C, 2 / 3));
    this.set(J.Spine, C);
    turned(p, AT.head, T);
    this.set(J.neck, S.slerpQuaternions(C, T, 0.45));
    this.set(J.Head, T);
    for (const side of SIDES) this.leg(p, side);
    for (const side of SIDES) this.arm(p, side);
  }

  private leg(p: Pose, side: Side) {
    const f = foot(side);
    const yaw = p[f + 4];
    const target = new THREE.Vector3(p[f], p[f + 1] - BODY.ankle.y * (1 - this.size), p[f + 2]).divideScalar(this.size);
    const pole = new THREE.Vector3(Math.sin(yaw) + out(side) * p[f + 7], 0.15, Math.cos(yaw));
    this.reach(side, target, pole);
    const up = side === LEFT ? J.LeftUpLeg : J.RightUpLeg;
    // turned with the step, laid on the roof, the heel lifted; the toes stay down while the heel comes up
    const flat = T.setFromAxisAngle(Y, yaw).multiply(Q.setFromEuler(E.set(p[f + 5], 0, p[f + 6], "XZY")));
    const tip = p[f + 3];
    this.set(up + 2, S.copy(flat).multiply(R.setFromAxisAngle(X, tip)));
    this.set(up + 3, S.copy(flat).multiply(R.setFromAxisAngle(X, tip > 0 ? Math.max(0, tip - 0.75) + tip * 0.12 : tip)));
  }

  private arm(p: Pose, side: Side) {
    const h = hand(side), o = out(side);
    const clavicle = side === LEFT ? J.LeftShoulder : J.RightShoulder;
    const target = new THREE.Vector3(p[h], p[h + 1], p[h + 2]);
    // the shoulder blade goes a little of the way along with a hand that reaches up or ahead
    this.set(clavicle, C);
    const way = new THREE.Vector3().copy(target).sub(this.place(clavicle + 1)).applyQuaternion(S.copy(C).invert()).multiplyScalar(2);
    const raise = THREE.MathUtils.clamp(way.y + 0.35, 0, 1.3) * 0.35;
    const ahead = THREE.MathUtils.clamp(way.z - 0.3, -0.4, 1) * 0.3;
    this.set(clavicle, S.copy(C).multiply(Q.setFromEuler(E.set(0, -o * ahead, o * raise, "YXZ"))));
    const pole = new THREE.Vector3(p[h + 3], p[h + 4], p[h + 5]);
    const fore = this.reach(2 + side, target, pole).clone();
    // the hand turns about the forearm, which goes half of the way along
    const roll = o * p[h + 7];
    const along = V.subVectors(target, this.joints[clavicle + 2].at).normalize().clone();
    this.set(clavicle + 2, S.copy(Q.setFromAxisAngle(along, roll * 0.5)).multiply(fore));
    fore.premultiply(Q.setFromAxisAngle(along, roll));
    const w = p[h + 6];
    if (w > 0) fore.slerp(palm(o, S), w);
    this.set(clavicle + 3, fore);
  }
}

/** A hand laid flat ahead: the fingers forward and a little out, the palm down. */
function palm(o: number, q: THREE.Quaternion) {
  return q.setFromEuler(E.set(-1.35, o * 0.25, -o * 0.35, "YXZ")).multiply(R.setFromAxisAngle(Y, o * 1.2));
}
