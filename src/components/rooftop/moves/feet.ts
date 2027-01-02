import { BODY, SIDES, out, type Side } from "./pose";
import { RUN, WALK, swing } from "./stride";

/**
 * Where the courier puts their feet. A foot that is down stays on its spot of the roof, whatever the body does; a foot
 * in the air is on its way to where the body will need it. So a start, a stop, a turn and a slope all look after
 * themselves: the next foot simply lands somewhere else.
 */
export type Height = (x: number, z: number) => number;
export interface Foot {
  down: boolean;
  /** On the ground: the spot under the ankle, in the world. In the air: where it is going. */
  x: number;
  z: number;
  yaw: number;
  /** How long it has been down, as a part of the time it stays; or how far it is through the air (0 to 1). */
  u: number;
  /** Where it left the ground, seen from the body (to the left, up, ahead). */
  from: [number, number, number];
  tip: number;
  /** How far the heel was up when it left, and how far the stride was then (0 to 1). */
  tipped: number;
  off: number;
  /** Which way it pointed then, and how it lay on the slope (pitch, roll). */
  turned: number;
  slant: [number, number];
  /** In the air: seconds until it lands. */
  left: number;
}
export interface Gait {
  speed: number;
  /** Metres in a stride (two steps) and seconds it takes. */
  stride: number;
  time: number;
  /** The part of a stride that a foot is down. */
  stand: number;
  /** 0: the steps of a walk, 1: those of a run. */
  run: number;
}

/** Speed (m/s), stride (m), and the part of it that a foot is down. */
const GAITS = [
  [0, 0.45, 0.72], [0.4, 0.6, 0.69], [0.9, 0.95, 0.65], [1.5, 1.22, 0.58], [2.3, 1.65, 0.42], [3.3, 2.35, 0.27], [4.6, 3.1, 0.195], [6, 3.8, 0.17],
] as const;
const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** How much of a run it is at this speed (0 a walk, 1 a run). */
export const runs = (speed: number) => smooth(1.7, 3, speed);
export function gaitAt(speed: number, to: Gait): Gait {
  let i = 1;
  while (i < GAITS.length - 1 && speed > GAITS[i][0]) i++;
  const [a, b] = [GAITS[i - 1], GAITS[i]];
  const k = Math.max(0, Math.min(1, (speed - a[0]) / (b[0] - a[0])));
  to.speed = speed;
  to.stride = a[1] + (b[1] - a[1]) * k;
  to.stand = a[2] + (b[2] - a[2]) * k;
  // at a crawl a step does not take forever
  to.time = Math.min(1.5, to.stride / Math.max(0.05, speed));
  to.run = runs(speed);
  return to;
}

/** A body standing or moving on a roof, as far as its feet are concerned. */
export interface Ground {
  x: number;
  y: number;
  z: number;
  yaw: number;
  /** How fast it goes, in the world (m/s), and how fast that changes (m/s2). */
  vx: number;
  vz: number;
  ax: number;
  az: number;
  height: Height;
  /** The line the feet keep to, if they are on a ridge (z), and how strictly (0 to 1). */
  line: number;
  narrow: number;
  /** The same for the gutter: both feet beside each other, but inside it. */
  gutter: number;
  groove: number;
  /** 0 upright, 1 sneaking: wider steps, feet put down with care. */
  low: number;
}

/** Slower than this (m/s) the body stands; a foot this far from its place (m) is put right. */
const STILL = 0.12;
const ASKEW = 0.07;
const PUT = 0.34;
/** A foot further behind than this (m) comes off the roof. */
const REACH = 0.58;
const W = { way: 0, up: 0, tip: 0 };
const R = { way: 0, up: 0, tip: 0 };

