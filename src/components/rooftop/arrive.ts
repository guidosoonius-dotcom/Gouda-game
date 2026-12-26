import { TUNING } from "@/game/tuning";
import { RIDGE_Z, roofAt } from "./layout";
import { ROOF, alleyAfter, beamX, speedOf, type RoofSim } from "./sim";

/**
 * How the evening on the roofs ends, to look at: nothing can go wrong any more, and nothing here counts. Unseen: you
 * tap on the skylight of the print shop, the press falls silent, the curtain goes aside, and the lamp out. Seen: you
 * let yourself down through it, and the searchlight finds an empty roof. Too late: with your fist on the back door.
 */
export interface RoofEnd {
  kind: "raam" | "klep" | "steeg";
  /** Seconds since the run was over. */
  t: number;
  /** The second shot has begun: the alley. */
  cut: boolean;
  /** The moment the text is due; 0: not yet. */
  text: number;
  /** The courier, and Kees if he came along (`two`). */
  who: Climber[];
  two: boolean;
  /** The casement, 0 shut to 1 thrown open; the curtain under it, 1 pulled aside; the lamp in the shop, 1 on. */
  casement: number;
  curtain: number;
  lamp: number;
  /** Where the second searchlight looks (m along the roofs). */
  beam: number;
}

export interface Climber {
  x: number;
  y: number;
  z: number;
  yaw: number;
  /** Metres walked, and how much of a walk it still is (0 to 1): for the legs. */
  walked: number;
  going: number;
  /** Down on one knee beside the glass, 0 to 1; hanging in the opening, 0 to 1. */
  knee: number;
  hang: number;
  on: boolean;
}

export type EndEvent = "press" | "tap" | "curtain" | "lamp" | "lift" | "climb" | "shut" | "bang" | "stir";

const E = TUNING.rooftop.end;
const last = ROOF.covers[ROOF.covers.length - 1];
/** The skylight in the near slope of the last roof: its middle, `down` metres in front of the ridge; its size across and up the slope. */
export const SKYLIGHT = { x: last - 1.4, down: 1.95, w: 1.36, l: 1.66, high: 0.25 };
/** How far the casement goes up (radians): past upright, so that nobody hits their head on the way in. */
export const OPEN = 1.95;
/** The alley behind the print shop and the back door in it (its right wall). */
const steeg = alleyAfter(ROOF.alleys[ROOF.alleys.length - 1].after)!;
export const ALLEY = { x: (steeg.from + steeg.to) / 2, w: steeg.to - steeg.from, door: { x: steeg.to, z: -0.9 } };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const k = clamp01(v);
  return k * k * (3 - 2 * k);
};
const toward = (v: number, goal: number, step: number) => v + Math.max(-step, Math.min(step, goal - v));

/** From the ridge down to the glass: you to its right, Kees to its left. */
const DOWN = [
  { via: [last + 0.75, RIDGE_Z + 0.35], to: [SKYLIGHT.x + 1.0, RIDGE_Z + SKYLIGHT.down + 0.02], yaw: -Math.PI / 2 },
  { via: [SKYLIGHT.x - 0.75, RIDGE_Z + 0.3], to: [SKYLIGHT.x - 0.98, RIDGE_Z + SKYLIGHT.down + 0.1], yaw: Math.PI / 2 },
] as const;
/** In the alley: you at the door, Kees behind you with an eye on the street. */
const WAIT = [{ x: ALLEY.door.x - 0.62, z: ALLEY.door.z, yaw: Math.PI / 2 }, { x: ALLEY.x - 0.28, z: ALLEY.door.z - 1.25, yaw: Math.PI - 0.35 }];
/** Who climbs in when: Kees goes first. */
const turnOf = (i: number, two: boolean) => E.lift + 0.32 + (two && i === 0 ? E.climb * 0.72 : 0);
const shutAt = (two: boolean) => turnOf(0, two) + E.climb + 0.1;

function begin(s: RoofSim): RoofEnd {
  const who = [0, 1].map((i): Climber => ({ x: s.x - i * TUNING.rooftop.keesGap, y: 0, z: RIDGE_Z, yaw: Math.PI / 2, walked: 0, going: 1, knee: 0, hang: 0, on: i === 0 || s.kees }));
  const kind = s.outcome === "telaat" ? "steeg" : s.outcome === "gezien" ? "klep" : "raam";
  return { kind, t: 0, cut: false, text: 0, who, two: s.kees, casement: 0, curtain: 0, lamp: 1, beam: beamX(1, s.t) };
}

