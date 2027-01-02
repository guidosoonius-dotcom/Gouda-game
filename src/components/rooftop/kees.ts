/**
 * Kees comes along. He goes where you went, a few steps behind, ducks when you duck, and his shoes make noise too. Before
 * the widest alley he runs ahead: he jumps first, and pulls you up.
 */
import { TUNING } from "@/game/tuning";
import { ALLEYS, WIDE } from "./course";
import { GUTTER, RIDGE_Z, height } from "./layout";
import { Courier } from "./moves/courier";
import { backTo, keep, steer, type RoofInput } from "./steer";

const T = TUNING.rooftop.kees;
const a = ALLEYS[WIDE];
/** Where he waits for you, past the widest alley (m). */
export const WAITS = a.to + 1.1;

export interface Kees {
  me: Courier;
  /** Where you went: your distance from the ridge (m) at every half metre along the row. */
  trail: number[];
  /** He is over the widest alley. */
  across: boolean;
}

const slot = (x: number) => Math.max(0, Math.round((x + 6) * 2));
export const createKees = (x: number, dz: number): Kees => ({
  me: new Courier(x - T.gap, RIDGE_Z + dz, Math.PI / 2, height, RIDGE_Z, RIDGE_Z + GUTTER),
  trail: [],
  across: x > WAITS,
});

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** One step behind somebody at (x, dz); `still`: they duck and wait. */
export function stepKees(k: Kees, x: number, dz: number, still: boolean, dt: number) {
  const { walk } = k.me;
  k.trail[slot(x)] = dz;
  const before = k.trail[slot(x) - 1];
  if (before === undefined) k.trail[slot(x) - 1] = dz;
  // from here on he goes ahead, along the ridge, until he is on the other side
  const first = x > T.ahead && x < a.to && walk.x < WAITS + 0.4;
  const here = walk.z - RIDGE_Z;
  const goal = first ? WAITS : x - T.gap;
  const lane = first ? 0.1 : (k.trail[slot(walk.x + 0.5)] ?? dz);
  const room = goal - walk.x;
  const over = ALLEYS.some((q) => walk.x < q.from && goal > q.from - 0.6 && q.from - walk.x < 2.6);
  const input: RoofInput = { ahead: 0, side: 0 };
  let fast = 0;
  if (k.me.doing === "ground" && (room > 0.25 || Math.abs(lane - here) > 0.3)) {
    fast = clamp(room * 2.2, 0, room > 2.5 ? T.speed * 1.12 : T.speed);
    input.ahead = 1;
  }
  const { want, jump } = steer(walk, input);
  if (input.ahead) {
    const off = lane - here;
    // (round a dormer `steer` knows the way; otherwise it is your way he goes)
    const round = Math.abs(want.vz) > 1.2 && want.vx < 3;
    if (!round) want.vz = clamp(off * 3, -1.9, 1.9);
    want.vx = Math.min(want.vx, fast * clamp(1.3 - Math.abs(off) * 0.5, 0.25, 1));
    want.low = fast > 2.4 ? 0 : 1;
  }
  want.low = still && !first && room < 1 ? 1 : want.low;
  // he does not wait at the edge for you to come: he jumps when you are over, or when it is his turn to go first
  const go = over && (first || x > ALLEYS.find((q) => walk.x < q.from)!.to - 0.1);
  if (k.me.doing === "ground" && !k.me.leaping) {
    if (go && jump) k.me.jump(jump);
    else if (!go) {
      const next = ALLEYS.find((q) => walk.x < q.to);
      if (next && walk.x < next.from) want.vx = Math.min(want.vx, Math.max(0, next.from - 1.3 - walk.x) * 3);
    }
  }
  k.me.step(want, dt);
  if (k.me.doing === "ground" && !k.me.leaping) keep(walk, backTo(walk.x));
  k.across ||= walk.x > a.to + 0.5 && k.me.doing === "ground";
}
