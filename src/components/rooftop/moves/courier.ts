import { Carry, type Stance } from "./carry";
import type { Height } from "./feet";
import { fly, type Gap } from "./fly";
import { G, Walker, type Want } from "./ground";
import { HANG, ON_TOP } from "./hang";
import { BODY, hand, makePose, out, type Side } from "./pose";
import { reach } from "./reach";
import { SLIP, slid, tilt } from "./slip";
import { clamp, ease, lerp } from "./spring";
import { mirror } from "./track";

export type { Gap };
export type Doing = "ground" | "air" | "hang" | "slip";
export type Sound = "step" | "jump" | "land" | "catch" | "top" | "slip" | "hold";

/** The last foot comes down this far before the edge, and the push is over when the body is this far past that foot (m). */
const LAST = 0.14;
const PUSH = 0.33;
/** From standing still they push off this hard (m/s2), up to this speed (m/s). */
const KICK = 8;
const PUSHED = 3.6;
/** How far past the other edge the first foot comes down, and how far it is ahead of the body then (m). */
const FIRST = { past: 0.24, ahead: 0.3 };
/** Catching an edge: where the body is then, seen from the edge (see `HANG`). */
const CATCH = { back: 0.41, down: 0.63 };
/** How far down the roof a slip goes (m). */
const SLIDE = 1.05;

/**
 * The courier on the roofs: walks, sneaks and runs (`ground.ts`), jumps an alley, catches an edge and climbs up (`hang.ts`),
 * slips and holds on (`slip.ts`), and goes from one into the other without a seam.
 */
export class Courier {
  readonly walk: Walker;
  doing: Doing = "ground";
  /** Seconds since this began. */
  t = 0;
  /** How far down the last jump went (m). */
  fell = 0;
  sounds: Sound[] = [];
  private gap: Gap | null = null;
  /** The foot of the last step before the jump, once it is down. */
  private last: Side | null = null;
  /** Seconds since they were asked to jump. */
  private asked = 0;
  private high: Side = 0;
  private slope = 0;
  private start = { x: 0, z: 0 };
  private readonly carry = new Carry();

  constructor(x: number, z: number, yaw: number, readonly height: Height, line: number, gutter?: number) {
    this.walk = new Walker(x, z, yaw, height, line, gutter);
  }

  /** Run on and jump the alley. */
  jump(gap: Gap) {
    this.gap = gap;
    this.last = null;
    this.asked = 0;
  }

  /** On their way over an alley: from the run-up until they stand on the other side. */
  get leaping() {
    return this.gap !== null;
  }

  /** The tile under the low foot gives way. */
  slip() {
    if (this.doing !== "ground") return;
    const w = this.walk;
    const d = 0.1, s = Math.sin(w.yaw), c = Math.cos(w.yaw);
    const left = (this.height(w.x + c * d, w.z - s * d) - this.height(w.x - c * d, w.z + s * d)) / (2 * d);
    this.high = left > 0 ? 0 : 1;
    this.slope = Math.abs(left);
    this.start = { x: w.x, z: w.z };
    this.begin("slip", () => undefined);
    this.sounds.push("slip");
  }

  /** Goes over to another movement; `move` changes where the body stands, the picture stays where it was. */
  private begin(doing: Doing, move: () => void) {
    const a = this.now();
    move();
    this.doing = doing;
    this.t = 0;
    this.carry.over(a, this.plain(), doing === "hang");
  }

  step(want: Want, dt: number) {
    // (the one who gives a hand first has to get hold of them)
    this.t += dt * (this.doing === "hang" ? lerp(1, this.gap?.hand ?? 1, ease(0.3, 0.6, this.t)) : 1);
    this.carry.tick(dt);
    this.move(want, dt);
    this.carry.follow(this.now(), dt);
  }

  private move(want: Want, dt: number) {
    this.sounds.length = 0;
    const w = this.walk;
    if (this.doing === "slip") {
      const s = Math.sin(w.yaw), c = Math.cos(w.yaw), o = out(this.high);
      const down = (slid(this.t) * SLIDE) / Math.hypot(1, this.slope);
      w.x = this.start.x - o * c * down;
      w.z = this.start.z + o * s * down;
      w.y = this.height(w.x, w.z);
      if (this.t >= SLIP.long) this.stand(0.1, -0.08, 0.06);
      return;
    }
    if (this.doing === "hang") {
      if (this.t >= HANG.long) {
        const g = this.gap!;
        this.begin("ground", () => {
          this.gap = null;
          Object.assign(w, { x: g.to + ON_TOP.body, z: w.line, y: g.top, flight: null, low: 1, narrow: 1 });
          w.bend.put(1);
          w.wait.put(1);
          this.halt();
          const spot = (ahead: number): [number, number] => [g.to + ahead, w.line];
          w.feet.put(w, [spot(ON_TOP.left), spot(ON_TOP.right)], 0.1);
        });
        this.sounds.push("top");
      }
      return;
    }
    if (this.gap && this.doing === "ground") this.runUp(this.gap, dt);
    // (hands want the edge itself: whoever jumps too far to land goes along the ridge)
    const aside = this.gap?.short ? clamp((w.line - w.z) * 4, -1.2, 1.2) : 0;
    w.kick = this.gap && w.vx < PUSHED ? KICK : 0;
    w.step(this.gap ? { ...want, vx: Math.max(want.vx, 3.9), vz: aside, low: 0 } : want, dt);
    if (w.feet.landed !== null && !w.flight) this.sounds.push("step");
    if (this.gap) this.over(this.gap);
  }