export class Feet {
  readonly feet: [Foot, Foot];
  readonly gait: Gait = { speed: 0, stride: 1, time: 1, stand: 0.7, run: 0 };
  /** Strides since the left foot last landed (0 to 1). */
  phase = 0;
  /** True while both feet are down and nobody is going anywhere. */
  still = true;
  private going = false;
  private late = 0;
  /** Which foot landed in the last step, if any, and with what speed: for the sound and the dust. */
  landed: Side | null = null;
  /** Set to take longer or shorter strides than the speed asks for (the run-up to a jump). */
  stretch = 1;
  /** In the air over an alley: how many seconds a whole stride would take now. */
  hang: number | null = null;

  constructor(g: Ground) {
    const spot = (side: Side): Foot => ({ down: true, ...this.home(g, side), yaw: g.yaw, u: 0, from: [0, 0, 0], tip: 0, tipped: 0, off: 1, turned: g.yaw, slant: [0, 0], left: 0 });
    this.feet = [spot(0), spot(1)];
  }

  /** How far from the middle a foot is put, and where that is when the body stands still. */
  private width(g: Ground) {
    const w = (0.095 + 0.05 * g.low) * (1 - 0.55 * this.gait.run);
    return w + (0.035 - w) * g.narrow + (0.06 - w) * g.groove;
  }
  private home(g: Ground, side: Side) {
    const w = out(side) * (this.width(g) + 0.025 * (1 - g.narrow) * (1 - g.groove));
    // on a ridge one foot stands before the other
    const ahead = BODY.ankle.z + 0.03 + out(side) * (0.05 * g.low + 0.16 * g.narrow);
    return this.place(g, w, ahead);
  }
  private place(g: Ground, left: number, ahead: number, x = g.x, z = g.z) {
    const [s, c] = [Math.sin(g.yaw), Math.cos(g.yaw)];
    const to = { x: x + c * left + s * ahead, z: z - s * left + c * ahead };
    // on a ridge the feet keep to the ridge, wherever the body sways
    to.z += (g.line - s * left - to.z) * g.narrow * Math.abs(s);
    if (g.groove > 0) to.z += (g.gutter - s * left - to.z) * g.groove * Math.abs(s);
    return to;
  }

  /** Puts both feet where they are told to be (after a jump or a climb). */
  put(g: Ground, spots: [[number, number], [number, number]], phase: number) {
    for (const s of SIDES) Object.assign(this.feet[s], { down: true, x: spots[s][0], z: spots[s][1], yaw: g.yaw, u: 0.3, tip: 0 });
    this.phase = phase;
    this.still = false;
    this.going = false;
    gaitAt(Math.hypot(g.vx, g.vz), this.gait);
  }

  step(g: Ground, dt: number) {
    const speed = Math.hypot(g.vx, g.vz);
    const gait = gaitAt(speed, this.gait);
    gait.stride *= this.stretch;
    gait.time *= this.stretch;
    const time = this.hang ?? gait.time;
    this.landed = null;
    const moving = speed > STILL;
    if (moving && !this.going) {
      // set off with the foot that is in the air already, or else with the one that is furthest behind
      const back = SIDES.map((s) => (this.feet[s].x - g.x) * g.vx + (this.feet[s].z - g.z) * g.vz);
      const up = SIDES.find((s) => !this.feet[s].down);
      const first = up ?? (back[0] <= back[1] ? 0 : 1);
      // (that one was on its way to somewhere else: it changes its mind, not its place)
      this.late = up === undefined ? 0 : 0.25;
      const done = up === undefined ? 0 : this.feet[up].u;
      this.phase = (gait.stand + done * (1 - gait.stand) + 0.5 * first) % 1;
      this.feet[first].off = gait.stand;
      this.still = false;
    } else if (moving) this.phase = (this.phase + dt / time) % 1;
    this.going = moving;
    this.late -= dt;
    for (const side of SIDES) {
      const f = this.feet[side];
      const p = (this.phase + 0.5 * side) % 1;
      if (!moving) this.settle(g, f, side, dt);
      else if (f.down) {
        const most = Math.max(4, 1.5 / (time * gait.stand)) * dt;
        f.u += Math.min(most, p / gait.stand - f.u);
        // who brakes does not wait until the leg behind is stretched to its end
        const behind = ((g.x - f.x) * g.vx + (g.z - f.z) * g.vz) / speed;
        if (p >= gait.stand || (behind > REACH && p > 0.25)) this.leave(g, side);
      } else if (p < f.off - 0.02) this.land(side);
      if (moving && !f.down) {
        const fresh = f.u === 0;
        f.u = Math.max(f.u, (p - f.off) / (1 - f.off));
        this.aim(g, f, side, (1 - p) * time, fresh || this.late <= 0 ? 1 : 1 - Math.exp(-28 * dt));
      }
    }
    if (!moving && this.feet[0].down && this.feet[1].down) this.still = true;
  }

