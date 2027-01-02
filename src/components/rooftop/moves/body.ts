import * as THREE from "three";
import type { Feet } from "./feet";
import type { Walker } from "./ground";
import { AT, BODY, SIDES, foot, hand, hipJoint, makePose, out, shoulder, type Pose, type Side } from "./pose";
import { reach } from "./reach";
import { RUN, WALK, at } from "./stride";
import { drift, ease, lerp } from "./spring";

const LEG = BODY.leg.upper + BODY.leg.lower;
const ARM = BODY.arm.upper + BODY.arm.lower;
const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const V = new THREE.Vector3();
const S = new THREE.Vector3();
const S2 = new THREE.Vector3();

/** How somebody who walks, sneaks, balances or runs (`Walker`) holds themselves at this moment. */
export class Body {
  /** Where the ankles will be when the feet in the air land, seen from the body then. */
  private readonly lands = [new THREE.Vector3(), new THREE.Vector3()];

  constructor(private readonly w: Walker) {}

  /** The pose at this moment, seen from (x, y, z) and facing `yaw`. */
  pose(p: Pose = makePose()): Pose {
    const { gait, phase, feet } = this.w.feet;
    const { run } = gait;
    const low = this.w.low, pace = ease(0.05, 0.9, this.w.speed);
    const calm = 1 - pace;
    const both = (name: Parameters<typeof at>[1], ph: number) => lerp(at(WALK, name, ph), at(RUN, name, ph), run);
    const [, left] = this.w.slope(this.w.x, this.w.z);
    const hill = left * (1 - run) * (1 - this.w.narrow);
    const air = Math.sin(this.w.t * lerp(1.9, 5.2, this.w.breath)) * lerp(0.011, 0.035, this.w.breath) * (1 - 0.7 * run);
    const care = (1 - run) * this.w.narrow;
    // the hand on the tiles carries some of the weight: the body leans to it
    const held = this.w.rail.on, high = -out(this.w.rail.side) * held;

    // the trunk
    const sink = this.w.sink.x, fold = this.w.fold.x;
    const back = this.w.lean.x;
    const shift = Math.cos(2 * Math.PI * (phase - gait.stand / 2)) * lerp(0.032, 0.012, run) * pace;
    p[0] = shift - high * 0.05 + hill * 0.1 * low + this.w.sway.x * 0.035 * care;
    p[1] = BODY.hips - 0.025 - low * lerp(0.27, 0.4, calm) - 0.03 * care - sink - Math.abs(Math.min(0, back)) * 0.3 + both("bounce", phase) * pace * (1 - 0.3 * low) + air * 0.15 - held * 0.06;
    p[2] = -low * lerp(0.1, 0.16, calm) + back * 0.12 - fold * 0.25;
    const sneak = low * (1 - run);
    p[AT.hipsTurn] = lerp(0.04, 0.2, run) * pace + sneak * 0.42 + run * low * 0.08 + back * 0.6 + fold * 0.9;
    p[AT.hipsTurn + 1] = both("hipYaw", phase) * pace * (1 - 0.3 * care);
    p[AT.hipsTurn + 2] = both("hipRoll", phase) * pace * (1 - 0.3 * low) + this.w.sway.x * 0.05 * care;
    p[AT.chest] = 0.03 + lerp(0.05, 0.33, run) * pace + sneak * 0.82 + run * low * 0.15 + back + air + fold * 1.7 + held * 0.12;
    p[AT.chest + 1] = both("chestYaw", phase) * pace * (1 - 0.35 * low) * (1 - 0.5 * care);
    p[AT.chest + 2] = both("chestRoll", phase) * pace * 0.8 - hill * 0.22 * low + high * 0.2 - this.w.sway.x * 0.1 * care;
    p[AT.head] = 0.06 + 0.1 * care + sneak * 0.05 + run * 0.02 + fold * 0.3 + back * 0.2;
    p[AT.head + 1] = this.w.head.x + drift(this.w.t * 0.7, 1) * 0.1 * calm;
    p[AT.head + 2] = -this.w.sway.x * 0.03 * care - this.w.head.x * 0.08;

    for (const side of SIDES) this.leg(p, side, feet[side]);
    this.within(p);
    for (const side of SIDES) this.arm(p, side, phase, pace, run, care);
    return reach(p);
  }

