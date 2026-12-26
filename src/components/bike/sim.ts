/**
 * Vluchtspoor: pure simulation, no rendering, frame-rate independent.
 * A street near the station during an air raid. The courier cycles toward the shelter; people who
 * hear the bell follow on foot. Rubble blocks the way, and where a bomb is about to fall the
 * street is marked first: stay out, or the people behind you scatter. Nobody is hurt on screen
 * and there is no game over: when the raid ends, the story records who reached the shelter.
 */
import { TUNING } from "@/game/tuning";
import { room, STREET } from "./course";

export { room, STREET };

const T = TUNING.bike;

export type GroupState = "waiting" | "following" | "scared" | "gerrit" | "safe";
export type BikeOutcome = "allen" | "enkelen" | "telaat";
export type BikeEvent =
  | { type: "bell" | "bump" | "whistle" | "impact" | "scatter" | "dilemma" }
  /** Someone heard the bell; `again` when they had scattered from a bomb. */
  | { type: "join"; again: boolean }
  | { type: "done"; outcome: BikeOutcome };

export interface Bomb {
  x: number;
  z: number;
  /** Time of impact. */
  at: number;
}

export interface BikeSim {
  status: "ready" | "play" | "dilemma" | "done";
  t: number;
  x: number;
  z: number;
  v: number;
  timeLeft: number;
  /** `heard`: they came along at least once, so they are in the shelter thanks to your bell. */
  groups: { state: GroupState; x: number; z: number; heard: boolean }[];
  /** After a blast close by the courier stands still until this moment, ears ringing. */
  dazedUntil: number;
  /** When the bicycle last touched a heap of rubble. */
  touchedAt: number;
  choice: "zoeken" | "groep" | null;
  bombs: Bomb[];
  nextBomb: number;
  bombCount: number;
  outcome: BikeOutcome | null;
}

/** How near the danger is, 0..1, for the music: the raid itself, and a bomb about to fall close by. */
export function bikeDanger(s: BikeSim): number {
  if (s.status === "dilemma") return 0.3;
  if (s.status !== "play") return 0;
  const M = TUNING.music;
  let bomb = 0;
  for (const b of s.bombs) {
    const close = Math.max(0, Math.min(1, 1 - (Math.hypot(b.x - s.x, b.z - s.z) - T.bombRadius) / M.bombNear));
    const soon = Math.max(0, Math.min(1, 1 - (b.at - s.t) / T.bombWarn));
    bomb = Math.max(bomb, close * (0.5 + 0.5 * soon));
  }
  const late = s.timeLeft < 20 ? 0.15 : 0;
  return Math.min(1, Math.max(M.raidFloor + late, bomb));
}

export function createBike(): BikeSim {
  return {
    status: "ready", t: 0, x: 0, z: 0, v: 0, timeLeft: T.time,
    groups: STREET.groups.map((g) => ({ state: "waiting" as GroupState, x: g.x, z: g.z, heard: false })),
    dazedUntil: 0, touchedAt: -9,
    choice: null, bombs: [], nextBomb: T.firstBomb, bombCount: 0, outcome: null,
  };
}

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const following = (s: BikeSim) => s.groups.filter((g) => g.state === "following").length;
export const peopleSafe = (s: BikeSim) =>
  s.groups.reduce((sum, g, i) => sum + (g.state === "safe" || g.state === "gerrit" ? STREET.groups[i].n : 0), 0);
export const peopleTotal = STREET.groups.reduce((sum, g) => sum + g.n, 0);
/** People who came along with you, whoever brought them in at the end. */
export const peopleBrought = (s: BikeSim) =>
  s.groups.reduce((sum, g, i) => sum + (g.heard && (g.state === "safe" || g.state === "gerrit") ? STREET.groups[i].n : 0), 0);

/** Up against a heap of rubble. */
export const against = (s: BikeSim) => s.status === "play" && s.t - s.touchedAt < 0.35;

/** Can this group hear the bell now? Whoever has just run for cover knows it, and hears it from further off. */
export function inEarshot(s: BikeSim, i: number): boolean {
  const g = s.groups[i];
  if (g.state !== "waiting" && g.state !== "scared") return false;
  return Math.hypot(g.x - s.x, g.z - s.z) < T.bellRange * (g.state === "scared" ? T.callBack : 1);
}
/** Out of reach for good: you have ridden on, and the street behind you is full of smoke. */
export const peopleMissed = (s: BikeSim) =>
  s.groups.reduce((sum, g, i) => sum + ((g.state === "waiting" || g.state === "scared") && g.z > s.z + T.bellRange * T.callBack ? STREET.groups[i].n : 0), 0);

/** Places beside and just ahead of the bike where people throw themselves down: off the rubble, in the picture. */
const PLACES = [[-2.1, -1.2], [2.1, -1.2], [-2.1, -3.5], [2.1, -3.5], [0, -3.2], [0, -5.4], [-2.1, -5.8], [2.1, -5.8]] as const;
function duckAt(s: BikeSim) {
  return PLACES.map(([dx, dz]) => ({ x: s.x * 0.4 + dx, z: s.z + dz })).filter(
    (p) => Math.hypot(p.x - s.x, p.z - s.z) > 1.6 && STREET.rubble.every((r) => Math.hypot(p.x - r.x, p.z - r.z) > r.r + 0.8),
  );
}

