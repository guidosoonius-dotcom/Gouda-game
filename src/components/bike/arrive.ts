import { TUNING } from "@/game/tuning";
import { DIG, GATE, goTo } from "./cast";
import { STREET } from "./course";
import { DOOR, goIn, type Body } from "./door";
import { peopleSafe, peopleTotal, type BikeSim } from "./sim";
import type { Rider, Stage } from "./stage";

/**
 * How the evening ends, to look at: nothing can go wrong any more, and nothing here counts. At the shelter the people
 * you brought go down the stairs, and with everybody in the doors shut behind you; if anyone is missing Gerrit runs back
 * into the smoke. At the collapsed house you dig beside the man. Too late: the camera rises over a street gone quiet.
 */
export interface End {
  kind: "kelder" | "puin" | "straat" | null;
  /** Seconds since the last metre. */
  t: number;
  /** The second shot has begun. */
  cut: boolean;
  /** The moment the text is due; 0: not yet. */
  text: number;
  /** The leaves of the shelter door: 1 open, 0 shut. */
  door: number;
  /** When everybody who was coming had gone in, and when Gerrit ran off or the doors began to move. */
  in: number;
  off: number;
}
export const createEnd = (): End => ({ kind: null, t: 0, cut: false, text: 0, door: 1, in: 0, off: 0 });

const E = TUNING.bike.end;
const smooth = (v: number) => {
  const k = Math.max(0, Math.min(1, v));
  return k * k * (3 - 2 * k);
};
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/** You roll into the picture and stop before the door, Kees on the other side of it. */
const ROLL = [
  { from: [-1.6, -146.6], via: [-0.5, -149.0], to: [0.42, -149.5], wait: 0 },
  { from: [-2.0, -144.6], via: [-0.1, -146.7], to: [1.5, -148.3], wait: 0.45 },
] as const;
const ROLLING = 1.7;
/** Where the bicycles lie at the collapsed house, and where you kneel: beside the man, on the edge of the heap. */
const LIE = [{ x: -1.5, z: -128.75, yaw: 1.8 }, { x: 0.7, z: -130.6, yaw: 2.3 }];
const KNEEL = [{ x: DIG.x + 0.02, z: DIG.z + 1.15 }, { x: DIG.x + 0.05, z: DIG.z - 1.2 }];

/** With everybody in, you go down as well and the doors shut; with anyone missing they stay open. */
export const everybody = (s: BikeSim) => peopleSafe(s) === peopleTotal;

function rollOut(r: Rider, dt: number) {
  r.v *= 1 - ease(3.4, dt);
  if (r.v < 0.12) r.v = 0;
  // not into a heap of rubble
  if (STREET.rubble.some((q) => Math.hypot(r.x - q.x, r.z - r.v * dt - q.z) < q.r + 0.55)) r.v = 0;
  r.z -= r.v * dt;
  r.lean *= 1 - ease(6, dt);
  r.yaw = -r.lean * 0.5;
}

/** The first picture of the second shot: everybody at their place. */
function setUp(st: Stage, s: BikeSim) {
  const { end } = st;
  end.cut = true;
  if (end.kind === "puin") {
    st.riders.forEach((r, i) => {
      Object.assign(r, { ...LIE[i], v: 0, lean: 0, down: 0, off: 1, fell: 1 });
      Object.assign(r.body, { ...KNEEL[i], y: 0, yaw: -Math.PI / 2 + (i ? 0.35 : -0.25), on: true });
    });
    Object.assign(st.man, { ...DIG, y: 0, yaw: -Math.PI / 2 + 0.1, doing: "dig" });
    // nobody runs through the picture
    st.crowd.forEach((w) => w.side < 0 && w.z < -112 && (w.on = false));
    return;
  }
  // at the shelter whoever could run by themselves is in already; now come yours
  st.crowd.forEach((w) => w.z < -118 && (w.on = false));
  const yours = st.folk.filter((p) => p.on && ["safe", "gerrit"].includes(s.groups[p.group].state)).sort((a, b) => a.z - b.z);
  yours.forEach((p, i) => Object.assign(p, { x: 3.25 - (i % 2) * 0.62, z: -146.2 + i * 0.5, yaw: Math.PI - 0.3, inside: true, walking: true, scared: false, pace: 2.6 }));
  Object.assign(st.gerrit, { ...GATE, yaw: -0.6, doing: "wave" });
}

function rollIn(st: Stage, t: number, dt: number) {
  st.riders.forEach((r, i) => {
    if (r.off > 0) return;
    const { from, via, to, wait } = ROLL[i];
    const k = Math.max(0, Math.min(1, (t - wait) / ROLLING));
    const u = 1 - (1 - k) ** 2;
    const at = (n: 0 | 1) => (1 - u) ** 2 * from[n] + 2 * (1 - u) * u * via[n] + u * u * to[n];
    const way = (n: 0 | 1) => 2 * (1 - u) * (via[n] - from[n]) + 2 * u * (to[n] - via[n]);
    const [x, z] = [at(0), at(1)];
    r.v = dt > 0 ? Math.min(6, Math.hypot(x - r.x, z - r.z) / dt) : 0;
    if (k === 0) r.v = 0;
    Object.assign(r, { x, z, yaw: Math.atan2(-way(0), -way(1)), lean: 0 });
    r.down += ((k > 0.86 ? 1 : 0) - r.down) * ease(7, dt);
  });
}

