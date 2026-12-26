import type { AnyoneName } from "@/components/canal/Figure";
import { rng } from "@/components/canal/layout";
import { room, STREET, waitsAt } from "./course";
import { following, type BikeSim } from "./sim";

/**
 * The people on the run along the pavements, as numbers only: where everybody is and which way they look. They keep
 * off whatever burns or stands there, out of each other's way and out of yours, and on foot they make for the shelter.
 */
export interface Goer {
  who: AnyoneName;
  /** By the hand, on the side of the houses. */
  child?: AnyoneName;
  /** Metres a second. */
  speed: number;
  bag?: boolean;
  /** Away from the shelter, home or after someone. */
  back?: boolean;
  /** On a bicycle; one has someone on the luggage carrier. */
  rides?: boolean;
  behind?: AnyoneName;
}

export const GOERS: Goer[] = [
  { who: "vrouw", child: "meisje", speed: 2.7 },
  { who: "heer", bag: true, speed: 3.3 },
  { who: "hoofddoek", child: "jongen", speed: 2.6 },
  { who: "winterjas", bag: true, speed: 3.6 },
  { who: "oma", speed: 1.5 },
  { who: "man", bag: true, speed: 3.4 },
  { who: "ambtenaar", speed: 3.9, back: true },
  { who: "baret", bag: true, speed: 2.2 },
  { who: "winterjas", child: "jongen", speed: 2.8 },
  { who: "vrouw", bag: true, speed: 3.1, back: true },
  { who: "heer", child: "meisje", speed: 2.9 },
  { who: "schipper", speed: 3.2, back: true },
  { who: "ambtenaar", behind: "hoofddoek", speed: 4.1, rides: true },
  { who: "baret", speed: 4.6, back: true, rides: true },
  { who: "heer", behind: "jongen", speed: 3.8, rides: true },
];

export interface Walker {
  goer: Goer;
  /** On the street; whoever has gone in, or is far behind you, waits for another turn. */
  on: boolean;
  /** Which pavement, and how far from the middle of the street they would like to be. */
  side: number;
  base: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  /** How far from the middle they are heading for right now, and what part of their own speed they run at. */
  want: number;
  pace: number;
  /** Metres covered. */
  gone: number;
  /** Making for the shelter door, no longer along the pavement. */
  inside: boolean;
  wait: number;
  r: () => number;
}

/** The house fronts, and how much air people leave between each other (m). */
const WALL = 5.24;
const GAP = 0.08;
const KERB = 0.14;
/** The street ends here, in the smoke before the station. */
const END = -186;
/** The shelter door: the middle of the opening, and how far inside the stairs begin and people are out of sight. */
export const DOOR = { x: STREET.halfWidth + 0.3, z: STREET.shelterZ - 1, stairs: 0.7, gone: 3.6 };

/** How far somebody reaches: toward the middle of the street, toward the houses, and half their length along it. */
const reach = (g: Goer) => (g.rides ? { inner: 0.34, outer: 0.34, long: 0.95 } : g.child ? { inner: 0.28, outer: 0.74, long: 0.4 } : g.bag ? { inner: 0.4, outer: 0.4, long: 0.4 } : { inner: 0.28, outer: 0.28, long: 0.35 });
const ramp = (v: number) => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};
/** 0 until something is 1.8 s away, 1 from 0.5 s before it. */
const soon = (seconds: number) => ramp((1.8 - seconds) / 1.3);
/** How fast people step aside: at most (m/s), and how readily (1/s). */
const ASIDE = { most: 2.6, rate: 6 };
/** In a narrow place, and to swing round something, they hold back to this part of their speed. */
const HOLD = 0.55;
const turn = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
/** Down the stairs behind the shelter door. */
export const stairs = (x: number) => KERB - Math.max(0, x - DOOR.x - DOOR.stairs) * 0.72;

export function createCrowd(): Walker[] {
  return GOERS.map((goer, i) => ({ goer, on: false, side: 1, base: 4.4, x: 0, y: KERB, z: 0, yaw: 0, want: 4.4, pace: 1, gone: i * 1.7, inside: false, wait: -1, r: rng(977 * (i + 1)) }));
}

