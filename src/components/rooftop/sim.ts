/**
 * Over de daken: pure simulation, no rendering, frame-rate independent. The body in it is the real one (`moves/`): where
 * it is, how low and how fast is what the searchlights and the street see and hear. One thumb: a little is sneaking, far
 * is running, letting go is ducking.
 */
import { TUNING } from "@/game/tuning";
import type { RoofEnd } from "./arrive";
import { ALLEYS, BIRDS, CHIMNEYS, START, TILES } from "./course";
import { createKees, stepKees, type Kees } from "./kees";
import { GUTTER, RIDGE_Z, floorOf, height } from "./layout";
import { createLight, hears, litBy, stepLight, type Body, type Light } from "./light";
import { Courier, type Sound } from "./moves/courier";
import { backTo, groundAt, keep, steer, type RoofInput, type Stop } from "./steer";
import { createPatrol, patrolHears, stepPatrol, torchOn, type Patrol } from "./street";

export type { RoofInput };
const T = TUNING.rooftop;
const N = T.noise;

/** Here you are at the skylight of the print shop: the rest is the last picture. */
export const FINISH = CHIMNEYS[CHIMNEYS.length - 1] - 4.2;

export type RoofStatus = "ready" | "play" | "done";
export type RoofOutcome = "ongezien" | "gezien" | "telaat";
export type Made = Sound | "creak" | "birds";
/** A sound on the roofs: where, how loud (0 to 1) and whose. */
export interface Noise {
  type: Made | "tile";
  x: number;
  z: number;
  loud: number;
  kees?: boolean;
}
export type RoofEvent =
  | Noise
  | { type: "heard" | "halt" | "shine" | "seen" | "hide" | "raid" | "across"; x: number }
  | { type: "done"; outcome: RoofOutcome };

export interface RoofSim {
  status: RoofStatus;
  t: number;
  x: number;
  z: number;
  me: Courier;
  kees: Kees | null;
  lights: Light[];
  patrol: Patrol;
  /** How loud it is around you (0 to 1), and how much of a light falls on you (0 to 1). */
  noise: number;
  lit: number;
  /** How sure the guard is that there is somebody (0 to 1), how often he was, and seconds left to get away after that. */
  seen: number;
  caught: number;
  hide: number;
  stop: Stop | null;
  timeLeft: number;
  /** Seconds since the raid van turned into the street, or null. */
  raid: number | null;
  /** Loose tiles (0 loose, 1 creaked, 2 gone) and pigeons (true: flown). */
  tiles: number[];
  birds: boolean[];
  /** Ready for the next noise to be heard. */
  quiet: boolean;
  outcome: RoofOutcome | null;
  /** The last pictures, once the run is over (`arrive.ts`). */
  end: RoofEnd | null;
}

/** Puts you (and Kees ahead of you) on the roof at `x`, `dz` metres below the ridge. */
export function place(s: RoofSim, x: number, dz: number) {
  s.me = new Courier(x, RIDGE_Z + dz, Math.PI / 2, height, RIDGE_Z, RIDGE_Z + GUTTER);
  s.me.walk.low = 1;
  s.me.walk.bend.put(1);
  Object.assign(s, { x, z: RIDGE_Z + dz });
  if (s.kees) s.kees = createKees(x, dz);
}

