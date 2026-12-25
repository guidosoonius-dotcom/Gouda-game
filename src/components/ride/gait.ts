import * as THREE from "three";
import type { Spot } from "@/components/canal/contact";
import { bend, legsOf, type Foothold, type Leg } from "./legs";

/**
 * How the draft horse moves, worked out from the ground up. A hoof comes down on a spot of the road and stays
 * on that spot while the body passes over it, whatever the horse does: walk, trot, be held back or turn. Then it
 * rolls over its toe and swings on to its next place. At a walk they come down one after the other, hind and
 * fore on one side, then on the other. The faster it goes, the later the forelegs, until each lands together
 * with the opposite hind leg: the two beats of a trot, and between them a moment when nothing touches the road.
 * Standing still it puts its legs square one by one, breathes, hangs its head a little, turns an ear and
 * swishes its tail.
 */
/** Metres in one stride: at a crawl, a walk and a trot; and the part of the stride that a hoof stands. */
const STRIDE = { crawl: 0.7, walk: 1.53, trot: 2.38 };
const STAND = { walk: 0.62, trot: 0.4 };
const WALK = 1.5;
/** Slower than this (m/s) it stands. */
const STILL = 0.06;
/** When each hoof lands in a stride at a walk (left hind, left fore, right hind, right fore); a trot holds the forelegs back. */
const LANDS = [0, 0.25, 0.5, 0.75];
const LAG = 0.25;
/** Where in a stride it sets off: with this hind leg first, or half a stride on with the other, no leg has to wait too long. */
const SET_OFF = 0.13;
/** How much of its way on the ground a hoof covers ahead of where it is at rest. */
const AHEAD = 0.4;
/** From the fetlock to the tip of the toe (m), and how far the hoof is tipped onto it when it leaves the ground (radians). */
const TOE = 0.2;
const OFF = 0.55;
/** How high a hoof is lifted (m): to put a leg square, at a walk and at a trot; and how far it folds back on the way (radians). */
const LIFT = { fore: [0.07, 0.15, 0.24], hind: [0.05, 0.09, 0.15] };
const FOLD = { fore: [0.35, 0.75, 1.15], hind: [0.2, 0.4, 0.6] };
/** Seconds: a step to put a leg square, and the longest a hoof hangs in the air. */
const STEP = { square: 0.42, longest: 0.9 };
/** How far to the side a leg reaches (m), and how far off its hoof has to be to put it square. */
const ASIDE = 0.24;
const ASKEW = 0.035;
/** The back at a trot: how far it sinks when the legs take the weight, and rises between two beats (m). */
const BOUNCE = { sink: 0.02, rise: 0.045 };

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const fract = (x: number) => x - Math.floor(x);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (k: number) => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k));
/** A short movement (0..1..0) of `long` seconds, once every `every` seconds. */
const nowAndThen = (t: number, every: number, long: number) => Math.sin(Math.min(1, (fract(t / every) * every) / long) * Math.PI);

/** When a hoof lands in its stride (left hind, left fore, right hind, right fore), 0..1. */
export const lands = (leg: number, trot: number) => LANDS[leg] + (leg % 2 ? LAG * trot : 0);
/** Metres in one stride at this speed. */
export const strideOf = (v: number, trot: number) => (v < WALK ? mix(STRIDE.crawl, STRIDE.walk, Math.max(0, v) / WALK) : mix(STRIDE.walk, STRIDE.trot, trot));
/** The part of a stride that a hoof stands on the ground. */
export const standing = (trot: number) => mix(STAND.walk, STAND.trot, trot);

export interface Going {
  /** 0 a walk, 1 a trot. */
  trot: number;
  /** 0 standing, 1 going. */
  go: number;
  /** 0..1: reined in, it lifts its head. */
  rein: number;
  /** Seconds, for what it does while it stands, and how much of that (less with "minder beweging"). */
  t: number;
  life: number;
}
/** The middle of the horse on the ground: where it is and which way it faces. */
export interface Place {
  x: number;
  z: number;
  yaw: number;
}
/** One leg: on the ground at a spot of the road (`x`, `z`), or in the air since `from`, `q` of the way (0..1). */
interface Step {
  down: boolean;
  x: number;
  z: number;
  q: number;
  p: number;
  from: Foothold;
}

const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const F: Foothold = { x: 0, y: 0, z: 0, tip: 0 };

export class Gait {
  private bone: Record<string, THREE.Object3D> = {};
  private legs: Leg[];
  private steps: Step[];
  private rest = new Map<THREE.Object3D, THREE.Quaternion>();
  private hips: THREE.Vector3;
  private stride = SET_OFF;
  private was: Place | null = null;
  /** The hooves that came down in this picture (left hind, left fore, right hind, right fore: 0..3). */
  readonly landed: number[] = [];
  /** What darkens the road: the trunk, and every hoof as it comes down. */
  readonly shade: Spot[] = [[0, 0.05, 1.5, 2.8, 0.45], ...LANDS.map((): Spot => [0, 0, 0.36, 0.46, 0])];
  /** How far the back is above where it is when the horse stands (m): what lies on it moves along. */
  rise = 0;

