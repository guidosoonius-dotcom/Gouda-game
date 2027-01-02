/**
 * Players of different skill for the four 3D games: they see the world a moment late (`lag`), tap at
 * uneven moments and make mistakes. Used by players.test.ts to keep every game playable for a beginner
 * and still worth it for someone who is good at it. Seeded, so a run always gives the same result.
 */
import * as Canal from "@/components/canal/sim";
import { ALLEYS, BIRDS, CHIMNEYS, LADDER, SHEETS, TILES, TOWER, TOWERS, WIDE } from "@/components/rooftop/course";
import { BLOCKS, RIDGE_Z, floorOf, height } from "@/components/rooftop/layout";
import { SHEET_Z, shadeAt } from "@/components/rooftop/light";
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

/** Along the ridge, where it is dark nearest to it, or down in the gutter. */
export type RoofRoute = "nok" | "kant" | "goot";
export interface RoofPlayer {
  lag: number;
  /** Seconds of warning they want before a light is there; 0: never looks. */
  look: number;
  /** Runs until it is this loud; and how much of the time they dare to run at all. */
  hush: number;
  bold: number;
  /** Chance of seeing a loose tile or a row of pigeons in time. */
  eye: number;
  /** Runs and waits by turns, whatever happens (s). */
  beat?: [number, number];
}
export const ROOF: Record<string, RoofPlayer> = {
  tikker: { lag: 0.35, look: 0, hush: 9, bold: 1, eye: 0 },
  wachter: { lag: 0.35, look: 0, hush: 9, bold: 1, eye: 0, beat: [1.1, 2.2] },
  beginner: { lag: 0.5, look: 0.9, hush: 0.5, bold: 0.4, eye: 0.4 },
  gemiddeld: { lag: 0.35, look: 1.2, hush: 0.4, bold: 0.65, eye: 0.75 },
  goed: { lag: 0.24, look: 1.5, hush: 0.36, bold: 0.9, eye: 0.95 },
  // quiet, but never looks up; and quick, with nerves of steel
  dromer: { lag: 0.4, look: 0, hush: 0.3, bold: 0.4, eye: 0.8 },
  durfal: { lag: 0.2, look: 0.9, hush: 0.44, bold: 1, eye: 0.97 },
};

/** (Worked out once per half metre.) */
const shades = new Map<number, number | null>();
const dark = (x: number, tall: number) => {
  const key = Math.round(x * 2) * 10 + (tall > 1 ? 1 : 0);
  if (!shades.has(key)) shades.set(key, shadeAt(Math.round(x * 2) / 2, tall));
  return shades.get(key)!;
};
/** Where the shadow of a chimney or of the washing falls on the flat roofs, a step in front of the ridge. */
const COVERS = [...SHEETS.map((q) => [q.x, SHEET_Z]), ...CHIMNEYS.filter((x) => floorOf(x).flat).map((x) => [x, -2])]
  .map(([x, z]) => x + ((x - TOWERS[0].x) / (z - TOWER.z)) * (RIDGE_Z + 0.2 - z))
  .sort((a, b) => a - b);
/** How far below the ridge this route goes at `x`, and where the next alley can be crossed from there. */
function roofLane(route: RoofRoute, x: number, late: boolean) {
  const { flat, max } = floorOf(x);
  const shade = dark(x, 1.12);
  let dz = route === "nok" || flat || late ? 0.1 : route === "goot" ? max : Math.min(max, (shade ?? max) + 0.25);
  const i = ALLEYS.findIndex((q) => x < q.to), a = ALLEYS[i];
  if (a && a.from - x < 6) {
    if (i === WIDE) return route === "nok" ? 0.1 : LADDER.dz;
    const fits = (q: number) => height(a.to + 0.3, RIDGE_Z + q) - height(a.from - 0.3, RIDGE_Z + q) < TUNING.rooftop.jump.up - 0.1;
    while (dz > 0 && !fits(dz)) dz = Math.max(0, dz - 0.1);
  }
  return dz;
}