/** Who makes way: whoever overtakes, and whoever comes the other way. */
const yields = (a: Goer, b: Goer) => (!!a.back === !!b.back ? a.speed > b.speed || (a.speed === b.speed && GOERS.indexOf(a) > GOERS.indexOf(b)) : !!a.back);

/** How far from the middle there is room for what lies ahead; whatever has been passed no longer counts. */
function ahead(w: Walker): number {
  const { outer, long } = reach(w.goer);
  const dir = w.goer.back ? 1 : -1;
  const out = WALL - outer;
  let x = out;
  for (const o of STREET.things) {
    if (o.x * w.side < 0 || (dir < 0 ? w.z + long < o.to : w.z - long > o.from)) continue;
    const before = (dir < 0 ? w.z - o.from : o.to - w.z) - long;
    x = Math.min(x, out + (o.edge - outer - 0.1 - out) * ramp(1 - before / (w.goer.speed * 0.9)));
  }
  return x;
}

/** How far from the middle of the street somebody wants to be right now; `held`: there is no way past whoever is in front. */
const held = { now: false };
function across(w: Walker, all: Walker[], s: BikeSim): number {
  const g = w.goer;
  const me = reach(g);
  const dir = g.back ? 1 : -1;
  const u = w.x * w.side;
  const at = (z: number) => room(w.side, z, WALL - me.outer, me.outer + 0.1);
  let hi = Math.min(at(w.z - dir * me.long), at(w.z), at(w.z + dir * g.speed * 0.35));
  let lo = 0;
  let wall = 0; // of rubble or people waiting, right beside them
  /** Past something at `z` that reaches from `from` to `to`: on the side of the houses if there is room, else on the street. */
  const past = (z: number, from: number, to: number, k: number, houses = u > (from + to) / 2) => {
    if (k <= 0) return;
    const wide = to + me.inner + GAP;
    const near = from - me.outer - GAP;
    if (houses && wide <= at(z) + 0.1) {
      lo = Math.max(lo, w.base + Math.max(0, wide - w.base) * k);
      if (k > 0.6) wall = Math.max(wall, to);
    } else if (near > wall) hi = Math.min(hi, w.base + Math.min(0, near - w.base) * k);
    else held.now ||= k > 0.25; // hold back, and squeeze past if need be
  };
  /** How much something matters that lies from `a` to `b` along the street (`a` is the end nearest the start). */
  const here = (a: number, b: number, speed: number) => {
    const before = (dir < 0 ? w.z - a : b - w.z) - me.long;
    const after = (dir < 0 ? b - w.z : w.z - a) - me.long;
    return Math.min(before > 0 ? soon(before / Math.max(speed, 0.4)) : 1, after > 0 ? ramp(1 - after / 1.5) : 1);
  };
  held.now = false;
  for (const h of STREET.rubble) {
    if (h.x * w.side < 0 || Math.abs(h.x) + h.r < 3) continue;
    past(h.z, Math.abs(h.x) - h.r, Math.abs(h.x) + h.r - 0.1, here(h.z + h.r * 0.8, h.z - h.r * 0.8, g.speed), true);
  }
  STREET.groups.forEach((q, i) => {
    if (s.groups[i].state !== "waiting" || q.x * w.side < 0) return;
    const last = waitsAt(i, q.n - 1);
    past(q.z, Math.abs(last.x) - 0.25, Math.abs(waitsAt(i, 0).x) + 0.25, here(last.z + 0.3, q.z - 0.3, g.speed), true);
  });
  for (const o of all) {
    if (o === w || !o.on || o.inside || o.side !== w.side || !yields(g, o.goer)) continue;
    const it = reach(o.goer);
    const a = o.x * w.side;
    // where they are, and where they are going
    past(o.z, Math.min(a, o.want) - it.inner, Math.max(a, o.want) + it.outer, here(o.z + it.long, o.z - it.long, g.speed - (o.goer.back ? 1 : -1) * dir * o.goer.speed));
  }
  // you come first: with everybody behind you, you take up a good part of the street
  const rider = s.x * w.side;
  const train = following(s);
  if (rider > 1.5) {
    const wide = train ? 1 : 0.45;
    past(s.z, rider - wide, rider + wide, here(s.z + (train ? 3.5 + train * 2.2 : 1), s.z - 1, Math.abs(g.speed + dir * s.v)));
  }
  return Math.max(Math.min(lo, Math.max(hi, ahead(w))), Math.min(w.base, hi));
}