  private ankle(x: number, y: number, z: number, pitch: number, roll: number, yaw: number, tip: number, to: THREE.Vector3) {
    const pivot = tip > 0 ? BODY.ball : BODY.heel;
    V.set(0, pivot.y, pivot.z).applyAxisAngle(S.set(1, 0, 0), tip).multiplyScalar(-1);
    V.y += pivot.y + BODY.ankle.y;
    V.z += pivot.z;
    return to.copy(V).applyQuaternion(Q.setFromEuler(E.set(pitch, 0, roll, "XZY"))).applyAxisAngle(S.set(0, 1, 0), yaw).add(S.set(x, y, z));
  }

  private leg(p: Pose, side: Side, f: Feet["feet"][number]) {
    const { run } = this.w.feet.gait;
    const i = foot(side), o = out(side), low = this.w.low;
    const moving = ease(0.12, 0.6, this.w.speed);
    const [rise, left] = this.w.slope(f.x, f.z);
    let [pitch, roll] = [-Math.atan(rise) * 0.95, Math.atan(left) * 0.8];
    let turn = f.yaw - this.w.yaw;
    // how the foot comes down (on the heel; sneaking: on the ball) and how it leaves (on the toes)
    const first = lerp(lerp(-0.26, 0.16, low), 0.02, run) * moving;
    const last = lerp(lerp(0.72, 0.5, low), 0.92, run) * moving;
    // a foot in the air goes to where its spot will be, seen from the body, by the time it lands
    const soon = f.down ? 0 : f.left;
    const [bx, bz] = [this.w.x + this.w.vx * soon, this.w.z + this.w.vz * soon];
    const level = f.down ? this.w.y : this.w.flight ? this.w.flight.top : lerp(this.w.solid(bx, bz), this.w.y, ease(0.6, 1, f.u));
    const spot = this.w.local(f.x - bx + this.w.x, this.w.solid(f.x, f.z, level) - level + this.w.y, f.z - bz + this.w.z, new THREE.Vector3());
    const at = new THREE.Vector3();
    if (f.down) {
      const from = lerp(0.56, 0.4, run);
      f.tip = first * (1 - ease(0, 0.2, f.u)) + last * ease(from, 1.06, f.u) ** 1.35;
      // squatting on the spot: the heel of the back foot comes up
      f.tip += (1 - moving) * low * (o < 0 ? 0.75 : 0.12) * ease(0, 0.25, f.u);
      this.ankle(spot.x, spot.y, spot.z, pitch, roll, turn, f.tip, at);
      f.slant = [pitch, roll];
    } else {
      const w = this.w.feet.air(f);
      const off = f.tipped, k = ease(0, 1, f.u);
      const a = this.ankle(f.from[0], f.from[1], f.from[2], f.slant[0], f.slant[1], f.turned - this.w.yaw, off, new THREE.Vector3());
      this.ankle(spot.x, spot.y, spot.z, pitch, roll, turn, first, at);
      this.lands[side].copy(at);
      pitch = lerp(f.slant[0], pitch, k);
      roll = lerp(f.slant[1], roll, k);
      turn = lerp(f.turned - this.w.yaw, turn, k);
      at.lerpVectors(a, at, w.way);
      const lift = w.up * LEG * lerp(1, 0.8, low) + Math.sin(Math.PI * f.u) * (0.05 * low + 0.03 * (1 - moving)) * (1 - run);
      at.y += lift;
      f.tip = lerp(off, first, f.u) + w.tip * (1 - 0.3 * low) * Math.max(moving, 0.3);
      // over whatever lies in between: a tile, the ridge
      const [s, c] = [Math.sin(this.w.yaw), Math.cos(this.w.yaw)];
      const floor = this.w.height(this.w.x + c * at.x + s * at.z, this.w.z - s * at.x + c * at.z) - this.w.y + BODY.ankle.y + 0.02 * Math.sin(Math.PI * f.u);
      at.y = Math.max(at.y, floor);
    }
    p.set([at.x, at.y, at.z, f.tip, turn, pitch, roll, lerp(0.12, 0.05, run) + 0.3 * low * (1 - run)], i);
  }

