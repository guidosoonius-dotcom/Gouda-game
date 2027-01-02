/**
 * The searchlights on the towers behind the roofs. The beam comes from behind, so the ridge throws its shadow over the
 * street side: on a steep roof you are in the dark right below it, on a low one only near the gutter, and on a flat one
 * nowhere but behind a chimney. Nothing here is made up for the game: it is where the light falls.
 */
import { TUNING } from "@/game/tuning";
import { CHIMNEYS, SHEETS, TOWER, TOWERS } from "./course";
import { CHIMNEY_Z, RIDGE_Z, floorOf, height, roofAt } from "./layout";

const T = TUNING.rooftop.light;

/** Somebody at (x, z), `tall` metres from their soles to the top of their head. */
export interface Body {
  x: number;
  z: number;
  tall: number;
}
export type Mode = "sweep" | "go" | "look" | "lock" | "chase";
export interface Light {
  i: 0 | 1;
  /** Where the middle of the beam crosses the ridge (m along the row), and how fast that moves. */
  x: number;
  v: number;
  /** Going up and down the roofs; on its way to a noise; searching a spot; following somebody; coming along with the van. */
  mode: Mode;
  dir: 1 | -1;
  spot: number;
  /** Seconds since this began; and since it last saw somebody. */
  t: number;
  blind: number;
  /** And for how long the one it follows has not moved. */
  calm: number;
}

export const createLight = (i: 0 | 1): Light => ({ i, x: TOWERS[i].x + (i ? 8 : -14), v: 0, mode: "sweep", dir: i ? -1 : 1, spot: 0, t: 0, blind: 0, calm: 0 });

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smooth = (v: number) => {
  const k = clamp(v, 0, 1);
  return k * k * (3 - 2 * k);
};

/** How much farther than the ridge somebody at `z` is from the lens. */
const beyond = (z: number) => (z - TOWER.z) / (RIDGE_Z - TOWER.z);
/** Where the beam must cross the ridge to fall on (x, z). */
export const aimAt = (i: number, x: number, z: number) => TOWERS[i].x + (x - TOWERS[i].x) / beyond(z);

/** Where the washing hangs (z), and the top of it above the roof. */
export const SHEET_Z = RIDGE_Z - 0.45;
const SHEET = 1.85;
/** What keeps the light off: the chimneys and the sheets. Half the width, half the depth, where, and how high its top is. */
const SCREENS = [
  ...CHIMNEYS.map((x) => ({ x, w: 0.64, d: 0.52, z: CHIMNEY_Z, top: roofAt(x, RIDGE_Z - CHIMNEY_Z) + 2.3 })),
  ...SHEETS.map(({ x, w }) => ({ x, w: w / 2, d: 0, z: SHEET_Z, top: roofAt(x, 0) + SHEET })),
];
function behind(i: number, x: number, z: number, top: number) {
  const from = TOWERS[i].x, aside = (x - from) / (z - TOWER.z);
  return SCREENS.some((c) => {
    if (z <= c.z) return false;
    const at = from + aside * (c.z - TOWER.z);
    return Math.abs(at - c.x) < c.w + Math.abs(aside) * c.d && TOWER.y + (top - TOWER.y) * ((c.z - TOWER.z) / (z - TOWER.z)) < c.top;
  });
}

const feetOf = (b: Body) => {
  const floor = height(b.x, b.z);
  return floor < 0 ? roofAt(b.x, b.z - RIDGE_Z) : floor;
};
/** What sticks out above the shadow of the ridge (0 to 1): that is what the light of tower `i` can catch. */
function above(i: number, b: Body) {
  const ridge = height(aimAt(i, b.x, b.z), RIDGE_Z);
  const shade = TOWER.y - ((TOWER.y - ridge) / (RIDGE_Z - TOWER.z)) * (b.z - TOWER.z);
  return clamp((feetOf(b) + b.tall - shade) / b.tall, 0, 1);
}
/** How far below the ridge (m) the dark begins at `x` for somebody that tall; null where there is none. */
export function shadeAt(x: number, tall: number) {
  for (let dz = 0; dz <= floorOf(x).max; dz += 0.1)
    if (TOWERS.every((t, i) => x < t.from - 3 || x > t.to + 3 || above(i, { x, z: RIDGE_Z + dz, tall }) < 0.08)) return dz;
  return null;
}