  constructor(root: THREE.Object3D) {
    root.traverse((o) => o.name && (this.bone[o.name] ??= o));
    const b = this.bone;
    this.hips = b.Hips.position.clone();
    this.legs = legsOf(b);
    this.steps = this.legs.map(() => ({ down: true, x: 0, z: 0, q: 0, p: 0, from: { x: 0, y: 0, z: 0, tip: 0 } }));
    for (const o of [b.Hips, b.Spine, b.Chest, b.Neck, b.Head, b.Jaw, b.LeftEar, b.RightEar, b.Tail, b.TailTip]) this.rest.set(o, o.quaternion.clone());
  }

  /** Does this leg stand on the ground? */
  down = (leg: number) => this.steps[leg].down;

  /** One picture on: the horse is `at` this place now. */
  move(at: Place, dt: number, going: Going) {
    this.landed.length = 0;
    if (!this.was || Math.hypot(at.x - this.was.x, at.z - this.was.z) > 1.2) this.square(at);
    const was = this.was!;
    const [sin, cos] = [Math.sin(at.yaw), Math.cos(at.yaw)];
    const [dx, dz, turn] = [at.x - was.x, at.z - was.z, at.yaw - was.yaw];
    const [on, aside] = [dx * sin + dz * cos, dx * cos - dz * sin];
    this.was = { ...at };
    const v = dt > 0 ? on / dt : 0;
    const long = strideOf(v, going.trot);
    this.stride += Math.max(0, on) / long;
    if (v <= STILL && going.go < 0.05 && this.steps.every((s) => s.down)) this.stride = Math.round((this.stride - SET_OFF) * 2) / 2 + SET_OFF;
    this.trunk(going);
    this.legs.forEach((leg, i) => {
      const drift = on > 1e-5 ? clamp(((aside + turn * leg.foot.z) / on) * long * standing(going.trot) * 0.5, -0.2, 0.2) : 0;
      const to = this.step(i, at, sin, cos, { dt, v, long, drift, on }, going);
      bend(leg, to);
      const high = leg.foot.y;
      Object.assign(this.shade[i + 1], { 0: to.x, 1: to.z + (TOE / 2) * Math.cos(to.tip) - high * Math.sin(to.tip), 4: 0.85 * clamp(1 - (to.y - high) / 0.13, 0, 1) });
    });
  }

  /** All four on the ground, square under it. */
  private square(at: Place) {
    this.was = { ...at };
    const [sin, cos] = [Math.sin(at.yaw), Math.cos(at.yaw)];
    this.steps.forEach((s, i) => Object.assign(s, { down: true, x: at.x + this.legs[i].foot.x * cos + this.legs[i].foot.z * sin, z: at.z - this.legs[i].foot.x * sin + this.legs[i].foot.z * cos }));
  }

  /** Where the fetlock of leg `i` is now (in the horse's frame), and how far its hoof is tipped. */
  private step(i: number, at: Place, sin: number, cos: number, { dt, v, long, drift, on }: { dt: number; v: number; long: number; drift: number; on: number }, { trot, go }: Going) {
    const [leg, s] = [this.legs[i], this.steps[i]];
    const kind = leg.fore ? "fore" : "hind";
    const { x: side, y: high, z: rest } = leg.foot;
    const stand = standing(trot);
    const [ahead, back] = [long * stand * AHEAD, long * stand * (AHEAD - 1)];
    const goes = v > STILL;
    const p = fract(this.stride - lands(i, trot));
    const gone = p < s.p && s.p - p < 0.5 ? 0 : fract(p - s.p);
    const round = p < gone;
    s.p = p;
    // where it has to come down: ahead of its place and to the side the horse is going, or right under it
    const aim = { x: goes ? drift : 0, z: !goes ? 0 : p < stand ? ahead - p * long : ahead };
    /** On the ground, `z` from its place: rolling over the toe carries the fetlock forward and up. */
    const stood = (x: number, z: number) => {
      const tip = OFF * smooth(((ahead - z) / (ahead - back) - 0.72) / 0.28);
      return Object.assign(F, { x: side + x, z: rest + TOE + z + high * Math.sin(tip) - TOE * Math.cos(tip), y: high * Math.cos(tip) + TOE * Math.sin(tip), tip });
    };
    if (!s.down) {
      s.q = goes && p >= stand && !round ? Math.max(1 - ((1 - s.q) * (1 - p)) / (1 - p + gone), s.q + dt / STEP.longest) : goes && round ? 1 : s.q + dt / STEP.square;
      if (s.q >= 1) {
        const [lx, lz] = [side + aim.x, rest + aim.z];
        Object.assign(s, { down: true, x: at.x + lx * cos + lz * sin, z: at.z - lx * sin + lz * cos });
        this.landed.push(i);
      }
    }
    if (s.down) {
      const [gx, gz] = [s.x - at.x, s.z - at.z];
      const [ox, oz] = [gx * cos - gz * sin - side, gx * sin + gz * cos - rest];
      const up = this.steps.filter((o) => !o.down).length;
      const due = p >= stand && p < 0.85 && oz < back * 0.4;
      // further back than a leg reaches: rather two hooves off the ground than three
      const far = oz < back - (up < 2 ? 0.03 : 0.1) || Math.abs(ox) > ASIDE;
      if (goes ? due || far : up < 1 && Math.hypot(ox, oz) > ASKEW) {
        // it left the ground a little before this picture
        const late = due ? Math.min(p - stand, on / long) : 0;
        Object.assign(s, { down: false, q: late / (1 - p + late) });
        Object.assign(s.from, stood(ox, oz + late * long));
      } else return stood(ox, oz);
    }
    const { q, from } = s;
    // it goes on backward for a moment, and comes back a little before it lands
    const m = -long * (1 - stand) * 0.42 * go;
    const [q2, q3] = [q * q, q * q * q];
    const much = (of: number[]) => mix(of[0], mix(of[1], of[2], trot), go);
    F.x = mix(from.x, side + aim.x, smooth(q));
    F.z = (2 * q3 - 3 * q2 + 1) * from.z + (3 * q2 - 2 * q3) * (rest + aim.z) + (2 * q3 - 3 * q2 + q) * m;
    F.y = mix(from.y, high, smooth(q)) + much(LIFT[kind]) * Math.sin(Math.PI * Math.pow(q, 0.85));
    F.tip = from.tip * (1 - smooth(q / 0.85)) + much(FOLD[kind]) * Math.sin(Math.PI * Math.min(1, q / 0.8));
    return F;
  }

