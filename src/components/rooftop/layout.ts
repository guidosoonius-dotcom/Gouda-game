/**
 * Where the roofs stand, how high they are everywhere and what stands on them. The rules and the picture both read it
 * here: what you see is what counts. The houses are Blender models (assets/blender/_dakhuis.py), stretched per house.
 */
import { ALLEYS, CHIMNEYS, LADDER } from "./course";

export type RoofKind = "dakhuis" | "dakhuis_steil" | "dakhuis_plat";

/** How deep the houses are, compared with the model; and half of a model's width and of its roof, from ridge to eave. */
export const DEEP = 1.05;
const WIDTH = 9;
const HALF = 4.8 * DEEP;
/** Per kind at scale 1: the height of the walls, and how much higher the ridge is. */
const KINDS: Record<RoofKind, { walls: number; rise: number }> = {
  dakhuis: { walls: 7.0, rise: 3.2 },
  dakhuis_steil: { walls: 6.4, rise: 4.6 },
  dakhuis_plat: { walls: 9.0, rise: 0 },
};
/** The ridges run along z = RIDGE_Z; chimneys stand just behind. */
export const RIDGE_Z = -1.2;
export const CHIMNEY_Z = -2.0;
/** The gutter: metres from the ridge to its middle. */
export const GUTTER = 4.9 * DEEP;
/** On a flat roof you get this far toward the street before the parapet stops you. */
const PARAPET = 4.05;
/** The round tops of the ridge tiles, the tiles themselves and the lead, above the lines of the model. */
const CAP = 0.07;
const TILED = 0.05;

export interface RoofHouse {
  x0: number;
  x1: number;
  kind: RoofKind;
  sx: number;
  sy: number;
  /** Height of the ridge, or of a flat roof. */
  ridge: number;
  /** Fall per metre away from the ridge (0 on a flat roof). */
  slope: number;
  tint: [number, number, number];
}

const P = "dakhuis", S = "dakhuis_steil", F = "dakhuis_plat";
/** Kind, from and to along the row, height of the ridge, tint. The first three and the last three are only to look at. */
const ROW: [RoofKind, number, number, number, number, number, number][] = [
  [F, -31.94, -21.97, 9.79, 1.59, 1.48, 1.41],
  [P, -21.85, -13.65, 11.99, 1.38, 1.31, 1.24],
  [S, -13.53, -4.53, 9.79, 1.73, 1.72, 1.64],
  [P, -4.41, 4.5, 11.4, 1.6, 1.56, 1.49],
  [P, 4.62, 13.1, 11.7, 1.26, 1.21, 1.15],
  [S, 14.9, 23.15, 11.3, 1.65, 1.55, 1.48],
  [S, 23.27, 31.4, 11.0, 1.38, 1.33, 1.26],
  [P, 33.6, 42.81, 11.0, 1.81, 1.71, 1.63],
  [P, 42.93, 51.5, 11.2, 1.3, 1.24, 1.17],
  [F, 53.5, 61.52, 10.3, 1.41, 1.37, 1.3],
  [F, 61.64, 69.8, 10.6, 1.69, 1.66, 1.58],
  [S, 73.2, 82.61, 11.9, 1.58, 1.65, 1.57],
  [S, 82.73, 92.65, 11.9, 1.36, 1.37, 1.3],
  [S, 92.77, 101.65, 11.6, 1.2, 1.22, 1.16],
  [P, 103.35, 112.84, 10.6, 1.7, 1.63, 1.55],
  [P, 112.96, 122.65, 10.31, 1.15, 1.18, 1.12],
  [S, 122.77, 131.5, 10.1, 1.24, 1.23, 1.17],
  [F, 131.62, 141.84, 7.9, 1.2, 1.21, 1.15],
  [S, 141.96, 150.94, 10.1, 1.73, 1.63, 1.55],
];
export const HOUSES: RoofHouse[] = ROW.map(([kind, x0, x1, ridge, r, g, b]) => {
  const k = KINDS[kind];
  const sy = ridge / (k.walls + k.rise);
  return { x0, x1, kind, sx: (x1 - x0) / WIDTH, sy, ridge, slope: (k.rise / HALF) * sy, tint: [r, g, b] };
});

