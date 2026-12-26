import { KERB, STREET } from "./course";

/** Somebody on foot in the street, as numbers only. */
export interface Body {
  x: number;
  y: number;
  z: number;
  yaw: number;
  /** Metres covered, for the steps. */
  gone: number;
  /** To be seen. */
  on: boolean;
  /** Making for the shelter door, no longer along the street. */
  inside: boolean;
}

/**
 * The way into the shelter, as `assets/blender/build_schuilkelder.py` builds it: the middle of the doorway and half its
 * width, the landing behind it, how steep the stairs are, and how far in people are out of sight.
 */
export const DOOR = { x: STREET.halfWidth + 0.3, z: STREET.shelterZ - 1, half: 0.68, landing: 0.7, slope: 0.72, gone: 3.4 };
/** The floor under somebody who goes in there: the landing, then down the stairs. */
export const stairs = (x: number) => KERB - Math.max(0, x - DOOR.x - DOOR.landing) * DOOR.slope;

export const turn = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
/** The further along to the door, the larger. */
const along = (b: Body) => b.x - 0.4 * b.z;

/**
 * One step toward the door and down the stairs: across the street or round the sandbags, and behind whoever is in
 * front. `beside` (m): what somebody has at their right hand, so that both fit through the door.
 */
export function goIn(b: Body, all: readonly Body[], speed: number, dt: number, beside = 0) {
  const at = DOOR.z - beside / 2;
  const [tx, tz] = b.z > DOOR.z + 1.1 && b.x < 4.6 ? [4.15, at + 0.7] : [DOOR.x + 6, at];
  const queue = all.some((o) => o !== b && o.on && o.inside && Math.hypot(o.x - b.x, o.z - b.z) < 0.85 && along(o) > along(b));
  const v = queue ? 0 : speed;
  const { x, z } = b;
  b.yaw += turn(b.yaw, Math.atan2(tx - b.x, tz - b.z)) * ease(b.x > 3.6 ? 9 : 4, dt);
  b.x += Math.sin(b.yaw) * v * dt;
  b.z += Math.cos(b.yaw) * v * dt;
  if (b.x > 4.4 && v > 0) b.z += Math.max(-1.6 * dt, Math.min(1.6 * dt, (at - b.z) * ease(7, dt)));
  b.y = b.x > DOOR.x - 0.4 ? stairs(b.x) : b.y;
  b.gone += Math.hypot(b.x - x, b.z - z);
  if (b.x > DOOR.x + DOOR.gone) b.on = false;
}
