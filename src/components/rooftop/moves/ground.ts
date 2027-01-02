import * as THREE from "three";
import { Body } from "./body";
import { Feet, type Ground, type Height } from "./feet";
import { Rail } from "./rail";
import { makePose, type Pose } from "./pose";
import { Spring, clamp, drift, ease, lerp } from "./spring";

/** What the courier wants: how fast to go where (m/s, in the world), and whether to keep low. */
export interface Want {
  vx: number;
  vz: number;
  low: number;
  /** Where to look: the turn of the head from straight ahead (radians, to the left). */
  look?: number;
  /** Which way to turn while they stand still (radians). */
  face?: number;
}
/** How fast they pick up speed and lose it again (m/s2), running and sneaking; and how fast they turn (rad/s). */
const PICKUP = { run: 5.2, sneak: 2.6 };
const BRAKE = { run: 7.5, sneak: 3.4 };
const TURN = 5;
export const G = 9.81;


/** Walking, sneaking, balancing, running, stopping and waiting on the roof: everything with at least one foot in reach of it. */
export class Walker implements Ground {
  vx = 0;
  vz = 0;
  ax = 0;
  az = 0;
  y: number;
  low = 0;
  narrow = 0;
  groove = 0;
  /** Pushing off as hard as they can (m/s2), for a jump from standing. */
  kick = 0;
  /** How fast the body holds itself for: who pushes off hard is running before they look it (m/s). */
  show = 0;
  t = 0;
  readonly feet: Feet;
  /** The weight coming down after a jump: how far the hips sink (m). */
  readonly sink = new Spring(0, 11, 0.62);
  readonly lean = new Spring(0, 9, 0.7);
  /** How low they are (see `low`), and the trunk that folds a moment after the hips sink. */
  readonly bend = new Spring(0, 8, 0.95);
  readonly fold = new Spring(0, 17, 0.8);
  readonly head = new Spring(0, 7, 0.9);
  readonly sway = new Spring(0, 5, 0.5);
  /** Waiting low on a ridge (0 to 1): the arms come to rest on the knees. */
  readonly wait = new Spring(0, 9, 1);
  /** In the air: seconds since the jump, how long it takes, and the arc of it. */
  flight: { t: number; long: number; from: number; up: number; top: number } | null = null;
  /** How out of breath they are (0 to 1). */
  breath = 0;
  /** The hand that leans on the tiles. */
  readonly rail = new Rail();
  private readonly body = new Body(this);

  constructor(public x: number, public z: number, public yaw: number, readonly height: Height, readonly line: number, readonly gutter = NaN) {
    this.y = height(x, z);
    if (this.inGutter() > 0.5) this.groove = 1;
    this.feet = new Feet(this);
  }
  get speed() {
    return Math.hypot(this.vx, this.vz);
  }

  private inGutter() {
    return Number.isNaN(this.gutter) ? 0 : ease(0.3, 0.1, Math.abs(this.z - this.gutter)) * Math.abs(Math.sin(this.yaw));
  }

