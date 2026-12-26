/**
 * Players of different skill for the four 3D games: they see the world a moment late (`lag`), tap at
 * uneven moments and make mistakes. Used by players.test.ts to keep every game playable for a beginner
 * and still worth it for someone who is good at it. Seeded, so a run always gives the same result.
 */
import * as Canal from "@/components/canal/sim";
import * as Roof from "@/components/rooftop/sim";
import * as Bike from "@/components/bike/sim";
import * as Ride from "@/components/ride/sim";
import { TUNING } from "@/game/tuning";

const DT = 1 / 30;
/** Set through a function, so the type does not narrow to "play" for the rest of the run. */
const begin = (s: { status: string }) => void (s.status = "play");

function random(seed: number) {
  let s = (seed * 7919 + 13) >>> 0;
  const next = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 3; i++) next();
  return { next, gauss: () => Math.sqrt(-2 * Math.log(next() + 1e-9)) * Math.cos(6.283 * next()) };
}

/** What the player saw `lag` seconds ago. */
function memory<T extends { t: number }>(lag: number) {
  const past: T[] = [];
  return (now: T) => {
    past.push(now);
    while (past.length > 1 && past[1].t <= now.t - lag) past.shift();
    return past[0];
  };
}

export interface CanalPlayer { lag: number; pace: number; jitter: number; /** Stops rowing above this noise. */ noise: number; /** Watches the light from this far (m); 0: never looks. */ near: number; learns?: boolean }
export const CANAL: Record<string, CanalPlayer> = {
  tikker: { lag: 0.45, pace: 0.38, jitter: 0.08, noise: 2, near: 0, learns: true },
  beginner: { lag: 0.45, pace: 0.5, jitter: 0.1, noise: 0.72, near: 6, learns: true },
  gemiddeld: { lag: 0.33, pace: 0.55, jitter: 0.07, noise: 0.62, near: 8 },
  goed: { lag: 0.24, pace: 0.55, jitter: 0.04, noise: 0.54, near: 10 },
};

export function playCanal(p: CanalPlayer, seed: number, crew: 2 | 3 = 2, watch?: (s: Canal.Sim, e: Canal.SimEvent[]) => void) {
  const { next, gauss } = random(seed);
  const s = Canal.createSim(crew);
  begin(s);
  let k = { ...p }, nextTap = 0.6, last: Canal.Side = "R", alerts = 0;
  const see = memory<{ t: number; x: number; z: number; v: number; h: number; noise: number; light: number; closing: number; hidden: boolean; bell: boolean; alert: boolean; clear: boolean }>(p.lag);
  const caughtAt: number[] = [];
  let before = 99, left = -9;
  const running = () => s.status !== "done" && s.t < 900;
  while (running()) {
    const inA = s.z < Canal.COURSE.beam.alertFrom + 4 && s.z > Canal.COURSE.beam.alertTo;
    const inB = s.z < Canal.COURSE.band.alertFrom + 4 && s.z > Canal.COURSE.band.alertTo - 6;
    const light = Math.min(inA ? Math.hypot(s.beam.x - s.x, s.beam.z - s.z) - 3 : 99, inB ? Math.abs(s.bandZ - s.z) - 2.6 : 99);
    const now = see({ t: s.t, x: s.x, z: s.z, v: s.v, h: s.heading, noise: s.noise, light, closing: (before - light) / DT, hidden: s.hidden, bell: s.bell.active, alert: s.t < s.alertUntil, clear: s.hidden && Canal.coastIsClear(s) });
    before = light;
    const strokes: Canal.Side[] = [];
    let holdBoth = false;
    if (s.status === "play") {
      // in the reeds: wait for Marie's "nu", then go for it; out of them, only the light itself stops you
      if (now.hidden && now.clear) left = s.t;
      const danger = k.near > 0 && (now.alert || (now.light < k.near && now.closing > -0.5) || (now.hidden && s.t - left > 1.2 && now.z < -26));
      const reed = k.near > 0 ? Canal.COURSE.reeds.filter((q) => q.z < now.z + 1.2 && q.z > now.z - 13).sort((a, b) => b.z - a.z)[0] : undefined;
      if (danger && now.hidden) holdBoth = now.v > 0.25;
      else {
        const hurry = now.alert || (now.light < 0 && !now.hidden);
        const quiet = now.noise - (now.bell ? 0.5 : 0) < k.noise - 0.12;
        if (s.t >= nextTap && (quiet || hurry)) {
          const dz = reed ? Math.max(2, now.z - reed.z) : 8;
          let want = Math.max(-0.5, Math.min(0.5, Math.atan2((reed ? Math.sign(reed.x) * 2.2 : 0) - now.x, dz)));
          if (Math.abs(now.x) > 3.6) want = -Math.sign(now.x) * 0.4;
          const err = want - now.h + gauss() * 0.08;
          const side: Canal.Side = err > 0.12 ? "R" : err < -0.12 ? "L" : last === "L" ? "R" : "L";
          strokes.push(side);
          last = side;
          nextTap = s.t + Math.max(0.2, k.pace + gauss() * k.jitter + (next() < 0.05 ? 0.3 : 0));
        }
      }
    }
    const events = Canal.step(s, { strokes, holdBoth }, DT);
    watch?.(s, events);
    for (const e of events) {
      if (e.type === "alert") alerts++;
      if (e.type !== "caught") continue;
      caughtAt.push(s.z);
      if (k.learns) k = { ...k, noise: Math.min(k.noise, 0.68), near: Math.max(k.near, 7) };
    }
  }
  return { outcome: s.outcome, time: s.t, caught: s.caught, alerts, caughtAt };
}