export function playRoof(p: RoofPlayer, seed: number, o: { kees?: boolean; route?: RoofRoute; start?: 0 | 1; watch?: (s: Roof.RoofSim, e: Roof.RoofEvent[]) => void } = {}) {
  const { next } = random(seed);
  const route = o.route ?? "kant";
  const s = Roof.createRoof(!!o.kees, o.start ?? 0);
  begin(s);
  // no two people set off at the same moment, or dare the same; so neither does one kind of player
  s.lights[0].x += next() * 12;
  const first = next() * 4, nerve = () => p.look && p.look * (0.8 + 0.4 * next());
  let look = nerve();
  const see = memory<{ t: number; lights: { x: number; v: number; mode: string }[]; boots: string; seen: number; lit: number; noise: number }>(p.lag);
  const count: Record<string, number> = {};
  const seenAt: number[] = [];
  const spots = new Map<string, boolean>();
  const spot = (key: string) => (spots.has(key) || spots.set(key, next() < p.eye), spots.get(key)!);
  let dare = next() < p.bold, mood = 1, loud = false, hiding = false;
  while (s.status !== "done" && s.t < 400) {
    const now = see({ t: s.t, lights: s.lights.map((l) => ({ x: l.x, v: l.v, mode: l.mode })), boots: s.patrol.mode, seen: s.seen, lit: s.lit, noise: s.noise });
    const dz = s.z - RIDGE_Z, raid = s.raid !== null;
    if ((mood -= DT) < 0) ((dare = next() < p.bold), (mood = 0.8 + next() * 1.4), (look = nerve()));
    const lane = roofLane(route, s.x + 0.4, raid);
    let ahead = 1, side = 0;
    const alley = ALLEYS.find((q) => s.x < q.to);
    const near = alley ? alley.from - s.x : 99;
    loud = now.noise > (loud ? 0.2 : p.hush);
    let run = raid || (dare && !loud);
    if (p.beat) ((run = true), s.t % (p.beat[0] + p.beat[1]) > p.beat[0] && near > 2.5 && !raid && (ahead = 0));
    let to = lane;
    TILES.forEach((q, i) => {
      if (!raid && s.tiles[i] < 2 && q.x > s.x - 0.3 && q.x < s.x + 2.4 && Math.abs(q.dz - dz) < 0.7 && spot(`t${i}`)) run = false;
    });
    BIRDS.forEach((q, i) => {
      if (raid || s.birds[i] || q.x < s.x - 1 || q.x > s.x + 4.5 || Math.abs(q.dz - dz) > 2.6 || !spot(`b${i}`)) return;
      run = false;
      if (Math.abs(q.dz - lane) < 1.1) to = q.dz + 1.15;
    });
    if (look > 0) {
      const shade = dark(s.x, 0.95);
      const open = shade === null || dz < shade - 0.1;
      const { flat } = floorOf(s.x);
      const comes = (within: number) => now.lights.some((l) => {
        const off = s.x - l.x, gap = Math.abs(off) - TUNING.rooftop.light.r;
        if (gap <= 0.3) return true;
        return l.v * off > 0 ? gap / Math.abs(l.v) < within : gap < 1.2;
      });
      const coming = comes(look + (hiding ? 0.3 : 0));
      // on the flat roofs: from one shadow to the next; on the ladder and at an alley there is none at all
      const here = flat && dz < 0.6 && COVERS.some((c) => s.x - c > -0.3 - s.me.walk.speed * 0.25 && s.x - c < 0.7), next = COVERS.find((c) => c > s.x + 0.5) ?? 99;
      if (here && near > 0.3 && comes(look + (next > alley!.from ? 2.4 : (next - s.x) / 5)) && !raid) ahead = 0;
      if (flat && !here && next - s.x < 7) run = true;
      const ladder = alley === ALLEYS[WIDE] && lane === LADDER.dz;
      if (!raid && look > 0 && near > (ladder ? 0.2 : 2.6) && near < (ladder ? 1.3 : alley === ALLEYS[WIDE] ? 6 : 4) && comes(look + (ladder ? 2 : alley === ALLEYS[WIDE] ? 3.6 : floorOf(s.x + 6).flat ? 1.6 : 0.6))) ahead = 0;
      const danger = open && !here && !raid && (coming || now.seen > 0.3 || s.hide > 0);
      hiding = danger && near > -0.1;
      if (danger && near > 1.6) {
        // off to the dark if it is near, or else a lump on the tiles; and out of it when that does not help
        const far = shade === null ? 9 : shade + 0.15 - dz;
        if (flat && next - s.x < 4) run = true;
        else if (far < 2.6) {
          // (a dormer may stand there: then as far down as you get)
          const wall = BLOCKS.find((b) => b.d0 > dz && b.x0 < s.x + 0.4 && b.x1 > s.x - 0.4);
          to = Math.min(shade! + 0.2, wall ? wall.d0 - 0.32 : 9);
          if (to - dz < 0.12) ahead = 0;
          else ((ahead = 0.1), (run = true));
        } else ahead = 0;
      }
      if (dz > 3.2 && now.boots !== "walk" && Math.abs(s.patrol.x - s.x) < 9 && !raid) ahead = 0;
    }
    if (near < 3.4 && near > -0.2 && !(ALLEYS[WIDE] === alley && lane === LADDER.dz)) run = true;
    const off = to - dz;
    if (ahead > 0 && Math.abs(off) > 0.12) side = Math.max(-1, Math.min(1, off * 1.6));
    // (what stands in the way you go round without thinking about it)
    if (BLOCKS.some((b) => b.x1 > s.x - 0.3 && b.x0 < s.x + 0.8 && b.d1 > Math.min(dz, to) - 0.3 && b.d0 < Math.max(dz, to) + 0.3 && b.d0 > 0) && ahead === 1 && !s.stop) side = 0;
    if (s.t < first) ahead = side = 0;
    const size = Math.hypot(ahead, side) || 1, pull = ahead === 0 ? 0 : run ? 1 : 0.45;
    const events = Roof.stepRoof(s, { ahead: (ahead / size) * pull, side: (side / size) * pull }, DT);
    for (const e of events) {
      count[e.type] = (count[e.type] ?? 0) + 1;
      if (e.type === "seen") seenAt.push(Math.round(s.x));
    }
    o.watch?.(s, events);
  }
  return { outcome: s.outcome!, time: s.t, left: s.timeLeft, caught: s.caught, seenAt, x: s.x, count };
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