  /** After a slip: both feet on the slope again. */
  private stand(wide: number, left: number, right: number) {
    const w = this.walk, s = Math.sin(w.yaw), c = Math.cos(w.yaw);
    const { pose } = this.now(), i = hand(this.high);
    const [hx, hz] = [w.x + c * pose[i] + s * pose[i + 2], w.z - s * pose[i] + c * pose[i + 2]];
    this.begin("ground", () => {
      this.halt();
      w.rail.grab(hx, hz, this.high);
      w.low = 1;
      w.bend.put(1);
      const spot = (x: number, z: number): [number, number] => [w.x + c * x + s * z, w.z - s * x + c * z];
      w.feet.put(w, [spot(wide + 0.03, left), spot(-wide - 0.03, right)], 0.1);
    });
    this.sounds.push("hold");
  }
  private halt() {
    const w = this.walk;
    Object.assign(w, { vx: 0, vz: 0, ax: 0, az: 0, show: 0, kick: 0 });
    w.feet.hang = null;
    w.sink.put(0);
    w.lean.put(0);
  }

  /** The last steps are made to fit: a foot comes down just before the edge. */
  private runUp(gap: Gap, dt: number) {
    const { feet, x } = this.walk;
    if (this.last !== null || feet.still) return;
    const { gait } = feet;
    const ahead = gait.speed * gait.time * gait.stand * 0.37;
    const plain = gait.stride / feet.stretch;
    // strides from here to where each of the next feet comes down
    const next = (1 - ((feet.phase * 2) % 1)) / 2;
    const room = gap.from - LAST - x - ahead;
    const n = Math.max(0, Math.round((room / plain - next) * 2));
    const fit = clamp(room / plain / (next + n / 2), 0.78, 1.25);
    // (not all at once for whoever only just sets off)
    this.asked += dt;
    const most = (3 + 60 * ease(0.1, 0.4, this.asked)) * dt;
    feet.stretch += clamp(fit - feet.stretch, -most, most);
  }

  private over(gap: Gap) {
    const w = this.walk, { feet } = w;
    if (!w.flight) {
      if (this.last === null && feet.landed !== null && gap.from - w.x < 0.75) {
        this.last = feet.landed;
        // the knee gives, then pushes
        w.sink.v += 0.9;
      }
      if (this.last === null) return;
      const f = feet.feet[this.last];
      if (w.x - f.x < PUSH && f.down) return;
      const end = gap.short ? gap.to - CATCH.back : gap.to + FIRST.past - FIRST.ahead;
      const long = (end - w.x) / w.vx;
      this.fell = Math.max(0, w.y - gap.top);
      const rise = gap.top - w.y - (gap.short ? CATCH.down + BODY.hips : 0);
      w.flight = { t: 0, long, from: w.y, up: (rise + (G / 2) * long * long) / long, top: gap.short ? w.y + rise : gap.top };
      feet.stretch = 1;
      if (f.down) feet.leave(w, this.last);
      // the other foot lands (or does not quite) at the end of the jump
      const left = 1 - ((feet.phase + 0.5 * (1 - this.last)) % 1);
      feet.hang = long / (left * (gap.short ? 0.85 : 1));
      this.doing = "air";
      this.t = 0;
      this.sounds.push("jump");
      return;
    }
    const { t, long, up } = w.flight;
    if (gap.short ? t >= long : feet.landed !== null) {
      if (gap.short) {
        this.begin("hang", () => undefined);
        this.sounds.push("catch");
        return;
      }
      this.begin("ground", () => {
        w.flight = null;
        feet.hang = null;
        this.gap = null;
      });
      w.sink.v += (G * t - up) * 0.85;
      this.sounds.push("land");
    }
  }

  /** Where the courier is and how they hold themselves. */
  now(): Stance {
    const n = this.plain();
    this.carry.lay(n.pose);
    // the arms take the weight a moment after the fingers have caught the edge
    if (this.doing !== "air") reach(n.pose, this.doing === "hang" ? ease(0, 0.25, this.t) : 1);
    return n;
  }

  /** The same, without what is left of the movement before this one. */
  private plain(): Stance {
    const w = this.walk, p = makePose();
    let [x, y] = [w.x, w.y];
    if (this.doing === "hang") {
      reach(HANG.at(this.t, p));
      [x, y] = [this.gap!.to, this.gap!.top];
    } else if (this.doing === "slip") {
      SLIP.at(this.t, p);
      tilt(p, this.slope);
      reach(p);
      if (this.high === 1) mirror(p);
    } else {
      w.pose(p);
      if (w.flight && this.gap) fly(p, w, this.gap, this.last);
    }
    return { x, y, z: w.z, yaw: w.yaw, pose: p };
  }
}
