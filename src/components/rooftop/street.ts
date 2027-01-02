/**
 * The street in front of the houses: a patrol walks up and down it with you. From down there nobody sees what is on the
 * tiles, but the gutter hangs right above their heads. When they hear something the boots stop, and that is when to wait.
 */
import { TUNING } from "@/game/tuning";
import { GUTTER, RIDGE_Z } from "./layout";
import type { Body } from "./light";

const T = TUNING.rooftop.patrol;

export interface Patrol {
  x: number;
  dir: 1 | -1;
  mode: "walk" | "halt" | "shine";
  /** Seconds since this began. */
  t: number;
  /** Where the noise was; where the torch shines, and how bright it is (0 to 1). */
  spot: number;
  torch: number;
  on: number;
}
export const createPatrol = (x: number): Patrol => ({ x, dir: -1, mode: "walk", t: 0, spot: x, torch: x, on: 0 });

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** How near the gutter somebody is (0 on the ridge, 1 in it), as far as the street can hear. */
const low = (dz: number) => clamp((dz - 2.2) / (GUTTER - 2.2), 0, 1);

/** Do they hear this much noise (0 to 1) from there? If so they stand still and listen. */
export function patrolHears(p: Patrol, x: number, dz: number, noise: number): boolean {
  const off = Math.abs(x - p.x);
  if (off > T.near || noise * low(dz) * (1 - (0.6 * off) / T.near) < T.heard) return false;
  p.spot = x;
  if (p.mode === "walk") Object.assign(p, { mode: "halt", t: 0, torch: x });
  else if (p.mode === "shine") p.t = Math.min(p.t, 0.6);
  return true;
}

/** One step, with somebody up there at `x`. */
export function stepPatrol(p: Patrol, x: number, dt: number) {
  p.t += dt;
  if (p.mode === "walk") {
    // out of sight behind you: others come from the other end of the street
    if (p.x < x - T.behind - 14) Object.assign(p, { x: x + 34, dir: -1 });
    if (p.x < x - T.behind) p.dir = 1;
    if (p.x > x + T.ahead) p.dir = -1;
    p.x += p.dir * T.walk * dt;
  } else if (p.mode === "halt") {
    if (p.t > T.halt) Object.assign(p, { mode: "shine", t: 0 });
  } else if (p.t > T.shine) Object.assign(p, { mode: "walk", t: 0 });
  const shine = p.mode === "shine" && p.t < T.shine - 0.25;
  p.on += ((shine ? 1 : 0) - p.on) * (1 - Math.exp(-9 * dt));
  const goal = p.spot + Math.sin(p.t * 1.9) * T.wander * clamp(p.t - 0.6, 0, 1);
  p.torch += clamp((goal - p.torch) * 4, -T.turn, T.turn) * dt;
}

/** How much of the torch falls on somebody in the gutter; `still`: ducked and not moving, one dark lump among the others. */
export function torchOn(p: Patrol, b: Body, still: boolean): number {
  const off = Math.abs(b.x - p.torch) / T.r;
  if (off >= 1 || b.z - RIDGE_Z < GUTTER - 0.55) return 0;
  return p.on * clamp((1 - off) / 0.4, 0, 1) * (still ? 0.1 : 1);
}

/** How many boots came down between two places along the street: two men, the second a third of a pace behind. */
export function boots(was: number, x: number): number {
  const paces = (off: number) => Math.abs(Math.floor(x / 0.75 + off) - Math.floor(was / 0.75 + off));
  return paces(0) + paces(0.36);
}

/** Where the raid van is, so many seconds after it turned into the street: it drives up, brakes and stops at the door. */
export function vanX(raid: number): number {
  const { time, door, far } = TUNING.rooftop.raid;
  const k = clamp(raid / time, 0, 1);
  // steady for the first 60% of the time and 75% of the way, then slower and slower
  return door + far * (k < 0.6 ? 1 - k / 0.8 : ((1 - k) ** 2 * 0.25) / 0.16);
}