  /**
   * Lowers the hips as far as the legs need to reach the ground: all of it for a leg that carries them, and already a little
   * before a foot lands and after it leaves, so that the body never drops or shoots up from one picture to the next.
   */
  private within(p: Pose) {
    const high = p[1];
    for (const side of SIDES) {
      const f = this.w.feet.feet[side];
      const soon = !f.down && f.u > 0.45;
      const carries = f.down ? 1 : soon ? ease(0.45, 1, f.u) : ease(0.4, 0, f.u);
      if (carries <= 0) continue;
      const i = foot(side);
      const at = soon ? this.lands[side] : S2.set(p[i], p[i + 1], p[i + 2]);
      const h = hipJoint(p, side, S);
      h.y += high - p[1];
      const flat = (at.x - h.x) ** 2 + (at.z - h.z) ** 2;
      const most = (LEG * 0.992) ** 2;
      const need = h.y - at.y - Math.sqrt(Math.max(0.01, most - flat));
      if (need > 0) p[1] = Math.min(p[1], high - need * carries);
    }
  }

  private arm(p: Pose, side: Side, phase: number, pace: number, run: number, care: number) {
    const i = hand(side), o = out(side), low = this.w.low;
    const from = shoulder(p, side, new THREE.Vector3(), Q);
    const ph = phase + 0.5 * side;
    const both = (name: Parameters<typeof at>[1]) => lerp(lerp(at(WALK, name, 0.05), at(WALK, name, ph), pace), at(RUN, name, ph), run);
    const wide = this.w.narrow * run * 0.22;
    const swing = V.set(o * (both("handX") + wide), both("handY") + wide * 0.5, both("handZ")).multiplyScalar(ARM).applyQuaternion(Q);
    const to = new THREE.Vector3().addVectors(from, swing);
    const pole = new THREE.Vector3(o * both("elbowX"), both("elbowY"), both("elbowZ")).applyQuaternion(Q);
    // sneaking: the hands hover low and ahead, ready to catch a fall
    const sneak = low * (1 - run);
    const beat = Math.cos(2 * Math.PI * (ph + 0.45)) * 0.07 * pace;
    if (sneak > 0) {
      to.lerp(V.set(o * 0.25, p[1] + 0.02 + beat * 0.3, 0.42 + beat), sneak);
      pole.lerp(V.set(o * 0.55, -0.35, -0.6), sneak);
    }
    // balancing: out to the sides, one up as the other goes down
    if (care > 0) {
      const tilt = this.w.sway.x * 0.16 * o + drift(this.w.t * 1.3, 7 + side) * 0.03;
      to.lerp(V.set(from.x + o * lerp(0.4, 0.34, low), from.y - lerp(0.1, 0.16, low) + tilt, from.z + lerp(0.08, 0.2, low)), care * 0.92);
      pole.lerp(V.set(o * 0.3, -0.7, -0.5), care);
    }
    let flat = 0;
    // waiting low on a ridge: the arms rest on the knees
    const wait = ease(0.5, 1, low) * ease(0.6, 0.05, pace) * ease(0.5, 1, this.w.narrow);
    if (wait > 0) {
      const f = foot(side);
      const over = side === 0 ? -0.07 : 0.2;
      to.lerp(V.set(p[f] * 0.4 + o * 0.05, p[f + 1] + 0.41 - 0.03 * side, p[f + 2] + over), wait);
      pole.lerp(V.set(o * 0.75, -0.25, -0.35), wait);
    }
    const r = this.w.rail;
    if (r.side === side && r.on > 0.01) {
      const lift = Math.sin(Math.PI * r.u) * 0.09;
      this.w.local(r.x, this.w.height(r.x, r.z) + 0.045 + lift, r.z, V);
      to.lerp(V, r.on);
      pole.lerp(V.set(o * 0.7, 0.2, -0.6), r.on);
      flat = r.on * (1 - 0.6 * Math.sin(Math.PI * r.u));
    }
    // thumbs up when running, palms to the roof when a fall may come
    p.set([to.x, to.y, to.z, pole.x, pole.y, pole.z, flat, lerp(1.1, 1.9, Math.max(sneak, care))], i);
  }
}
