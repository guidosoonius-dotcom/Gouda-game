/**
 * Kees comes along. These are his father's roofs: he goes a few steps ahead, a little to the side so that you can see past
 * him, over the alley when you come to it, and he ducks when you duck. He knows where the pigeons sleep and which tiles
 * are loose, but you hear his shoes as well. At the widest alley he goes first, and pulls you up.
 */
import { TUNING } from "@/game/tuning";
import { ALLEYS, BIRDS, WIDE } from "./course";
import { GUTTER, RIDGE_Z, height } from "./layout";
import { Courier } from "./moves/courier";
import { backTo, clearLine, groundAt, keep, steer, type RoofInput } from "./steer";

const T = TUNING.rooftop.kees;
const a = ALLEYS[WIDE];
/** Where he waits for you, past the widest alley (m). */
export const WAITS = a.to + 1.1;

export interface Kees {
  me: Courier;
  /** He is over the widest alley. */
  across: boolean;
}

/** Ahead of somebody at (x, dz), on a roof. */
export function createKees(x: number, dz: number): Kees {
  const at = x + T.lead;
  const gap = ALLEYS.find((q) => at > q.from - 0.5 && at < q.to + 0.5);
  return { me: new Courier(gap ? gap.to + 0.6 : at, RIDGE_Z + aside(dz), Math.PI / 2, height, RIDGE_Z, RIDGE_Z + GUTTER), across: x > a.to };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
/** Below you near the ridge, above you further down. */
const aside = (dz: number, much: number = T.aside) => dz + (dz < 1.6 ? much : -much);

/** One step ahead of somebody at (x, dz) who goes `vx` along the row; `still`: they duck and wait. */
export function stepKees(k: Kees, x: number, dz: number, vx: number, still: boolean, dt: number) {
  const { walk } = k.me;
  const here = walk.z - RIDGE_Z;
  const next = ALLEYS.find((q) => walk.x < q.to && walk.x < q.from);
  const first = x > T.ahead && x < a.to && walk.x < a.from;
  let goal = first || (x < a.to && walk.x > a.from) ? WAITS : Math.min(x + T.lead, T.last);
  // over an alley when you come to it, and not before
  const over = !!next && (first || goal > next.from - 0.9);
  if (over) goal = Math.max(goal, next.to + 0.8);
  const room = goal - walk.x;
  // you come past: he makes way
  const close = clamp(1.6 - Math.abs(walk.x - x), 0, 1);
  let lane = first ? 0.1 : aside(dz, T.aside + close * T.way);
  for (const b of BIRDS) if (Math.abs(walk.x + 0.7 - b.x) < 1.6 && Math.abs(lane - b.dz) < T.birds) lane = b.dz + T.birds;
  // he knows what stands on these roofs: round it in good time
  lane = clearLine(walk.x, lane, T.sees);
  const input: RoofInput = { ahead: room > 0.25 ? 1 : 0, side: 0 };
  let plan = steer(walk, input, T.hand);
  // too high to jump from here: up to the ridge, where it is not
  if (over && (plan.stop === "high" || plan.stop === "wide")) ((lane = 0.1), (plan = { ...plan, jump: null }));
  const { want, jump } = plan;
  const off = lane - here;
  let fast = 0;
  if (input.ahead || Math.abs(off) > 0.3) {
    fast = input.ahead ? clamp(Math.max(0, vx) + room * 1.6, 0, over && room > 2 ? T.speed * 1.12 : T.speed) : 0.9;
    // (round a dormer `steer` knows the way)
    const round = Math.abs(want.vz) > 1.2 && want.vx < 3;
    if (!round) want.vz = clamp(off * 3, -1.9, 1.9);
    // (he is as quick on the tiles as on the ridge)
    want.vx = input.ahead ? Math.min((want.vx * T.speed) / (TUNING.rooftop.run[1] * TUNING.rooftop.pace[groundAt(walk.x, here)]), fast * clamp(1.3 - Math.abs(off) * 0.5, 0.25, 1)) : 0;
  }
  want.low = fast > 2.4 && !(still && room < 1) ? 0 : 1;
  if (k.me.doing === "ground" && !k.me.leaping) {
    if (over && jump) k.me.jump(jump);
    else if (next) want.vx = Math.min(want.vx, Math.max(0, next.from - (over ? 0.45 : 1.3) - walk.x) * 3);
  }
  // over there he looks round: where are you?
  if (x < a.to && walk.x > a.to && room < 0.25 && walk.speed < 0.4) want.face = -Math.PI / 2;
  k.me.step(want, dt);
  if (k.me.doing === "ground" && !k.me.leaping) keep(walk, backTo(walk.x));
  k.across ||= walk.x > a.to + 0.5 && k.me.doing === "ground";
}
