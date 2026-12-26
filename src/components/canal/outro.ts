import { TUNING } from "@/game/tuning";
import { bandSweep, beamSweep, COURSE, type Sim } from "./sim";

/**
 * After the finish the boat sails on by itself: the left gate opens on a crack, the boat lines up, slips
 * through and rows out onto the Hollandse IJssel. Nothing can go wrong any more, and nothing here counts.
 */
const T = TUNING.canal.outro;

/** Shut, the gates stand at this angle, their point toward the river; on a crack the left one swings this much further that way (radians). */
export const MITRE = 0.3;
const AJAR = 0.78;
/** The left gate about its heel post, as three.js turns it: its tip goes toward the river (-z). `open` runs from 0 to 1. */
export const swing = (open: number) => AJAR * open;
/** The middle of the gap between the open gate and the shut one, and how far the bow stays off a shut gate. */
export const GAP = -1.32;
const STOP = COURSE.lockZ + 2.9;
/** The stern has cleared the gates; from here the oars go out again. */
const CLEAR = COURSE.lockZ - 7;
const END = COURSE.lockZ - T.far;
/** Out on the river the boat keeps to the path of the moon, a little to the left. */
const LEFT = 0.08;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smooth = (v: number) => {
  const k = clamp(v, 0, 1);
  return k * k * (3 - 2 * k);
};
const follow = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/** The boat is through: it sails out by itself. */
export const sailing = (s: Sim) => s.status === "done" && s.outcome !== "omweg";
/** Seen too often: Marie knows a ditch round the back. An hour later the boat comes along the river from the side; the lock stays shut. */
export const rounding = (s: Sim) => s.status === "done" && s.outcome === "omweg";
const D = T.detour;
/** The canal has made way for the river. */
export const round = (s: Sim) => rounding(s) && s.out.t >= D.cut;
/** How dark the picture is around that cut, 0 to 1. */
export const darkness = (s: Sim) => (rounding(s) ? smooth(1.4 - Math.abs(s.out.t - D.cut) / 0.45) : 0);
/** Open water all round: room for the oars, and the tarpaulin can come off. */
export const onRiver = (s: Sim) => (sailing(s) && s.z < COURSE.lockZ - 12) || round(s);
/** The oars are laid alongside while the boat slips between the gates. */
export const shipped = (s: Sim) => sailing(s) && s.z < COURSE.lockZ + 3.4 && s.z > CLEAR;
/** How far the camera is on its way to the last view, 0 to 1: it follows until the boat is between the gates. */
export const lastView = (s: Sim) => (sailing(s) ? smooth((COURSE.lockZ - T.view[0] - s.z) / (T.view[1] - T.view[0])) : round(s) ? 1 : 0);

/** And how far down to the water after that, while the text comes. */
export const lowView = (s: Sim) => (sailing(s) ? smooth((COURSE.lockZ - T.view[1] - s.z) / 14) : round(s) ? smooth((s.out.t - D.cut - D.text + 2.2) / 4) : 0);

/** Far enough out for the text to appear. */
export const outside = (s: Sim) => (sailing(s) && s.z <= COURSE.lockZ - T.text) || (round(s) && s.out.t >= D.cut + D.text);

/** One step of the way out. Says when the gate begins to move and when the oars go in. */
export function sail(s: Sim, dt: number): "gate" | "stroke" | null {
  if (s.status !== "done" || dt <= 0) return null;
  const o = s.out;
  const before = o.t;
  s.t += dt;
  o.t += dt;
  if (sailing(s)) o.gate = smooth((o.t - T.wait) / T.open);
  Object.assign(s, { hidden: false, lit: false, underBridge: false, exposure: 0 });
  s.noise *= 1 - follow(1.5, dt);
  // the guards go on sweeping the empty canal
  const beam = beamSweep(s.t);
  s.beam.x += (beam.x - s.beam.x) * follow(TUNING.canal.sweepFollow, dt);
  s.beam.z += (beam.z - s.beam.z) * follow(TUNING.canal.sweepFollow, dt);
  s.bandZ += (bandSweep(s.t) - s.bandZ) * follow(TUNING.canal.sweepFollow, dt);

  if (rounding(s)) return comeRound(s, dt);

  const line = s.z > CLEAR ? GAP : GAP + (s.z - CLEAR) * LEFT;
  const free = o.gate > 0.6 && Math.abs(s.x - line) < 0.4;
  const waiting = s.z > STOP - 0.05 && !free;
  const want = waiting ? Math.min(T.through, (s.z - STOP) * 1.4) : s.z > CLEAR ? T.through : T.row * clamp((s.z - END) / 9, 0, 1);
  s.v += (Math.max(0, want) - s.v) * follow(waiting ? 4 : 1.4, dt);
  s.z = Math.max(waiting ? STOP : END, s.z - s.v * dt);
  const across = clamp((line - s.x) * 1.9, -T.across, T.across);
  s.x += across * dt;
  s.heading += (Math.atan2(across, Math.max(0.7, s.v)) - s.heading) * follow(2.6, dt);
  s.yawRate = 0;

  if (before < T.wait && o.t >= T.wait) return "gate";
  if (s.z < CLEAR && s.z > END + 1 && o.t >= o.stroke) {
    o.stroke = o.t + T.stroke;
    return "stroke";
  }
  return null;
}

/** In the dark the boat moves to the river; there it crosses the picture from the right, through the light of the moon. */
function comeRound(s: Sim, dt: number): "stroke" | null {
  const o = s.out;
  if (o.t < D.cut) return null;
  if (s.z > COURSE.lockZ) Object.assign(s, { x: D.from, z: COURSE.lockZ - D.z, heading: -Math.PI / 2, v: T.row, yawRate: 0 });
  s.v += (T.row * clamp((s.x - D.to) / 5, 0, 1) - s.v) * follow(1.4, dt);
  s.x -= s.v * dt;
  if (s.v < 0.6 || o.t < o.stroke) return null;
  o.stroke = o.t + T.stroke;
  return "stroke";
}

/** Straight to the end, for whoever wants less motion: the boat lies out on the river. */
export function sailed(s: Sim) {
  if (rounding(s)) {
    s.out = { t: 99, gate: 0, stroke: Infinity };
    Object.assign(s, { x: D.to + 2.5, z: COURSE.lockZ - D.z, v: 0, heading: -Math.PI / 2, yawRate: 0, noise: 0, hidden: false, lit: false, exposure: 0 });
  }
  if (!sailing(s)) return;
  s.out = { t: 99, gate: 1, stroke: Infinity };
  Object.assign(s, { x: GAP + (END + 4 - CLEAR) * LEFT, z: END + 4, v: 0, heading: 0, yawRate: 0, noise: 0, hidden: false, lit: false, exposure: 0 });
}