/** The player's answer to the man by the collapsed house. */
export function resolveDilemma(s: BikeSim, choice: "zoeken" | "groep") {
  s.choice = choice;
  s.status = "play";
  // Searching: Gerrit takes over everyone who is with you; you ride ahead alone.
  if (choice === "zoeken") s.groups.forEach((g) => g.state === "following" && (g.state = "gerrit"));
}

export interface BikeInput {
  left: boolean;
  right: boolean;
  bell: boolean;
}

export function stepBike(s: BikeSim, input: BikeInput, dt: number): BikeEvent[] {
  const ev: BikeEvent[] = [];
  if (s.status === "dilemma") {
    // the man has your handlebars: the last bit of speed goes
    s.v -= s.v * (1 - Math.exp(-6 * dt));
    s.z -= s.v * dt;
  }
  if (s.status !== "play") return ev;
  s.t += dt;
  s.timeLeft = Math.max(0, s.timeLeft - dt);
  const finish = (late: boolean) => {
    // Whoever is still walking behind you is brought in by Gerrit.
    s.groups.forEach((g) => g.state === "following" && (g.state = late ? "gerrit" : "safe"));
    s.status = "done";
    s.bombs = []; // nothing falls in the last pictures
    s.outcome = late ? "telaat" : peopleSafe(s) === peopleTotal ? "allen" : "enkelen";
    ev.push({ type: "done", outcome: s.outcome });
  };
  if (s.timeLeft <= 0) return finish(true), ev;

  // Riding: walking pace with people behind you, both brakes to stop. Where people stand along the
  // street you coast a little slower, so there is time to reach for the bell.
  const brake = (input.left && input.right) || s.t < s.dazedUntil;
  const people = s.groups.some((g, i) => (g.state === "scared" ? inEarshot(s, i) : g.state === "waiting" && g.z < s.z + 1 && g.z > s.z - T.coastFrom));
  const target = brake ? 0 : following(s) > 0 ? T.walkSpeed : people ? T.coastSpeed : T.rideSpeed;
  s.v += (target - s.v) * (1 - Math.exp(-3.2 * dt));
  const turn = brake ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
  s.x += turn * T.steer * dt * Math.min(1, s.v / T.walkSpeed + 0.25);
  const out = STREET.halfWidth - 0.6;
  s.x = Math.max(-room(-1, s.z, out, 0.4), Math.min(room(1, s.z, out, 0.4), s.x));
  s.z -= s.v * dt;
  for (const r of STREET.rubble) {
    const dx = s.x - r.x;
    const dz = s.z - r.z;
    const d = Math.hypot(dx, dz);
    if (d < r.r + 0.5 && d > 0.001) {
      s.x += (dx / d) * (r.r + 0.5 - d);
      s.z += (dz / d) * (r.r + 0.5 - d);
      if (s.v > 1.5 && !against(s)) ev.push({ type: "bump" });
      s.touchedAt = s.t;
      // on foot, one leg on either side, you work your way around it
      s.v -= Math.max(0, s.v - T.scrape) * (1 - Math.exp(-T.scrapeRate * dt));
    }
  }

  // The bell: whoever hears it close by falls in behind the bike.
  if (input.bell) {
    ev.push({ type: "bell" });
    s.groups.forEach((g, i) => {
      if (!inEarshot(s, i)) return;
      ev.push({ type: "join", again: g.state === "scared" });
      g.state = "following";
      g.heard = true;
    });
  }
  s.groups.forEach((g, i) => {
    if (g.state !== "following") return;
    const slot = s.groups.slice(0, i).filter((o) => o.state === "following").length;
    g.x += (s.x - g.x) * (1 - Math.exp(-2.5 * dt));
    g.z += (s.z + 2.6 + slot * 2.2 - g.z) * (1 - Math.exp(-2.5 * dt));
  });

  // Bombs: first the whistle and a mark on the street, then the impact.
  if (s.t >= s.nextBomb) {
    const n = s.bombCount++;
    s.bombs.push({ x: (hash(n) - 0.5) * 7.5, z: s.z - 7 - hash(n + 50) * 11, at: s.t + T.bombWarn });
    s.nextBomb = s.t + T.bombEvery * (0.8 + 0.4 * hash(n + 99));
    ev.push({ type: "whistle" });
  }
  s.bombs = s.bombs.filter((b) => {
    if (s.t < b.at) return true;
    ev.push({ type: "impact" });
    // the red circle on the street is the rule: outside it, you are clear
    if (Math.hypot(b.x - s.x, b.z - s.z) < T.bombRadius + 0.2) {
      // Too close: everyone behind you throws themselves down around the bike and has to be called again.
      const places = duckAt(s);
      let n = 0;
      s.groups.forEach((g) => {
        if (g.state !== "following") return;
        Object.assign(g, { state: "scared" }, places[n++] ?? { x: s.x * 0.4, z: s.z - 7 });
      });
      s.v = 0;
      s.dazedUntil = s.t + T.dazed;
      if (n) ev.push({ type: "scatter" });
    }
    return false;
  });

  if (s.choice === null && s.z <= STREET.dilemmaZ) {
    s.status = "dilemma";
    ev.push({ type: "dilemma" });
    return ev;
  }
  // Searching ends at the collapsed house; escorting ends at the shelter door.
  if (s.choice === "zoeken" && s.z <= STREET.ruin.z + 2) {
    s.groups.forEach((g) => (g.state === "waiting" || g.state === "scared") && g.z < STREET.dilemmaZ && (g.state = "gerrit"));
    return finish(false), ev;
  }
  if (s.z <= STREET.shelterZ + 3) return finish(false), ev;
  return ev;
}