/** Down the tiles, in one bend from where the run ended. */
function goDown(e: RoofEnd, i: number, from: number, dt: number) {
  const w = e.who[i];
  const { via, to, yaw } = DOWN[i];
  const u = 1 - (1 - clamp01(e.t / (E.walk + i * 0.12))) ** 1.7;
  const at = (a: number, b: number, c: number) => (1 - u) ** 2 * a + 2 * (1 - u) * u * b + u * u * c;
  const [x, z] = [at(from, via[0], to[0]), at(RIDGE_Z, via[1], to[1])];
  const step = Math.hypot(x - w.x, z - w.z);
  w.walked += step;
  w.going = clamp01(step / dt / 1.2);
  // facing the way they go, and at the end the glass
  const way = w.going > 0.25 ? Math.atan2(x - w.x, z - w.z) : yaw;
  const want = u > 0.86 ? yaw : way;
  w.yaw += Math.atan2(Math.sin(want - w.yaw), Math.cos(want - w.yaw)) * (1 - Math.exp(-(u > 0.86 ? 9 : 14) * dt));
  Object.assign(w, { x, z, y: roofAt(x, z - RIDGE_Z) });
}

/** Over the edge and down through the opening. */
function climbIn(e: RoofEnd, i: number) {
  const w = e.who[i];
  const k = (e.t - turnOf(i, e.two)) / E.climb;
  if (k <= 0 || !w.on) return;
  const over = smooth(k / 0.42);
  const { to } = DOWN[i];
  w.x = to[0] + (SKYLIGHT.x + (i ? -0.12 : 0.12) - to[0]) * over;
  w.z = to[1];
  const top = roofAt(w.x, w.z - RIDGE_Z);
  // a little hop over the edge, legs first, and then they are gone
  w.y = top + 0.3 * Math.sin(Math.PI * Math.min(1, over)) - 0.35 * over - 2 * clamp01((k - 0.4) / 0.6) ** 1.7;
  w.hang = smooth(k / 0.3);
  w.knee = 1 - w.hang;
  if (k >= 1) w.on = false;
}

/** What is heard between two moments of the end. */
function sounds(e: RoofEnd, before: number): EndEvent[] {
  const { two } = e;
  const at = (moment: number) => before < moment && e.t >= moment;
  const out: EndEvent[] = [];
  if (e.kind === "raam") {
    if (E.taps.some(at)) out.push("tap");
    if (e.t < E.hush && Math.floor(e.t / E.beat) > Math.floor(before / E.beat)) out.push("press");
    for (const name of ["curtain", "lamp"] as const) if (at(E[name])) out.push(name);
  } else if (e.kind === "klep") {
    if (at(E.lift)) out.push("lift");
    if ((two ? [0, 1] : [0]).some((i) => at(turnOf(i, two) + E.climb * 0.45))) out.push("climb");
    if (at(shutAt(two) + E.shut)) out.push("shut");
  } else {
    if (E.bangs.some((b) => at(E.cut + b))) out.push("bang");
    if (at(E.cut + E.stir)) out.push("stir");
  }
  return out;
}

/** One step after the end of the run; returns what is heard. */
export function stepEnd(s: RoofSim, dt: number): EndEvent[] {
  if (s.status !== "done" || dt <= 0) return [];
  const e = (s.end ??= begin(s));
  const before = e.t;
  e.t += dt;
  s.t += dt;
  if (e.kind === "steeg") {
    if (e.t < E.cut) {
      // whoever was running runs on, as far as the next chimney or the next gap
      const stop = Math.min(ROOF.covers[s.cover + 1] ?? last, s.crossed ? Infinity : (alleyAfter(s.cover)?.takeoff ?? Infinity));
      if (s.moving && s.leap !== "balk" && s.hang <= 0) s.x = s.leap === "air" ? s.x + speedOf(s) * dt : Math.max(s.x, Math.min(stop, s.x + speedOf(s) * dt));
      s.moving = s.moving && s.x < stop;
      return [];
    }
    e.cut = true;
    WAIT.forEach((w, i) => Object.assign(e.who[i], w, { y: 0, going: 0 }));
    if (e.t > E.cut + E.heard) e.text ||= e.t;
    return sounds(e, before);
  }
  const seen = e.kind === "klep";
  e.who.forEach((w, i) => {
    if (!w.on) return;
    goDown(e, i, last - i * TUNING.rooftop.keesGap, dt);
    w.knee = smooth((e.t - E.walk + 0.15 - i * 0.12) / 0.5);
    if (seen) climbIn(e, i);
  });
  const shut = shutAt(e.two);
  if (seen) {
    e.lamp = 0;
    // thrown open, and when the last one is in it falls
    e.casement = e.t < shut ? smooth((e.t - E.lift) / 0.42) : 1 - clamp01((e.t - shut) / E.shut) ** 2;
    if (e.t > shut + E.swept) e.text ||= e.t;
  } else {
    e.curtain = smooth((e.t - E.curtain) / 0.6);
    e.lamp = 1 - smooth((e.t - E.lamp) / 0.16);
    if (e.t > E.text) e.text ||= e.t;
  }
  // unseen: it looks elsewhere. Seen: it comes, a moment too late
  const goal = !seen ? 80 + 7 * Math.sin(e.t * 0.5) : e.t < shut - 0.35 ? SKYLIGHT.x - 7 : last + 5 + 4 * Math.sin((e.t - shut) * 0.45);
  e.beam = toward(e.beam, goal, (seen && e.t > shut - 0.35 ? 0.75 : 1) * E.beam * dt);
  return sounds(e, before);
}

