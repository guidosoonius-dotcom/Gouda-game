import { TUNING } from "@/game/tuning";
import { CHIMNEYS } from "./course";
import { RIDGE_Z } from "./layout";
import type { Courier } from "./moves/courier";
import { backTo, keep } from "./steer";

/** From wherever the run ended to the skylight of the print shop, round the glass and never over it. */
const E = TUNING.rooftop.end;
/** A spot on the roof: along the row, and metres below the ridge. */
export interface Spot {
  x: number;
  dz: number;
}
const middle = CHIMNEYS[CHIMNEYS.length - 1] - 1.4;
/** Where they go down on a knee, and which way they face: you to the right of the glass, Kees to its left. */
export const BESIDE = [
  { x: middle + 1.0, dz: 1.97, yaw: -Math.PI / 2 },
  { x: middle - 0.98, dz: 2.05, yaw: Math.PI / 2 },
] as const;

/** You go round above the glass, or below it when you come from the gutter; Kees stays on this side of it. */
export function wayTo(i: 0 | 1, x: number, dz: number): Spot[] {
  const to = BESIDE[i];
  if (i) return dz < 1.4 ? [{ x: to.x - 0.5, dz: 0.5 }, to] : [to];
  return dz < 2 ? [{ x: Math.max(x, middle - 1.2), dz: 0.45 }, { x: middle + 0.75, dz: 0.45 }, to] : [{ x: middle - 0.9, dz: 3.45 }, { x: middle + 0.85, dz: 3.35 }, to];
}

/** One step of the way; true once they are there and face the glass. */
export function toGlass(c: Courier, i: 0 | 1, w: { x: number; y: number; z: number; yaw: number; way: Spot[] }, dt: number) {
  const { walk } = c;
  const off = (q: Spot) => [q.x - walk.x, RIDGE_Z + q.dz - walk.z];
  while (w.way.length > 1 && Math.hypot(...off(w.way[0])) < 0.4) w.way.shift();
  const [dx, dz] = off(w.way[0]);
  const far = Math.hypot(dx, dz);
  const rest = w.way.slice(1).reduce((sum, q, n) => sum + Math.hypot(q.x - w.way[n].x, q.dz - w.way[n].dz), far);
  const near = w.way.length === 1 && far < 0.07;
  const fast = near ? 0 : Math.min(E.pace, 0.25 + rest * 2.1);
  const { yaw } = BESIDE[i];
  c.step({ vx: (dx / Math.max(far, 1e-3)) * fast, vz: (dz / Math.max(far, 1e-3)) * fast, low: rest > 1.2 ? 0.25 : 1, face: yaw }, dt);
  if (c.doing === "ground" && !c.leaping) keep(walk, backTo(walk.x));
  Object.assign(w, { x: walk.x, y: walk.y, z: walk.z, yaw: walk.yaw });
  return near && Math.cos(walk.yaw - yaw) > 0.97;
}
