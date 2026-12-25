import { TUNING } from "@/game/tuning";

/** The street from start to shelter: who waits where, and what lies or stands in the way (in metres; you ride towards -z). */
export const STREET = {
  halfWidth: 5.4,
  shelterZ: -150,
  /** Where the man calls out: the dilemma. */
  dilemmaZ: -72,
  /** The collapsed house on the left side of the street. */
  ruin: { x: -4.2, z: -131 },
  groups: [
    { x: -3.6, z: -22, n: 3 },
    { x: 3.7, z: -48, n: 2 },
    { x: -3.3, z: -98, n: 3 },
    { x: 3.6, z: -122, n: 2 },
  ],
  rubble: [
    { x: -1.5, z: -13, r: 1.6 },
    { x: 2.4, z: -33, r: 1.8 },
    { x: -2.6, z: -59, r: 1.7 },
    { x: 1.3, z: -84, r: 1.9 },
    { x: -0.8, z: -110, r: 1.6 },
    { x: 2.8, z: -139, r: 1.5 },
  ],
  /** What stands on the pavement; everybody goes around it. `edge`: how near the middle of the street it reaches,
   *  `from` and `to`: where it begins and ends along the street. Well clear of the rubble, or a rider gets wedged. */
  things: [
    { kind: "handkar", x: 4.25, z: -15, yaw: 2.92, edge: 3.25, from: -13.7, to: -17.1 },
    { kind: "handkar", x: 4.3, z: -66, yaw: 2.84, edge: 3.2, from: -64.6, to: -68.1 },
    { kind: "vracht", x: 4.5, z: -29, yaw: 0.6, edge: 3.9, from: -27.7, to: -29.7 },
    { kind: "vracht", x: -4.5, z: -86, yaw: 2.2, edge: 3.25, from: -85.4, to: -87.2 },
    { kind: "vracht", x: 4.5, z: -133, yaw: 1.1, edge: 3.9, from: -132, to: -133.7 },
    { kind: "zijspan", x: -4.75, z: -65, yaw: 0.08, edge: 3.95, from: -63.8, to: -66.2 },
  ],
} as const;

/** Where somebody on foot who would like to walk at `x` really walks: around the rubble, on the side where they
 *  already are (`from`), and past what stands on the pavement. */
export function around(x: number, z: number, from: number): number {
  for (const h of STREET.rubble) {
    const t = Math.max(0, Math.min(1, (h.r + 1.6 - Math.abs(z - h.z)) / (1.6 + 0.5 * h.r)));
    const wide = (h.r + 0.15) * t * t * (3 - 2 * t);
    if (Math.abs(x - h.x) < wide) x = h.x + (from < h.x ? -wide : wide);
  }
  const side = x < 0 ? -1 : 1;
  return side * Math.min(Math.abs(x), room(side, z, 5.2, 0.3));
}

/** How far from the middle somebody can go at this point of the street, `gap` metres clear of what stands there. */
export function room(side: number, z: number, out: number, gap: number): number {
  let x = out;
  for (const o of STREET.things) {
    if (o.x * side < 0) continue;
    const t = Math.max(0, Math.min(1, 1 - Math.max(z - o.from, o.to - z) / TUNING.bike.swerve));
    x = Math.min(x, out + (o.edge - gap - out) * t * t * (3 - 2 * t));
  }
  return x;
}