/** Straight to the last picture, for whoever wants less motion. */
export function settle(s: RoofSim) {
  for (let i = 0; i < 400 && !s.end?.text; i++) stepEnd(s, 0.05);
  if (s.end) s.end.text = 1e-3;
}
/** Whoever taps does not have to wait: the text comes now. */
export const readNow = (s: RoofSim) => void (s.end && (s.end.text ||= Math.max(s.end.t, 1e-3)));

/** Where searchlight `i` looks: along its beat, and after the run where the last picture wants it. */
export const lightX = (i: number, s: RoofSim) => (s.end && i === 1 ? s.end.beam : beamX(i, s.t));
/** How far a hand is from the glass or a fist from the door, 1 far to 0 touching: a quick knock at each of the moments. */
export function knock(e: RoofEnd) {
  const [moments, t] = e.kind === "steeg" ? [E.bangs, e.t - E.cut] : [E.taps, e.t];
  return Math.min(1, ...moments.map((m) => (t < m ? (m - t) / 0.13 : (t - m) / 0.17)));
}
/** Looking up and about, 0 to 1: at the window once the lamp is out, at the door whenever the fist rests. */
export function glance(e: RoofEnd) {
  if (e.kind === "raam") return smooth((e.t - E.lamp - 0.3) / 0.6);
  const t = e.t - E.cut;
  return Math.min(1, smooth((t - 1.42) / 0.2) * smooth((1.86 - t) / 0.2) + smooth((t - 2.75) / 0.35));
}
/** The press still runs: its rhythm, 0 to 1, in the light along the curtain. */
export const pressing = (e: RoofEnd | null) => (e?.kind === "raam" && e.t < E.hush ? 0.5 - 0.5 * Math.cos((e.t / E.beat) * 2 * Math.PI) : 1);
/** Somebody moves behind the door: the light under it, 0 to 1. */
export const underDoor = (e: RoofEnd | null) => (e?.kind === "steeg" ? 0.35 + 0.65 * smooth((e.t - E.cut - E.stir) / 0.2) : 0);
/** How dark the picture is around the cut, 0 to 1. */
export const darkness = (s: RoofSim) => (s.end?.kind === "steeg" ? smooth(1.3 - Math.abs(s.end.t - E.cut) / 0.34) : 0);
/** How far the picture has made room for the text, 0 to 1. */
export const textView = (e: RoofEnd) => (e.text > 0 ? smooth((e.t - e.text) / 1.2) : 0);

type Point = [number, number, number];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Where the camera stands and what it looks at, and how far it has come there from the view of the run (0 to 1). */
export function endView(e: RoofEnd): { from: Point; to: Point; k: number } {
  if (e.kind === "steeg") {
    const k = smooth((e.t - E.cut) / 6);
    return { from: [mix(ALLEY.x - 0.36, ALLEY.x - 0.3, k), 1.62, mix(3.0, 2.3, k)], to: [ALLEY.x + 0.2, 1.42, -1.4], k: e.cut ? 1 : 0 };
  }
  // low over the tiles first, then up over the glass until you look down into the shop
  const seen = e.kind === "klep";
  const over = smooth((e.t - 1.1) / 2.3);
  const back = seen ? smooth((e.t - E.lift - 1.2) / 2.2) : 0;
  const high = seen ? mix(mix(0.56, 0.66, over), 0.5, back) : mix(0.55, 0.83, over);
  const far = seen ? mix(mix(6.4, e.two ? 6 : 5.2, over), 7.2, back) : mix(6.4, e.two ? 5.5 : 4.15, over);
  const side = seen ? -0.34 : mix(-0.42, -0.2, over);
  const y = roofAt(SKYLIGHT.x, SKYLIGHT.down);
  const to: Point = [SKYLIGHT.x + mix(0.45, e.two ? 0.02 : 0.2, over), y + mix(0.55, 0.42, over), RIDGE_Z + SKYLIGHT.down - mix(0.35, 0.12, over)];
  return { from: [to[0] + far * Math.cos(high) * Math.sin(side), to[1] + far * Math.sin(high), to[2] + far * Math.cos(high) * Math.cos(side)], to, k: smooth(e.t / E.swing) };
}