/** Another turn: further up the street where the smoke hides it, or from behind you for whoever is faster. */
function enter(w: Walker, all: Walker[], s: BikeSim, first: boolean) {
  const g = w.goer;
  const i = GOERS.indexOf(g);
  const { outer, long } = reach(g);
  for (let n = 0; n < 6; n++) {
    let z = first ? s.z + 6 - ((i * 37) % 80) - w.r() * 8 - n * 5 : s.z - (g.back ? 85 + w.r() * 30 : 62 + w.r() * 50);
    if (!first && z < (g.back ? END : g.rides ? END + 20 : STREET.shelterZ + 25)) {
      if (g.back || g.speed < s.v + 0.4 || s.z < -112) return;
      z = s.z + 14.5;
    }
    const side = w.r() < 0.5 ? -1 : 1;
    // on the pavement; the cyclists on the street beside it
    const base = g.rides ? 3.35 + w.r() * 0.3 : Math.min(WALL - outer - 0.02, STREET.halfWidth - 1.2 + w.r() * 0.6);
    const free = all.every((o) => o === w || !o.on || o.side !== side || Math.abs(o.z - z) > long + reach(o.goer).long + 1.6 || Math.abs(o.x * side - base) > 1.6);
    if (!free) continue;
    Object.assign(w, { on: true, inside: false, side, base, z, x: side * base, y: KERB, yaw: g.back ? 0 : Math.PI });
    for (let k = 0; k < 3; k++) w.x = side * (w.want = across(w, all, s));
    return;
  }
}

/** One step for everybody in the street. */
export function stepCrowd(all: Walker[], s: BikeSim, dt: number) {
  if (dt <= 0) return;
  for (const w of all) {
    const g = w.goer;
    if (!w.on) {
      const first = w.wait < 0;
      if (first || (w.wait -= dt) <= 0) enter(w, all, s, first), (w.wait = 0.7);
      continue;
    }
    const x = w.x;
    const z = w.z;
    if (w.inside) {
      // across the street to the door, or round the sandbags, and down the stairs
      const [tx, tz] = w.z > DOOR.z + 1.1 && w.x < 4.6 ? [4.15, DOOR.z + 0.7] : [DOOR.x + 6, DOOR.z];
      const queue = all.some((o) => o !== w && o.on && o.inside && Math.hypot(o.x - w.x, o.z - w.z) < 0.85 && o.x + o.z * -0.4 > w.x + w.z * -0.4);
      // whoever has to cross waits on the pavement until you and the people behind you have passed
      const you = w.x < -3.2 && s.status !== "done" && w.z < s.z + 4 + following(s) * 2.2 && w.z > s.z - 13;
      const v = queue || you ? 0 : g.speed * 0.85;
      w.yaw += turn(w.yaw, Math.atan2(tx - w.x, tz - w.z)) * (1 - Math.exp(-(w.x > 3.6 ? 9 : 4) * dt));
      w.x += Math.sin(w.yaw) * v * dt;
      w.z += Math.cos(w.yaw) * v * dt;
      if (w.x > 4.4) w.z += Math.max(-1.6 * dt, Math.min(1.6 * dt, (DOOR.z - w.z) * (1 - Math.exp(-7 * dt))));
      w.y = stairs(w.x);
      if (w.x > DOOR.x + DOOR.gone) w.on = false;
    } else {
      const dir = g.back ? 1 : -1;
      const u = w.x * w.side;
      w.want = across(w, all, s);
      w.pace += ((held.now || Math.abs(w.want - u) > 0.8 ? HOLD : 1) - w.pace) * (1 - Math.exp(-8 * dt));
      w.z += dir * g.speed * w.pace * dt;
      const go = (w.want - u) * (1 - Math.exp(-ASIDE.rate * dt));
      w.x = w.side * (u + Math.max(-ASIDE.most * dt, Math.min(ASIDE.most * dt, go)));
      w.yaw = Math.atan2(w.x - x, w.z - z);
      if (!g.back && !g.rides && w.z < (w.side > 0 ? DOOR.z + 1.1 : DOOR.z + 15)) w.inside = true;
      if (w.z > s.z + 15 || w.z < END - 4) w.on = false;
    }
    w.gone += Math.hypot(w.x - x, w.z - z);
  }
}