  private twist(name: string, x: number, y = 0, z = 0) {
    this.bone[name].quaternion.multiply(Q.setFromEuler(E.set(x, y, z)));
  }

  /** The trunk, neck and tail: rolling from leg to leg at a walk, up and down at a trot. */
  private trunk({ trot, go, rein, t, life }: Going) {
    const b = this.bone;
    this.rest.forEach((q, o) => o.quaternion.copy(q));
    const turn = this.stride * Math.PI * 2;
    const beat = 0.5 + 0.5 * Math.cos((this.stride - standing(1) - 0.05) * Math.PI * 4);
    this.rise = go * (mix(0.008 * Math.cos(turn * 2 - 1.6), BOUNCE.rise * beat - BOUNCE.sink, trot) - 0.006);
    b.Hips.position.set(this.hips.x + 0.012 * Math.sin(turn + 0.5) * go * (1 - trot), this.hips.y + this.rise, this.hips.z);
    this.twist("Hips", 0, 0.022 * Math.sin(turn) * go, 0.02 * Math.sin(turn + 0.6) * go);
    this.twist("Chest", 0, -0.02 * Math.sin(turn) * go, -0.026 * Math.sin(turn + 0.6) * go);
    // it nods as each foreleg comes down
    const nod = Math.cos((this.stride - LANDS[1] - 0.06) * Math.PI * 4) * go * (1 - trot);
    this.twist("Neck", 0.045 * nod - 0.13 * rein - 0.06 * trot * go);
    this.twist("Head", 0.16 * rein - 0.02 * nod);
    this.twist("Tail", 0.1 * trot * go, 0, 0.05 * Math.sin(turn - 0.8) * go);
    this.wait(t, (1 - go) * life);
    for (const o of [b.Hips, b.Spine, b.Chest]) o.updateMatrix();
  }

  /** What it does while it waits. */
  private wait(t: number, much: number) {
    if (much < 0.002) return;
    this.twist("Chest", 0.008 * Math.sin(t * 1.6) * much);
    this.twist("Neck", (0.12 + 0.05 * Math.sin(t * 0.43) + 0.03 * Math.sin(t * 1.13)) * much, 0.06 * Math.sin(t * 0.31) * much);
    this.twist("Head", (0.05 * Math.sin(t * 0.43 - 0.9) - 0.12 * nowAndThen(t + 2, 9.7, 1.1)) * much, 0.09 * Math.sin(t * 0.31 - 0.6) * much);
    this.twist("Jaw", 0.07 * nowAndThen(t, 5.3, 0.9) * (0.5 + 0.5 * Math.sin(t * 9)) * much);
    this.twist("LeftEar", 0, -0.7 * nowAndThen(t, 4.1, 0.5) * much);
    this.twist("RightEar", 0, 0.7 * nowAndThen(t + 1.7, 6.3, 0.6) * much);
    const swish = nowAndThen(t + 3, 7.9, 2.2) * much;
    this.twist("Tail", 0, 0, 0.34 * Math.sin(t * 4.3) * swish);
    this.twist("TailTip", 0, 0, 0.42 * Math.sin(t * 4.3 - 0.9) * swish);
  }
}