export interface RoofPlayer { lag: number; /** Looks this far beyond the next chimney (m); 0: just runs. */ look: number; /** Aims to jump this far before the edge (m), give or take `spread`. */ jump: number; spread: number; think: number }
export const ROOF: Record<string, RoofPlayer> = {
  tikker: { lag: 0.35, look: 0, jump: 0.9, spread: 0.9, think: 0.3 },
  beginner: { lag: 0.45, look: 4, jump: 1.4, spread: 0.8, think: 1.2 },
  gemiddeld: { lag: 0.33, look: 7, jump: 1.0, spread: 0.5, think: 0.7 },
  goed: { lag: 0.24, look: 9, jump: 0.7, spread: 0.3, think: 0.35 },
};

/** With Kees along, players go by his whisper instead of their own judgement. */
export function playRoof(p: RoofPlayer, seed: number, kees = false) {
  const { next, gauss } = random(seed);
  const s = Roof.createRoof(kees, 0);
  begin(s);
  let aim = p.jump + gauss() * p.spread, wait = p.think, look = p.look, hesitate = 0, scrambles = 0, balks = 0;
  const see = memory<{ t: number; safe: boolean }>(p.lag);
  const caughtAt: number[] = [];
  const running = () => s.status !== "done" && s.t < 400;
  while (running()) {
    let tap = false, hold = false;
    const heard = see({ t: s.t, safe: Roof.whispers(s) });
    if (s.status === "play" && !s.moving) {
      const span = Roof.ROOF.covers[s.cover + 1] - s.x;
      const seen = s.t - p.lag;
      const clear = look === 0 || (kees ? heard.safe : Roof.ROOF.beams.every((b, i) => {
        const d = Roof.beamX(i, seen) - s.x;
        const later = d + ((Roof.beamX(i, seen) - Roof.beamX(i, seen - 0.2)) / 0.2) * (span / Roof.speedOf(s)) * 0.8;
        const near = (q: number) => q > -b.r - 0.5 && q < span + look * 0.3;
        return !near(d) && !near(later);
      }));
      wait -= DT;
      if (clear && wait <= 0) {
        tap = true;
        aim = p.jump + gauss() * p.spread;
        wait = p.think * (0.6 + next() * 0.8);
      }
    } else if (s.status === "play") {
      const al = Roof.alleyAfter(s.cover);
      if (al && s.leap === "open" && al.takeoff - s.x <= aim) tap = true;
      if (s.leap === "balk" && (hesitate += DT) > p.lag + 0.1) (tap = true), (hesitate = 0);
      if (s.lit && look > 0 && s.exposure > 0.05 && s.leap !== "air") hold = true;
    }
    for (const e of Roof.stepRoof(s, { tap, hold }, DT)) {
      if (e.type === "scramble") scrambles++;
      if (e.type === "balk") balks++;
      if (e.type === "caught") (caughtAt.push(s.cover), (look = Math.max(look, 5)));
    }
  }
  return { outcome: s.outcome, time: s.t, left: s.timeLeft, caught: s.caught, scrambles, balks, caughtAt };
}

export interface BikePlayer { lag: number; /** Chance of ringing for people in time, and of braking for a bomb. */ bell: number; dodge: number; /** Sloppy steering (m). */ wobble: number }
export const BIKE: Record<string, BikePlayer> = {
  racer: { lag: 0.4, bell: 0, dodge: 0, wobble: 0.6 },
  beginner: { lag: 0.7, bell: 0.7, dodge: 0.55, wobble: 0.6 },
  gemiddeld: { lag: 0.5, bell: 0.92, dodge: 0.85, wobble: 0.35 },
  goed: { lag: 0.3, bell: 1, dodge: 1, wobble: 0.15 },
};