  step(want: Want, dt: number) {
    this.t += dt;
    const k = (rate: number) => 1 - Math.exp(-rate * dt);
    this.low = clamp(this.bend.to(want.low, dt), 0, 1);
    const on = ease(0.3, 0.1, Math.abs(this.z - this.line)) * Math.abs(Math.sin(this.yaw));
    this.narrow += (on - this.narrow) * k(6);
    this.groove += (this.inGutter() - this.groove) * k(6);
    // speed: never at once
    const [dx, dz] = [want.vx - this.vx, want.vz - this.vz];
    const far = Math.hypot(dx, dz);
    const slower = dx * this.vx + dz * this.vz < 0;
    const quick = ease(1, 3, Math.max(this.speed, Math.hypot(want.vx, want.vz)));
    const most = slower ? lerp(BRAKE.sneak, BRAKE.run, quick) : Math.max(this.kick, lerp(PICKUP.sneak, PICKUP.run, quick));
    // nobody changes their mind in the air
    const change = far > 1e-6 && !this.flight ? Math.min(1, (most * dt) / far, this.kick ? 1 : k(9)) : 0;
    const [ox, oz] = [this.vx, this.vz];
    this.vx += dx * change;
    this.vz += dz * change;
    this.ax = (this.vx - ox) / Math.max(dt, 1e-4);
    this.az = (this.vz - oz) / Math.max(dt, 1e-4);
    this.x += ((ox + this.vx) / 2) * dt;
    this.z += ((oz + this.vz) / 2) * dt;
    const goes = Math.hypot(want.vx, want.vz) > 0.1;
    if (goes || want.face !== undefined) {
      const to = goes ? Math.atan2(want.vx, want.vz) : want.face!;
      const off = Math.atan2(Math.sin(to - this.yaw), Math.cos(to - this.yaw));
      this.yaw += clamp(off * k(7), -TURN * dt, TURN * dt);
    }
    this.show += Math.min(this.speed - this.show, 6 * dt);
    this.wait.to(ease(0.5, 1, this.low) * ease(0.55, 0.1, this.show) * ease(0.5, 1, this.narrow), dt);
    this.feet.step(this, dt);
    if (this.flight) {
      const f = this.flight;
      f.t += dt;
      this.y = f.from + f.up * f.t - (G / 2) * f.t * f.t;
    } else {
      // over the edge of a roof it is the feet that say how high the body is
      const [a, b] = this.feet.feet.map((f) => {
        const h = this.solid(f.x, f.z);
        return f.down || Math.abs(h - this.y) < 0.35 ? h : this.y;
      });
      const under = (a + b) / 2;
      this.y += ((this.solid(this.x, this.z, under) + under) / 2 - this.y) * k(14);
    }
    const ahead = this.ax * Math.sin(this.yaw) + this.az * Math.cos(this.yaw);
    this.lean.to(clamp(ahead * 0.055, -0.3, 0.26), dt);
    this.sink.to(0, dt);
    this.fold.to(this.sink.x, dt);
    this.head.to(want.look ?? 0, dt);
    this.sway.to(drift(this.t * 1.6, 3) * this.narrow, dt);
    const tired = ease(2.5, 4.5, this.speed);
    this.breath += (tired - this.breath) * (1 - Math.exp(-dt / (tired > this.breath ? 3 : 6)));
    this.rail.step(this, this.bank(), dt);
  }

  /** How high the roof is at a spot; where there is none, as high as where they are (nobody aims for the street). */
  solid(x: number, z: number, or = this.y) {
    const h = this.height(x, z);
    return h < or - 2.5 || h > or + 1.2 ? or : h;
  }

  /** The slope of the roof at a spot, seen from the body: how much it rises ahead and to the left. */
  slope(x: number, z: number): [number, number] {
    const d = 0.07;
    const h = this.height(x, z);
    const hx = (this.solid(x + d, z, h) - this.solid(x - d, z, h)) / (2 * d);
    const hz = (this.solid(x, z + d, h) - this.solid(x, z - d, h)) / (2 * d);
    const [s, c] = [Math.sin(this.yaw), Math.cos(this.yaw)];
    return [clamp(hx * s + hz * c, -1.2, 1.2), clamp(hx * c - hz * s, -1.2, 1.2)];
  }
  /** How steeply the roof rises to the left within an arm's length: in the gutter that is the roof above it. */
  private bank() {
    const d = 0.45, h = this.height(this.x, this.z);
    const [s, c] = [Math.sin(this.yaw) * d, Math.cos(this.yaw) * d];
    const [a, b] = [this.height(this.x + c, this.z - s), this.height(this.x - c, this.z + s)].map((q) => (q < h - 2.5 || q > h + 1.2 ? null : (q - h) / d));
    return clamp(((a ?? -(b ?? 0)) - (b ?? -(a ?? 0))) / 2, -1.2, 1.2);
  }
  /** From the world to what the body sees. */
  local(x: number, y: number, z: number, to: THREE.Vector3) {
    const [s, c] = [Math.sin(this.yaw), Math.cos(this.yaw)];
    const [dx, dz] = [x - this.x, z - this.z];
    return to.set(dx * c - dz * s, y - this.y, dx * s + dz * c);
  }

  /** The pose at this moment, seen from (x, y, z) and facing `yaw`. */
  pose(p: Pose = makePose()): Pose {
    return this.body.pose(p);
  }
}