/** At the shelter door. */
function atShelter(st: Stage, s: BikeSim, dt: number) {
  const { end, gerrit } = st;
  const t = end.t - E.cut;
  rollIn(st, t, dt);
  const outside = (b: Body) => b.on && b.x < DOOR.x + 0.5;
  const coming = st.folk.some((p) => ["safe", "gerrit"].includes(s.groups[p.group].state) && outside(p));
  if (!coming && !end.in) end.in = end.t;
  if (!end.in) return void goTo(gerrit, GATE.x, GATE.z, -0.6, 2, dt, "wave");
  const since = end.t - end.in;
  if (everybody(s)) {
    // off the bicycle and in, Gerrit last
    st.riders.forEach((r, i) => {
      if (since < i * 0.35 || t < ROLLING + 0.2) return;
      if (r.off === 0) Object.assign(r.body, { x: r.x - Math.cos(r.yaw) * 0.45, z: r.z + Math.sin(r.yaw) * 0.45, y: 0, yaw: Math.PI + r.yaw, on: true, inside: true });
      r.off = Math.min(1, r.off + dt / 0.45);
      if (r.off > 0.6) r.fell = Math.min(1, r.fell + dt / 0.5);
      if (r.off > 0.5 && r.body.on) goIn(r.body, st.all, 3, dt);
      if (r.body.x < DOOR.x - 1.7) r.body.y = 0;
    });
    const waits = st.riders.some((r) => r.off === 0 || outside(r.body));
    if (waits) return void goTo(gerrit, GATE.x, GATE.z, -0.8, 2, dt, "wave");
    gerrit.inside = true;
    gerrit.doing = "stand";
    if (gerrit.on) goIn(gerrit, st.all, 2.4, dt);
    if (gerrit.x > DOOR.x + 0.75) end.off ||= end.t;
    if (end.off) end.door = 1 - smooth((end.t - end.off) / E.shut);
    if (end.off && end.t > end.off + E.shut + 0.2) end.text ||= end.t;
    return;
  }
  // someone is missing: he looks at you, and goes
  const you = st.riders[0];
  const near = st.folk.some((p) => s.groups[p.group].state === "safe");
  const [x, z] = near ? [GATE.x - 0.7, GATE.z + 1.1] : [you.x + 1.75, you.z - 0.75];
  if (!end.off) {
    const there = goTo(gerrit, x, z, Math.atan2(you.x - x, you.z - z), 1.9, dt, "look");
    if (there && (end.off = end.t + E.look)) return;
  } else if (end.t > end.off) {
    goTo(gerrit, 2.9, -120, 0, TUNING.bike.cast.run, dt, "stand");
    if (end.t > end.off + 1) end.text ||= end.t;
  }
}

/** One step after the end. */
export function stepEnd(st: Stage, s: BikeSim, dt: number) {
  const { end } = st;
  if (s.status !== "done" || dt <= 0) return;
  end.kind ??= s.outcome === "telaat" ? "straat" : s.choice === "zoeken" ? "puin" : "kelder";
  end.t += dt;
  s.t += dt; // what is still in the air comes down
  if (end.kind === "straat" || end.t < E.cut) {
    for (const r of st.riders) rollOut(r, dt), (r.down += ((r.v < 0.5 ? 1 : 0) - r.down) * ease(6, dt));
    if (end.kind === "straat" && end.t > E.rise) end.text ||= end.t;
    return;
  }
  if (!end.cut) setUp(st, s);
  if (end.kind === "kelder") atShelter(st, s, dt);
  else if (end.t > E.cut + E.dig) end.text ||= end.t;
}

/** Something moves under the planks: how far they have come up, 0 to 1. */
export const stirs = (e: End) => (e.kind === "puin" && e.cut ? smooth((e.t - E.cut - E.dig * 0.62) / 0.7) : 0);
/** How dark the picture is around the cut, 0 to 1. */
export const darkness = (e: End) => (e.kind && e.kind !== "straat" ? smooth(1.25 - Math.abs(e.t - E.cut) / E.dark) : 0);
/** How far the picture has made room for the text, 0 to 1. */
export const textView = (e: End) => (e.text > 0 ? smooth((e.t - e.text) / 1.2) : 0);
/** Whoever taps does not have to wait: the text comes now. */
export const readNow = (e: End) => void (e.text ||= Math.max(e.t, 1e-3));

type Point = [number, number, number];
const mix = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** Where the camera stands in the second shot and what it looks at: it comes slowly closer. */
export function endView(e: End): { from: Point; to: Point } | null {
  if (!e.cut) return null;
  const k = smooth((e.t - E.cut) / 8);
  if (e.kind === "puin") return { from: mix([-0.35, 1.5, -125.9], [-1.0, 1.25, -127.1], k), to: mix([-4.5, 1.0, -130.9], [-4.1, 0.7, -130.7], k) };
  return { from: mix([-4.0, 2.75, -146.2], [-3.2, 2.45, -146.6], k), to: mix([5.3, 1.6, -151.4], [5.4, 1.5, -151.45], k) };
}
/** Too late: how far the camera has risen over the street, 0 to 1. */
export const risen = (e: End) => (e.kind === "straat" ? smooth(e.t / (E.rise + 1)) : 0);
