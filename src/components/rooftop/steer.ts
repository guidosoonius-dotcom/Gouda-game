/**
 * From the thumb to the feet: how fast and where to go on this spot of this roof, round what stands in the way, and what
 * happens at an alley. Kees uses it too. Nobody ever falls: where you cannot get over you stop, and `stop` says why.
 */
import { TUNING } from "@/game/tuning";
import { ALLEYS, LADDER, WIDE } from "./course";
import { BLOCKS, GUTTER, RIDGE_Z, floorOf, height, type Block } from "./layout";
import type { Gap } from "./moves/courier";
import type { Want } from "./moves/ground";

const T = TUNING.rooftop;

/** Where the thumb pulls: `ahead` along the roofs, `side` toward the street (both -1 to 1). Nothing: duck and wait. */
export interface RoofInput {
  ahead: number;
  side: number;
}
/** Why somebody stands at an edge: they only came sneaking, the other side is too high here, or it is too far. */
export type Stop = "edge" | "high" | "wide" | "kees";
export interface Plan {
  want: Want;
  jump: Gap | null;
  stop: Stop | null;
}
interface Mover {
  x: number;
  z: number;
  vx: number;
  vz: number;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const mix = ([a, b]: readonly number[], k: number) => a + (b - a) * clamp(k, 0, 1);

/** The body is this wide to either side (m). */
const BODY = 0.27;
/** How fast anybody goes up or down a roof (m/s), and the pull toward the ridge, the gutter and the ladder. */
const ASIDE = 1.7;
/** As near to the edge of an alley as anybody walks (m). */
const NEAR = 0.6;
const PULL = 2.6;

/** The alley ahead of `x` that still has to be crossed. */
export const alleyAt = (x: number) => ALLEYS.findIndex((a) => x < a.to - 0.1);
/** On the ladder, or right in front of it. */
export const onLadder = (x: number, dz: number) => {
  const a = ALLEYS[WIDE];
  return x > a.from - 1.6 && x < a.to + 0.5 && Math.abs(dz - LADDER.dz) < 0.6;
};

/** Which part of the roof this is, and what is left of your speed there. */
export function groundAt(x: number, dz: number) {
  const { flat, max } = floorOf(x);
  const over = height(x, RIDGE_Z + dz);
  const a = ALLEYS[WIDE];
  if (x > a.from && x < a.to && over > 0) return "ladder" as const;
  if (flat) return "flat" as const;
  if (dz > max - 0.35) return "gutter" as const;
  return dz < 0.35 ? ("ridge" as const) : ("tiles" as const);
}

/** What stands so close together that nobody gets between it counts as one thing. */
const THINGS = BLOCKS.reduce<Block[]>((all, b) => {
  const near = all.find((q) => b.x0 - q.x1 < 2 * BODY && b.d0 - q.d1 < 2 * BODY && q.d0 - b.d1 < 2 * BODY);
  if (!near) return [...all, { ...b }];
  Object.assign(near, { x0: Math.min(near.x0, b.x0), x1: Math.max(near.x1, b.x1), d0: Math.min(near.d0, b.d0), d1: Math.max(near.d1, b.d1) });
  return all;
}, []);

/**
 * Round whatever stands on the roof: aside in time, and slower when there is not enough room for that. `side`: which way
 * the thumb points; `most`: as far along the row as you can go here. True when they slide along something to its corner.
 */
export function around(at: Mover, want: { vx: number; vz: number }, side = 0, most = Infinity) {
  const dz = at.z - RIDGE_Z;
  let slides = false;
  for (const b of THINGS) {
    const [x0, x1, d0, d1] = [b.x0 - BODY, b.x1 + BODY, b.d0 - BODY, b.d1 + BODY];
    if (x1 < at.x - 0.1 || x0 > at.x + 3.4) continue;
    const beside = at.x > x0 - 0.12 && at.x < x1 + 0.12;
    if (beside || dz <= d0 || dz >= d1) {
      // no further toward it than its edge
      if (beside) {
        const above = dz < (d0 + d1) / 2, left = at.x < (x0 + x1) / 2 || x1 > most;
        // right next to its side: a little away from it
        if (dz > d0 + 0.1 && dz < d1 - 0.1) {
          want.vx = left ? Math.min(want.vx, -0.5) : Math.max(want.vx, 0.5);
          continue;
        }
        const into = ((above ? d0 : d1) - dz) * 6;
        if (above ? want.vz <= into : want.vz >= into) continue;
        want.vz = into;
        // straight at it: along it to the nearest corner
        if (Math.abs(into) > 0.6 || Math.abs(want.vx) > 0.6 || side === 0) continue;
        want.vx = left ? -0.9 : 0.9;
        slides = true;
      }
      continue;
    }
    if (at.x >= x1 || want.vx <= 0) {
      if (at.x >= x1 && want.vx < 0) want.vx = Math.max(want.vx, (x1 - at.x) * 6);
      continue;
    }
    // the shortest way round, or the way the thumb points
    const up = dz - d0 + 0.04, down = d1 - dz + 0.04;
    const goUp = side < 0 || (side === 0 && up < down);
    const off = goUp ? -up : down;
    want.vz = clamp(off * 7, -ASIDE, ASIDE);
    const room = Math.max(0, x0 - at.x);
    want.vx = Math.min(want.vx, Math.max(0, (room * ASIDE) / Math.max(0.15, Math.abs(off)) - 0.1, 0), room * 5);
  }
  return slides;
}

/** The line nearest to `dz` on which nothing stands in the way for the next `far` metres. */
export function clearLine(x: number, dz: number, far: number) {
  const { max } = floorOf(x);
  let line = dz;
  for (const b of THINGS) {
    const [d0, d1] = [b.d0 - BODY - 0.04, b.d1 + BODY + 0.04];
    if (b.x1 + BODY < x || b.x0 - BODY > x + far || line <= d0 || line >= d1) continue;
    line = d0 >= 0 && (line - d0 < d1 - line || d1 > max) ? d0 : d1;
  }
  return line;
}

/** What to do with the thumb there. `hand`: how much quicker you are up at the widest alley with somebody to pull you; 0: Kees is not over yet. */
export function steer(at: Mover & { low: number }, input: RoofInput, hand = 1): Plan {
  const dz = at.z - RIDGE_Z;
  const pull = Math.min(1, Math.hypot(input.ahead, input.side));
  const { dead, run } = T.thumb;
  const plan: Plan = { want: { vx: 0, vz: 0, low: 1 }, jump: null, stop: null };
  const i = alleyAt(at.x), alley = i < 0 ? null : ALLEYS[i];
  if (pull >= dead) {
    const hurry = pull > run && input.ahead > -0.2 * pull;
    const running = hurry && input.ahead > 0.3 * pull;
    const fast = hurry ? mix(T.run, (pull - run) / (0.95 - run)) : mix(T.sneak, (pull - dead) / (run - dead));
    const ground = groundAt(at.x, dz);
    const ladder = onLadder(at.x, dz) && input.ahead > 0;
    // nearly straight on is straight on
    const aim = Math.sign(input.side) * Math.max(0, Math.abs(input.side) - 0.22 * Math.abs(input.ahead));
    const v = { vx: (fast * T.pace[ground] * input.ahead) / pull, vz: clamp((fast * T.pace.side * aim) / pull, -ASIDE, ASIDE) };
    if (input.ahead < 0) v.vx = Math.max(v.vx, -T.back);
    if (ladder) Object.assign(v, { vx: Math.min(v.vx, T.sneak[1] * T.pace.ladder), vz: clamp((LADDER.dz - dz) * 5, -1, 1) });
    else if (aim === 0 && input.ahead > 0) {
      const { flat, max } = floorOf(at.x);
      if (dz < 0.55) v.vz = -dz * PULL;
      else if (!flat && dz > max - 0.55) v.vz = (max - dz) * PULL;
    }
    const edge = alley && !ladder && at.x > alley.from - T.jump.from;
    if (edge) Object.assign(plan, cross(at, dz, i, running, hand));
    // (at the edge the whole pull goes to the side: on is not possible there)
    if (plan.stop) v.vz = clamp(v.vz * 3, -ASIDE, ASIDE);
    // who looks for a better spot along the edge may come nearer to it than who only stands there
    const halt = (room: number) => edge && !plan.jump && (v.vx = Math.min(v.vx, alley.from - room - at.x <= 0 ? 0 : brake(alley.from - room - at.x)));
    halt(Math.abs(v.vz) > 0.3 ? NEAR : T.jump.stop);
    if (around(at, v, Math.abs(aim) > 0.4 * pull ? Math.sign(aim) : 0, alley ? alley.from - NEAR : undefined)) halt(NEAR);
    plan.want = { ...v, low: running && !ladder ? 0 : 1 };
  }
  const { max } = floorOf(at.x);
  const { want } = plan;
  const ladder = alley && at.x > alley.from && at.x < alley.to;
  const [lo, hi] = ladder ? [LADDER.dz - 0.08, LADDER.dz + 0.08] : [0, max];
  want.vz = clamp(want.vz, (lo - dz) * 5, (hi - dz) * 5);
  return plan;
}

/** How fast you may still go to stand still after `room` metres. */
const brake = (room: number) => Math.min(room * 3, Math.sqrt(9 * room));

/** At an alley: over it, or why not. */
function cross(at: Mover, dz: number, i: number, running: boolean, hand: number): Pick<Plan, "jump" | "stop"> {
  const a = ALLEYS[i], far = RIDGE_Z + dz;
  const top = height(a.to + 0.3, far), rise = top - height(a.from - 0.3, far);
  const wide = i === WIDE;
  const can = wide ? dz <= 0.7 : rise <= T.jump.up;
  const there = at.x > a.from - T.jump.stop - 0.35;
  if (wide && can && !hand) return { jump: null, stop: there ? "kees" : null };
  if (can && running) return { stop: null, jump: wide ? { from: a.from, to: a.to, top: height(a.to + 0.3, RIDGE_Z), short: true, hand } : { from: a.from, to: a.to, top } };
  return { jump: null, stop: !there ? null : can ? "edge" : wide ? "wide" : "high" };
}

/** Whatever happens, nobody walks into a wall or off the edge: the last word, straight on the body (m, tiny steps). */
export function keep(at: Mover, last: number) {
  const dz = at.z - RIDGE_Z;
  for (const b of THINGS) {
    const [x0, x1, d0, d1] = [b.x0 - BODY * 0.8, b.x1 + BODY * 0.8, b.d0 - BODY * 0.8, b.d1 + BODY * 0.8];
    if (at.x <= x0 || at.x >= x1 || dz <= d0 || dz >= d1) continue;
    const out = [at.x - x0, x1 - at.x, dz - d0, d1 - dz];
    const n = out.indexOf(Math.min(...out));
    if (n < 2) ((at.x = n ? x1 : x0), (at.vx = 0));
    else ((at.z = RIDGE_Z + (n === 2 ? d0 : d1)), (at.vz = 0));
  }
  const i = alleyAt(at.x), a = i < 0 ? null : ALLEYS[i];
  if (a && at.x > a.from - 0.3 && !onLadder(at.x, at.z - RIDGE_Z)) ((at.x = a.from - 0.3), (at.vx = Math.min(0, at.vx)));
  if (at.x < last) ((at.x = last), (at.vx = Math.max(0, at.vx)));
}
/** You do not go back over an alley, nor past the attic where it began. */
export const backTo = (x: number) => ALLEYS.reduce((to, a) => (x > a.to - 0.1 ? a.to + 0.3 : to), -2.6);
export const inGutter = (x: number, dz: number) => groundAt(x, dz) === "gutter" && dz > GUTTER - 0.35;
