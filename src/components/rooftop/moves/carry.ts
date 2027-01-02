import { AT, foot, makePose, type Pose } from "./pose";
import { clamp } from "./spring";
import { shift } from "./track";

/** Somebody at a spot, holding themselves in a certain way. */
export interface Stance {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pose: Pose;
}

/** What in a pose is a place instead of an angle: the hips and the ankles. */
const SPOTS = [AT.hips, foot(0), foot(1)];
const END = 0.8;

/**
 * Takes one movement over into the next without a seam: what is left of the old one fades out over the new one, and the body
 * keeps its speed at first (somebody who catches an edge swings on, they do not stop dead).
 */
export class Carry {
  private since = END;
  private readonly rest = makePose().fill(0);
  private readonly at = new Float64Array(AT.hand);
  private readonly v = new Float64Array(AT.hand);
  private readonly lack = new Float64Array(AT.hand);
  private fresh = false;
  private swing = false;

  /** From `a` to `b`, at this moment. `swing`: the feet hang free too. */
  over(a: Stance, b: Stance, swing: boolean) {
    const before = Float64Array.from(a.pose);
    const [s, c] = [Math.sin(b.yaw), Math.cos(b.yaw)];
    const [dx, dz] = [a.x - b.x, a.z - b.z];
    shift(before, dx * c - dz * s, a.y - b.y, dx * s + dz * c);
    for (let i = 0; i < before.length; i++) this.rest[i] = before[i] - b.pose[i];
    this.lack.fill(0);
    this.since = 0;
    this.fresh = true;
    this.swing = swing;
  }

  /** Adds what is left of the movement before this one. */
  lay(p: Pose) {
    const t = this.since;
    if (t >= END) return p;
    const [slow, fast] = [Math.exp(-10 * t), Math.exp(-16 * t)];
    for (let i = 0; i < p.length; i++) {
      const lack = (this.lack[i] ?? 0) * t;
      p[i] += i < AT.foot ? (this.rest[i] * (1 + 10 * t) + lack) * slow : (this.rest[i] * (1 + 16 * t) + lack) * fast;
    }
    return p;
  }

  tick(dt: number) {
    this.since += dt;
  }

  /** Follows how fast the body goes; in the first moment of a new movement, how much faster it went before. */
  follow(n: Stance, dt: number) {
    const { at, v, lack } = this;
    const first = this.fresh && this.since > 0;
    const [s, c] = [Math.sin(n.yaw), Math.cos(n.yaw)];
    const p = Float64Array.from(n.pose.subarray(0, AT.hand));
    for (const i of SPOTS) [p[i], p[i + 1], p[i + 2]] = [n.x + c * p[i] + s * p[i + 2], n.y + p[i + 1], n.z - s * p[i] + c * p[i + 2]];
    for (let i = 0; i < p.length; i++) {
      const now = (p[i] - at[i]) / dt;
      if (first) lack[i] = clamp(v[i] - now, -9, 9);
      else v[i] = now;
      at[i] = p[i];
    }
    if (!first) return;
    this.fresh = false;
    for (const i of SPOTS) [lack[i], lack[i + 2]] = [lack[i] * c - lack[i + 2] * s, lack[i] * s + lack[i + 2] * c];
    // feet that stand do not glide on
    if (!this.swing) lack.fill(0, AT.foot);
    // and arms that catch an edge take most of the fall at once
    else lack[AT.hips + 1] *= 0.35;
  }
}