  /** Standing still: a foot in the air comes down, and one that stands askew is put right, one at a time. */
  private settle(g: Ground, f: Foot, side: Side, dt: number) {
    const home = this.home(g, side);
    if (!f.down) {
      f.u += dt / PUT;
      const k = 1 - Math.exp(-14 * dt);
      f.x += (home.x - f.x) * k;
      f.z += (home.z - f.z) * k;
      f.yaw += (g.yaw - f.yaw) * k;
      f.left = Math.max(0, 1 - f.u) * PUT;
      if (f.u >= 1) this.land(side);
      return;
    }
    f.u += Math.max(-2 * dt, Math.min(dt, 0.3 - f.u));
    const other = this.feet[1 - side];
    const off = Math.hypot(home.x - f.x, home.z - f.z) + Math.abs(f.yaw - g.yaw) * 0.25;
    if (off > ASKEW && other.down) {
      this.leave(g, side);
      Object.assign(f, home, { yaw: g.yaw });
    }
  }

  /** A foot comes off the roof. */
  leave(g: Ground, side: Side) {
    const f = this.feet[side];
    const [s, c] = [Math.sin(g.yaw), Math.cos(g.yaw)];
    const [dx, dz] = [f.x - g.x, f.z - g.z];
    const up = g.height(f.x, f.z) - g.y;
    f.from = [dx * c - dz * s, up < -2.5 ? 0 : up, dx * s + dz * c];
    Object.assign(f, { down: false, u: 0, tipped: f.tip, turned: f.yaw, off: Math.min(0.95, (this.phase + 0.5 * side) % 1) });
  }
  private land(side: Side) {
    const f = this.feet[side];
    f.down = true;
    f.u = 0;
    this.landed = side;
  }

  /** Where the foot will be needed `left` seconds from now: ahead of the body by nearly half of what it will pass over. */
  private aim(g: Ground, f: Foot, side: Side, left: number, k: number) {
    const { time, stand, run, speed } = this.gait;
    f.left = left;
    const over = speed * time * stand * (0.5 - 0.13 * run);
    // who slows down puts the foot further ahead, who speeds up further back
    const way = speed > 0.01 ? [g.vx / speed, g.vz / speed] : [Math.sin(g.yaw), Math.cos(g.yaw)];
    const push = Math.max(-0.16, Math.min(0.12, -(g.ax * way[0] + g.az * way[1]) * 0.035));
    const [x, z] = [g.x + g.vx * left + way[0] * (over + push), g.z + g.vz * left + way[1] * (over + push)];
    const to = this.place(g, out(side) * this.width(g), BODY.ankle.z * (1 - run), x, z);
    f.x += (to.x - f.x) * k;
    f.z += (to.z - f.z) * k;
    f.yaw += (g.yaw + out(side) * 0.06 * (1 - run) - f.yaw) * k;
  }

  /** The way of a foot in the air at this moment (see `swing`), between that of a walk and of a run. */
  air(f: Foot) {
    const u = Math.min(1, f.u);
    swing(WALK, u, W);
    swing(RUN, u, R);
    const k = this.gait.run;
    W.way += (R.way - W.way) * k;
    W.up += (R.up - W.up) * k;
    W.tip += (R.tip - W.tip) * k;
    return W;
  }
}