/** How much of the light of tower `i`, its beam crossing the ridge at `lx`, falls on somebody (0 to 1). */
export function litBy(i: number, lx: number, b: Body): number {
  const from = TOWERS[i].x;
  const k = beyond(b.z);
  const crossing = aimAt(i, b.x, b.z);
  const ridge = height(crossing, RIDGE_Z);
  const feet = feetOf(b);
  // the beam goes on past the ridge, down toward the street, and widens
  const fall = (TOWER.y - Math.max(ridge, roofAt(crossing, 0))) / (RIDGE_Z - TOWER.z);
  const along = b.x - (from + (lx - from) * k);
  const up = (feet + b.tall / 2 - (TOWER.y - fall * (b.z - TOWER.z)) - 0.2) * 0.86;
  const off = Math.hypot(along, Math.max(0, up)) / (T.r * k);
  if (off >= 1) return 0;
  const out = above(i, b);
  if (out <= 0) return 0;
  const dark = [-0.2, 0, 0.2].filter((d) => behind(i, b.x + d, b.z, feet + b.tall)).length / 3;
  return smooth((1 - off) / 0.35) * out * (1 - dark);
}

/** A noise at `x`: the beam comes to see. */
export function hears(l: Light, x: number) {
  const { from, to } = TOWERS[l.i];
  if (l.mode === "lock" || l.mode === "chase" || x < from - 4 || x > to + 4) return false;
  const fresh = l.mode !== "go" || Math.abs(l.spot - x) > 3;
  Object.assign(l, { mode: "go", spot: x, t: 0 });
  return fresh;
}

/** One step; `lit`: how much of it falls on the one it may see, and `sure` how far the guard is from certain (0 to 1). */
export function stepLight(l: Light, b: Body, lit: number, dt: number, sure = 0, still = false) {
  const { from, to } = TOWERS[l.i];
  l.t += dt;
  l.blind = lit > 0.12 ? 0 : l.blind + dt;
  if (l.mode === "chase") {
    l.v += (T.chase - l.v) * (1 - Math.exp(-3 * dt));
    l.x = Math.min(to, l.x + l.v * dt);
    return;
  }
  // (below zero: it has just made up its mind that this is a chimney)
  if (!still) l.calm = 0;
  else if (l.mode !== "lock") l.calm = Math.min(0, l.calm + dt);
  if (l.mode !== "lock" && l.calm >= 0 && sure > T.lock && lit > 0.12) Object.assign(l, { mode: "lock", t: 0 });
  let goal = l.x, speed: number = T.turn, hurry = 4;
  if (l.mode === "lock") {
    speed = T.follow;
    goal = aimAt(l.i, b.x, b.z);
    l.spot = l.blind > 0 ? l.spot : goal;
    if (l.blind > 0) goal = l.spot;
    // (what does not move for so long is a chimney)
    if (still) l.calm += dt;
    if (l.calm > T.doubt) Object.assign(l, { mode: "sweep", t: 0, calm: -4 });
    else if (l.blind > T.lose) Object.assign(l, { mode: "look", t: 0 });
  }
  if (l.mode === "go") {
    goal = l.spot;
    if (Math.abs(goal - l.x) < 0.8) Object.assign(l, { mode: "look", t: 0 });
  }
  if (l.mode === "look") {
    speed = T.sweep;
    goal = l.spot + Math.sin(l.t * 2.1) * T.wander;
    if (l.t > T.look) Object.assign(l, { mode: "sweep", t: 1, dir: l.dir });
  }
  if (l.mode === "sweep") {
    const lo = clamp(b.x - T.behind, from, to - 14), hi = clamp(b.x + T.ahead, from + 14, to);
    goal = l.dir > 0 ? hi : lo;
    speed = T.sweep;
    hurry = 1.5;
    if (Math.abs(goal - l.x) > 1.2) l.t = 0;
    else if (l.t > T.rest) ((l.dir = l.dir > 0 ? -1 : 1), (l.t = 0));
  }
  const want = clamp((goal - l.x) * hurry, -speed, speed);
  l.v += (want - l.v) * (1 - Math.exp(-6 * dt));
  l.x += l.v * dt;
}