export function createRoof(kees = false, start: 0 | 1 = 0): RoofSim {
  const x = START[start];
  const s = {
    status: "ready", t: 0, x, z: RIDGE_Z, kees: kees ? createKees(x, 0.1) : null, lights: [createLight(0), createLight(1)],
    patrol: createPatrol(x + 16), noise: 0, lit: 0, seen: 0, caught: 0, hide: 0, stop: null, timeLeft: T.time, raid: null,
    tiles: TILES.map(() => 0), birds: BIRDS.map(() => false), quiet: true, outcome: null, end: null,
  } as unknown as RoofSim;
  place(s, x, 0.1);
  return s;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const dzOf = (s: RoofSim) => s.z - RIDGE_Z;
/** Ducked and not moving: one dark lump among the others. */
export const isStill = (s: RoofSim) => s.me.doing === "ground" && s.me.walk.speed < 0.3 && s.me.walk.low > 0.75;
const isRunning = (s: RoofSim) => s.me.doing === "air" || s.me.walk.speed > 2.4;

/** From their soles to the top of their head: 1.74 m upright, 1.12 sneaking, less when they duck and wait. */
export function bodyOf(s: RoofSim): Body {
  const { walk, doing } = s.me;
  const tall = doing === "slip" ? 0.5 : doing === "hang" ? 0.6 : 1.74 - 0.62 * walk.low - 0.2 * walk.low * clamp01(1 - walk.speed / 0.6);
  return { x: s.x, z: s.z, tall };
}

/** How near the danger is, 0..1, for the music: a beam or a patrol that comes to look, standing in the light, seen. */
export function roofDanger(s: RoofSim): number {
  if (s.status !== "play") return 0;
  if (s.hide > 0) return 1;
  const near = Math.max(0, ...s.lights.map((l) => clamp01(1 - (Math.abs(l.x - s.x) - T.light.r) / TUNING.music.roofNear) * (l.mode === "sweep" ? 0.45 : 0.65)));
  const boots = s.patrol.mode === "walk" || dzOf(s) < 3 ? 0 : 0.6;
  return Math.max(near, boots, s.lit > 0.15 ? 0.7 : 0, s.seen > 0.05 ? 0.65 + 0.35 * s.seen : 0, s.raid === null ? 0 : 0.8);
}

const LOUD: Partial<Record<Sound, number>> = { jump: N.jump, land: N.land, catch: N.climb, top: N.climb * 0.4, slip: N.slip, hold: N.sneak };

/** What the courier (or Kees) is heard to do in this step. */
function listen(s: RoofSim, me: Courier, kees: boolean, ev: RoofEvent[]) {
  const { walk } = me;
  const part = kees ? N.kees : 1;
  const zinc = groundAt(walk.x, walk.z - RIDGE_Z) === "gutter" ? N.gutter : 1;
  const engine = s.raid === null ? 1 : N.engine;
  const say = (type: Noise["type"], loud: number, x = walk.x, z = walk.z) => {
    const l = loud * part * engine;
    s.noise = Math.min(1, s.noise + l);
    ev.push({ type, x, z, loud: l, ...(kees && { kees }) });
  };
  for (const q of me.sounds) {
    if (q === "step") {
      const f = walk.feet.landed === null ? walk : walk.feet.feet[walk.feet.landed];
      say("step", (N.sneak + (N.run - N.sneak) * clamp01((walk.speed - 1.5) / 2.2)) * zinc, f.x, f.z);
    } else say(q, ((LOUD[q] ?? 0) + (q === "land" ? N.drop * me.fell : 0)) * (q === "land" ? zinc : 1));
  }
  if (kees || me.doing !== "ground" || me.leaping) return;
  TILES.forEach((q, i) => {
    if (s.tiles[i] === 2 || Math.hypot(walk.x - q.x, walk.z - RIDGE_Z - q.dz) > 0.42) return;
    if (walk.speed > 2.4) {
      s.tiles[i] = 2;
      me.slip();
      say("slip", N.slip, q.x, RIDGE_Z + q.dz);
    } else if (s.tiles[i] === 0) {
      s.tiles[i] = 1;
      say("tile", N.creak, q.x, RIDGE_Z + q.dz);
    }
  });
  BIRDS.forEach((b, i) => {
    if (s.birds[i]) return;
    const near = Math.hypot(walk.x - b.x, walk.z - RIDGE_Z - b.dz);
    if (near > (walk.speed > 2.4 ? T.birds.run : T.birds.sneak)) return;
    s.birds[i] = true;
    say("birds", N.birds, b.x, RIDGE_Z + b.dz);
  });
}

/** What the guards on the towers and in the street make of it. */
function watch(s: RoofSim, dt: number, ev: RoofEvent[]) {
  const me = bodyOf(s), still = isStill(s);
  if (s.noise > N.heard) {
    // (who goes on making noise leads them along)
    const came = s.lights.filter((l) => hears(l, s.x)).length > 0;
    if (came && s.quiet) ev.push({ type: "heard", x: s.x });
    s.quiet = false;
  } else if (s.noise < N.heard * 0.7) s.quiet = true;
  const was = s.patrol.mode;
  patrolHears(s.patrol, s.x, dzOf(s), s.noise);
  stepPatrol(s.patrol, s.x, dt);
  if (was !== s.patrol.mode && s.patrol.mode !== "walk") ev.push({ type: s.patrol.mode, x: s.patrol.x });
  s.lit = s.raid === null ? torchOn(s.patrol, me, still) : 0;
  for (const l of s.lights) {
    const lit = litBy(l.i, l.x, me);
    stepLight(l, me, lit, dt, s.seen, still);
    s.lit = Math.max(s.lit, lit);
  }
  if (s.hide > 0) {
    s.hide -= dt;
    if (s.hide <= 0) {
      s.seen = s.lit > 0.15 ? 0.3 : 0;
      ev.push({ type: "hide", x: s.x });
    }
    return;
  }
  const pose = still ? T.seen.pose.still : s.me.doing === "hang" ? T.seen.pose.hang : isRunning(s) ? T.seen.pose.run : T.seen.pose.sneak;
  const more = s.lit > 0.08 ? (s.lit * pose) / T.limit : -1 / T.seen.forget;
  // (ducked and still in the light: it stays at "is that somebody?")
  s.seen = still && more > 0 && s.seen + more * dt > T.seen.most ? Math.max(T.seen.most, s.seen - 0.15 * dt) : clamp01(s.seen + more * dt);
  if (s.seen < 1) return;
  s.caught++;
  s.hide = T.seen.grace;
  ev.push({ type: "seen", x: s.x });
}

export function stepRoof(s: RoofSim, input: RoofInput, dt: number): RoofEvent[] {
  const ev: RoofEvent[] = [];
  if (s.status !== "play") return ev;
  s.t += dt;
  s.timeLeft = Math.max(0, s.timeLeft - dt);
  const { me } = s, { walk } = me;
  const plan = steer(walk, input, s.kees ? (s.kees.across ? T.jump.hand : 0) : 1);
  s.stop = me.leaping ? null : plan.stop;
  if (plan.jump && me.doing === "ground" && !me.leaping) me.jump(plan.jump);
  me.step(plan.want, dt);
  if (me.doing === "ground" && !me.leaping) keep(walk, backTo(walk.x));
  // (nobody slides, jumps or lands past the gutter)
  walk.z = Math.min(walk.z, RIDGE_Z + floorOf(walk.x).max);
  s.x = walk.x;
  s.z = walk.z;
  s.noise *= Math.exp(-N.fade * dt);
  listen(s, me, false, ev);
  if (s.kees) {
    const { across } = s.kees;
    stepKees(s.kees, s.x, dzOf(s), s.me.walk.vx, input.ahead === 0 && input.side === 0, dt);
    if (s.kees.across && !across) ev.push({ type: "across", x: s.kees.me.walk.x });
    listen(s, s.kees.me, true, ev);
  }
  watch(s, dt, ev);
  if (s.raid !== null) s.raid += dt;
  else if (s.x > T.raid.from) {
    s.raid = 0;
    const l = s.lights[1];
    if (l) Object.assign(l, { mode: "chase", x: Math.min(l.x, s.x - T.light.after), v: 0 });
    ev.push({ type: "raid", x: s.x });
  }
  const late = s.timeLeft <= 0 || s.caught >= T.maxCaught || (s.raid ?? 0) > T.raid.time;
  // (whoever is in the air comes down first: nobody hangs still over an alley)
  if (me.doing !== "ground" || (!late && s.x < FINISH)) return ev;
  s.status = "done";
  s.outcome = late ? "telaat" : s.caught ? "gezien" : "ongezien";
  ev.push({ type: "done", outcome: s.outcome });
  return ev;
}
/** The alley you are at or the next one, for the hints on the screen. */
export const nextAlley = (x: number) => ALLEYS.find((a) => x < a.to) ?? null;