/** The house at `x`, or the nearest one when there is none. */
export function houseAt(x: number) {
  let at = 0;
  for (let i = 1; i < HOUSES.length && x > (HOUSES[i - 1].x1 + HOUSES[i].x0) / 2; i++) at = i;
  return at;
}
export const ridgeAt = (x: number) => HOUSES[houseAt(x)].ridge;
/** Height of the roof `dz` metres in front of (positive) or behind the ridge at x. */
export const roofAt = (x: number, dz: number) => {
  const h = HOUSES[houseAt(x)];
  return h.ridge - h.slope * Math.abs(dz);
};
/** How far toward the street you can go at `x`, and whether the roof is flat there. */
export const floorOf = (x: number) => {
  const flat = HOUSES[houseAt(x)].slope === 0;
  return { flat, max: flat ? PARAPET : GUTTER };
};

const wide = ALLEYS[LADDER.alley];
export const NOTHING = -20;
/** What you stand on at (x, z): the ridge, the tiles, the gutter, a flat roof or the ladder. Over an alley: nothing. */
export function height(x: number, z: number): number {
  const d = Math.abs(z - RIDGE_Z);
  const h = HOUSES[houseAt(x)];
  if (x < h.x0 - 0.06 || x > h.x1 + 0.06) {
    if (Math.abs(z - RIDGE_Z - LADDER.dz) > LADDER.half || x < wide.from || x > wide.to) return NOTHING;
    const [a, b] = [height(wide.from, z), height(wide.to, z)];
    return a + ((b - a) * (x - wide.from)) / (wide.to - wide.from);
  }
  if (h.slope === 0) return d > PARAPET + 0.6 ? NOTHING : h.ridge + TILED;
  if (d > GUTTER + 0.16) return NOTHING;
  if (d > GUTTER - 0.15) return h.ridge - h.slope * HALF + 0.032 * h.sy;
  // the ridge tiles stand out a little
  return Math.max(h.ridge - h.slope * d + TILED, h.ridge + CAP - h.slope * 0.35 * d - Math.max(0, d - 0.12) * 9);
}

/** Something you cannot walk through: along the row from `x0` to `x1`, from `d0` to `d1` metres from the ridge. */
export interface Block {
  x0: number;
  x1: number;
  d0: number;
  d1: number;
}
/** Of each model: the middle along the row, half the width, and from where to where down the roof (as in _dakhuis.py). */
const THINGS: Record<RoofKind, [number, number, number, number][]> = {
  dakhuis: [[1.8, 0.93, 1.46, 3.26], [-1.08, 0.31, 1.49, 2.16], [3.06, 0.13, 0.83, 1.09], [-3.6, 0.13, 3.23, 3.49]],
  dakhuis_steil: [[-1.98, 0.75, 2.0, 3.8], [2.16, 0.75, 2.0, 3.8], [-1.08, 0.31, 1.54, 2.11], [3.06, 0.13, 0.83, 1.09], [-3.6, 0.13, 3.23, 3.49]],
  dakhuis_plat: [[-2.25, 0.7, 0.58, 1.58]],
};
export const BLOCKS: Block[] = [
  ...CHIMNEYS.map((x) => ({ x0: x - 0.6, x1: x + 0.6, d0: -1.3, d1: -0.3 })),
  ...HOUSES.flatMap((h) => {
    const c = (h.x0 + h.x1) / 2;
    return THINGS[h.kind].map(([x, half, d0, d1]) => ({ x0: c + (x - half) * h.sx, x1: c + (x + half) * h.sx, d0: d0 * DEEP, d1: d1 * DEEP }));
  }),
].sort((a, b) => a.x0 - b.x0);

/** A beam to hoist goods sticks out over the gutter of the steep houses: you duck under it. */
export const HOISTS = HOUSES.filter((h) => h.kind === S).map((h) => (h.x0 + h.x1) / 2 - 2.7 * h.sx);
export const TOWER_TOP = 14.3;
