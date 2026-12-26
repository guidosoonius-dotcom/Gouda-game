import { createEnd, stepEnd, type End } from "./arrive";
import { createGerrit, createMan, stepGerrit, stepMan, type Actor } from "./cast";
import { createCrowd, stepCrowd, type Walker } from "./crowd";
import type { Body } from "./door";
import { createFolk, stepFolk, type Folk } from "./folk";
import { createKees, followKees } from "./framing";
import type { BikeSim } from "./sim";
import { TUNING } from "@/game/tuning";

/** Somebody on a bicycle. */
export interface Rider {
  x: number;
  z: number;
  v: number;
  yaw: number;
  /** Into the bend, -1 to 1. */
  lean: number;
  /** A foot on the ground, 0 to 1. */
  down: number;
  /** Off the bicycle, 0 to 1, and how far that has fallen over. */
  off: number;
  fell: number;
  /** On foot. */
  body: Body;
}

/**
 * Everybody in the street and where they are, for the picture: what counts is in `sim.ts`. It keeps its own time, so
 * people also run on during the question and after the end. One step for everything, before anything is drawn.
 */
export interface Stage {
  riders: Rider[];
  kees: ReturnType<typeof createKees>;
  folk: Folk[];
  crowd: Walker[];
  man: Actor;
  gerrit: Actor;
  /** Everybody on foot, for the queue at the shelter door. */
  all: Body[];
  /** How close the camera has come to the man at your wheel, 0 to 1. */
  close: number;
  end: End;
}

const rider = (x: number, z: number): Rider => ({ x, z, v: 0, yaw: 0, lean: 0, down: 1, off: 0, fell: 0, body: { x, y: 0, z, yaw: Math.PI, gone: 0, on: false, inside: false } });

export function createStage(kees: boolean): Stage {
  const folk = createFolk();
  const crowd = createCrowd();
  const gerrit = createGerrit();
  const riders = kees ? [rider(0, 0), rider(0, 0)] : [rider(0, 0)];
  return { riders, kees: createKees(), folk, crowd, man: createMan(), gerrit, all: [...folk, ...crowd, gerrit, ...riders.map((r) => r.body)], close: 0, end: createEnd() };
}

const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

function mirror(r: Rider, x: number, z: number, v: number, lean: number, still: boolean, dt: number) {
  Object.assign(r, { x, z, v, lean, yaw: -lean * 0.5 });
  r.down += ((still ? 1 : 0) - r.down) * ease(still ? 7 : 9, dt);
}

export function stepStage(st: Stage, s: BikeSim, dt: number) {
  if (dt <= 0) return;
  const [you, friend] = st.riders;
  if (s.status !== "done") {
    const side = Math.max(-1, Math.min(1, (s.x - you.x) / dt / 3));
    mirror(you, s.x, s.z, s.v, you.lean + (side - you.lean) * ease(8, dt), s.status === "ready" || s.v < 0.5, dt);
    if (friend) {
      followKees(st.kees, s, dt);
      mirror(friend, st.kees.x, st.kees.z, st.kees.v, you.lean * 0.7, st.kees.v < 0.4, dt);
    }
  }
  st.close = Math.max(0, Math.min(1, st.close + (s.status === "dilemma" ? dt : -dt * 1.3) / TUNING.bike.cast.close));
  stepEnd(st, s, dt);
  if (!st.end.cut) stepMan(st.man, s, you, dt);
  if (!st.end.cut || st.end.kind !== "kelder") stepGerrit(st.gerrit, s, you, dt);
  stepFolk(st.folk, st.all, s, dt);
  stepCrowd(st.crowd, s, dt, st.all);
}

/** Straight to the end, for whoever wants less motion. */
export function settle(st: Stage, s: BikeSim) {
  for (let i = 0; i < 1200 && !(st.end.text > 0 && st.end.t > st.end.text + 1.5); i++) stepStage(st, s, 1 / 30);
}