export function playBike(p: BikePlayer, seed: number, choice: "zoeken" | "groep", watch?: (s: Bike.BikeSim) => void) {
  const { next } = random(seed);
  const s = Bike.createBike();
  begin(s);
  let bumps = 0, scatters = 0, lastBell = -9;
  /** Per event (a group in earshot, a bomb): does this player react to it, and since when does it show? */
  const minds = new Map<string, { since: number; does: boolean }>();
  const reacts = (key: string, chance: number) => {
    if (!minds.has(key)) minds.set(key, { since: s.t, does: next() < chance });
    const m = minds.get(key)!;
    return m.does && s.t - m.since > p.lag;
  };
  const running = () => s.status !== "done" && s.t < 300;
  while (running()) {
    if (s.status === "dilemma") Bike.resolveDilemma(s, choice);
    const near = s.groups.findIndex((g, i) => g.state === "waiting" && g.z < s.z + 5 && g.z > s.z - 12 && reacts(`g${i}`, p.bell));
    const calls = s.groups.some((g, i) => Bike.inEarshot(s, i) && reacts(`${g.state}${i}${g.state === "scared" ? scatters : ""}`, p.bell));
    let want = near >= 0 ? s.groups[near].x * 0.5 : 0;
    for (const q of Bike.STREET.rubble) {
      if (q.z < s.z && q.z > s.z - 9 + p.lag * 4 && Math.abs(want - q.x) < q.r + 1.1) want = q.x + (q.x > 0 ? -1 : 1) * (q.r + 1.2 + p.wobble);
    }
    const danger = s.bombs.some((b) => Math.hypot(b.x - s.x, b.z - (s.z - 2.5)) < TUNING.bike.bombRadius + 1.8 && reacts(`b${b.at.toFixed(2)}`, p.dodge));
    const bell = calls && s.t - lastBell > 0.7;
    if (bell) lastBell = s.t;
    for (const e of Bike.stepBike(s, { left: danger || want < s.x - 0.35, right: danger || want > s.x + 0.35, bell }, DT)) {
      if (e.type === "bump") bumps++;
      if (e.type === "scatter") scatters++;
    }
    watch?.(s);
  }
  return { outcome: s.outcome, time: s.t, left: s.timeLeft, safe: Bike.peopleSafe(s), brought: Bike.peopleBrought(s), bumps, scatters };
}

export interface RidePlayer { lag: number; /** 0: never reins in. */ care: number; /** Chance of steering round a pothole. */ holes: number; /** Lets the horse go this much too fast (m/s). */ slack: number }
export const RIDE: Record<string, RidePlayer> = {
  racer: { lag: 0.4, care: 0, holes: 0.3, slack: 0 },
  beginner: { lag: 0.6, care: 1, holes: 0.5, slack: 0.9 },
  gemiddeld: { lag: 0.4, care: 1, holes: 0.8, slack: 0.4 },
  goed: { lag: 0.28, care: 1, holes: 1, slack: 0.1 },
};

export function playRide(p: RidePlayer, seed: number) {
  const { next, gauss } = random(seed);
  const s = Ride.createRide();
  begin(s);
  const minds = Ride.ROAD.holes.map(() => next() < p.holes);
  const see = memory<{ t: number; v: number; z: number; x: number; tilt: number }>(p.lag);
  let knocks = 0, crashes = 0, steer = 0, at = 0;
  const fellAt: number[] = [];
  const running = () => s.status !== "done" && s.t < 600;
  while (running()) {
    if (s.status === "ask" && s.v === 0) Ride.resolveAsk(s, false);
    if (s.status === "control") Ride.resolveControl(s);
    const now = see({ t: s.t, v: s.v, z: s.z, x: s.x, tilt: s.tilt });
    let want = 0;
    Ride.ROAD.holes.forEach((h, i) => {
      if (!minds[i] || h.z >= now.z || h.z < now.z - 8) return;
      const [left, right] = [h.x + h.r + 1.2, h.x - h.r - 1.2];
      want = Math.max(-2.05, Math.min(2.05, Math.abs(left) < Math.abs(right) ? left : right));
    });
    if (s.t > at) (steer = Math.max(-1, Math.min(1, (want - now.x) * 1.4 + gauss() * 0.15))), (at = s.t + 0.12);
    const safe = Math.min(Ride.safeSpeed(Ride.surfaceAt(now.z)), Ride.safeSpeed(Ride.surfaceAt(now.z - 3)));
    const post = s.checked ? 99 : now.z - Ride.ROAD.stopFrom;
    const hold = p.care > 0 && (now.v > safe + p.slack || post < 0.5 || Math.abs(now.tilt) > 0.65);
    for (const e of Ride.stepRide(s, { steer, hold }, DT)) {
      if (e.type === "knock") knocks++;
      if (e.type === "barrier") crashes++;
      if (e.type === "fall") fellAt.push(s.z);
    }
  }
  return { outcome: s.outcome, time: s.t, fallen: s.fallen.length, knocks, crashes, fellAt };
}
