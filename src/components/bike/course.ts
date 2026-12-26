import { TUNING } from "@/game/tuning";

/** The street from start to shelter: who waits where, and what lies or stands in the way (in metres; you ride towards -z). */
/** The pavement lies this much higher than the street (m). */
export const KERB = 0.14;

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
    // bicycles against the house fronts, lamps, and the sandbags before the shelter
    { kind: "fiets", x: 5.1, z: -6, yaw: 0, edge: 5, from: -5, to: -7 },
    { kind: "fiets", x: -5.1, z: -25, yaw: 0, edge: 5, from: -24, to: -26 },
    { kind: "fiets", x: 5.1, z: -52, yaw: 0, edge: 5, from: -51, to: -53 },
    { kind: "fiets", x: -5.1, z: -91, yaw: 0, edge: 5, from: -90, to: -92 },
    { kind: "fiets", x: 5.1, z: -119, yaw: 0, edge: 5, from: -118, to: -120 },
    { kind: "lamp", x: -5.1, z: -30, yaw: 0, edge: 4.88, from: -29.7, to: -30.3 },
    { kind: "lamp", x: 5.1, z: -90, yaw: 0, edge: 4.88, from: -89.7, to: -90.3 },
    { kind: "lamp", x: -5.1, z: -146, yaw: 0, edge: 4.88, from: -145.7, to: -146.3 },
    { kind: "zakken", x: 5.15, z: -147.8, yaw: Math.PI / 2, edge: 4.85, from: -146, to: -149.9 },
    // what lies burning before three of the houses, and the heap before the collapsed one
    { kind: "vuur", x: -5.35, z: -36.27, yaw: 0, edge: 4.45, from: -34.4, to: -38.1 },
    { kind: "vuur", x: 5.35, z: -74.18, yaw: 0, edge: 4.45, from: -72.3, to: -76 },
    { kind: "vuur", x: -5.35, z: -104.73, yaw: 0, edge: 4.45, from: -102.9, to: -106.6 },
    // (and room for whoever digs there)
    { kind: "ruine", x: -5, z: -131, yaw: 0, edge: 3.3, from: -128.2, to: -132.9 },
    // where the man of the collapsed house sits, and where Gerrit stands beside the shelter door (`cast.ts`)
    { kind: "man", x: -4.72, z: -81.5, yaw: 0, edge: 4.35, from: -80.9, to: -82.1 },
    { kind: "wacht", x: 4.35, z: -152.05, yaw: 0, edge: 3.95, from: -151.7, to: -152.5 },
  ],
} as const;

/** Where each of the people of group `g` stands waiting: in a row, from the edge of the pavement into the street. */
export function waitsAt(g: number, i: number) {
  const { x, z } = STREET.groups[g];
  return { x: Math.sign(x) * (3.9 - i * 0.62), z: z + i * 0.7 };
}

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

/** The same for somebody on their way: they step aside, at most this far at a time, and never in one jump. */
export const stepAside = (x: number, z: number, from: number, most: number) => x + Math.max(-most, Math.min(most, around(x, z, from) - x));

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
