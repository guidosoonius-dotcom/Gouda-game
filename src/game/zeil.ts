/**
 * Zeilweek 1942 (side story 17): sail a small boat round two buoys and back to the start, on a grid
 * of water and reeds. The wind blows from the top (north): no boat sails straight into it, so to go
 * up you zigzag. Each step costs one; going about (overstag: from a course up and to the right to one
 * up and to the left, or back) costs one more, because the boat loses its speed. Pure, so a bot can
 * check it (`tests/gewoon.test.ts`).
 */
import { TUNING } from "./tuning";

/** `.` water, `r` reeds, `S` start and finish, `1` and `2` the buoys in order. Row 0 is upwind. */
export const LAKE = [
  "r.....r",
  "...1...",
  "..rr...",
  "..r....",
  "......2",
  "r...r..",
  "....r..",
  "......r",
  "r..S..r",
];
export const W = LAKE[0].length;
export const H = LAKE.length;

export interface Pos {
  x: number;
  y: number;
}
export interface Dir {
  dx: number;
  dy: number;
}

const find = (ch: string): Pos => {
  const y = LAKE.findIndex((row) => row.includes(ch));
  return { x: LAKE[y].indexOf(ch), y };
};
export const START = find("S");
/** Marks to reach in order: the two buoys, then back at the start. */
export const MARKS: Pos[] = [find("1"), find("2"), START];

export const DIRS: Dir[] = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => ({ dx, dy }))).filter((d) => d.dx || d.dy);

export interface Boat {
  x: number;
  y: number;
  /** Last course sailed, or null at the start. */
  dir: Dir | null;
  /** Index into MARKS of the next mark. */
  next: number;
  cost: number;
  tacks: number;
}

export const start = (): Boat => ({ ...START, dir: null, next: 0, cost: 0, tacks: 0 });

export const water = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && LAKE[y][x] !== "r";
/** Straight into the wind. */
export const inIrons = (d: Dir) => d.dx === 0 && d.dy === -1;
/** Going about: two upwind courses in a row on opposite sides of the wind. */
export const isTack = (from: Dir | null, to: Dir) => !!from && from.dy === -1 && to.dy === -1 && from.dx !== 0 && to.dx === -from.dx;

export const canSail = (b: Boat, d: Dir) => !finished(b) && !inIrons(d) && water(b.x + d.dx, b.y + d.dy);

export function sail(b: Boat, d: Dir): Boat {
  if (!canSail(b, d)) return b;
  const x = b.x + d.dx;
  const y = b.y + d.dy;
  const tack = isTack(b.dir, d);
  const mark = MARKS[b.next];
  const next = mark.x === x && mark.y === y ? b.next + 1 : b.next;
  return { x, y, dir: d, next, cost: b.cost + 1 + (tack ? 1 : 0), tacks: b.tacks + (tack ? 1 : 0) };
}

export const finished = (b: Boat) => b.next >= MARKS.length;

/** The cheapest course over all marks (Dijkstra on position, last course and next mark). */
export function fastest(): number {
  const key = (b: Boat) => `${b.x},${b.y},${b.dir ? `${b.dir.dx}${b.dir.dy}` : "-"},${b.next}`;
  const best = new Map<string, number>();
  let open: Boat[] = [start()];
  while (open.length) {
    open.sort((a, b) => a.cost - b.cost);
    const b = open.shift()!;
    if (finished(b)) return b.cost;
    const k = key(b);
    if ((best.get(k) ?? Infinity) <= b.cost && best.has(k)) continue;
    best.set(k, b.cost);
    for (const d of DIRS) if (canSail(b, d)) open.push(sail(b, d));
  }
  return Infinity;
}

export function zeilStars(cost: number): 1 | 2 | 3 {
  const [three, two] = TUNING.stars.zeilExtra;
  const extra = cost - fastest();
  return extra <= three ? 3 : extra <= two ? 2 : 1;
}
