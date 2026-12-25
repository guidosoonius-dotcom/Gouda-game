import * as THREE from "three";
import { place, type ModelName } from "@/components/canal/Kit";
import { rng } from "@/components/canal/layout";
import { TUNING } from "@/game/tuning";
import { STREET } from "./sim";

export const HW = STREET.halfWidth;
/** The house fronts stand this far from the middle of the street. */
export const FRONT = HW + 0.3;
export const SIDEWALK = 1.7;
/** The pavement lies this much higher than the street. */
export const KERB = 0.14;
/** How high the ground lies at `x`: up the kerb within a hand's breadth. */
export const groundAt = (x: number) => KERB * THREE.MathUtils.smoothstep(Math.abs(x), FRONT - SIDEWALK - 0.16, FRONT - SIDEWALK + 0.06);
export const GABLES: ModelName[] = ["gevel_trap", "gevel_klok", "gevel_tuit", "gevel_trap_schade", "gevel_klok_schade", "gevel_tuit_schade"];
const WIDTHS = [5.6, 6.2, 5.0];
/** Brick comes in dark red, purple brown, yellow grey and soot: no two neighbours the same. */
const BRICKS: [number, number, number][] = [[1, 0.95, 0.9], [0.62, 0.72, 0.8], [0.95, 1.12, 1.05], [0.72, 0.66, 0.7], [0.86, 1.05, 0.95], [0.55, 0.62, 0.66], [1.05, 0.85, 0.75]];

interface House {
  kind: number;
  side: number;
  z: number;
  w: number;
  /** Stretched a little in height, so no two are alike. */
  sy: number;
  odd: number;
  tint: THREE.Color;
}

const houses: House[] = (() => {
  const r = rng(1126);
  const out: House[] = [];
  for (const side of [1, -1]) {
    for (let z = 16; z > -190; ) {
      const kind = Math.floor(r() * 3);
      const w = WIDTHS[kind];
      const zc = z - w / 2;
      z -= w + 0.03;
      const taken = side < 0 ? Math.abs(zc - STREET.ruin.z) < 4.5 : Math.abs(zc - (STREET.shelterZ - 1)) < 6.5;
      if (!taken) out.push({ kind, side, z: zc, w, sy: 0.92 + r() * 0.22, odd: r(), tint: new THREE.Color(...BRICKS[out.length % BRICKS.length]).multiplyScalar(0.85 + r() * 0.35) });
    }
  }
  return out;
})();

/** Where the houses burn: the ruin, and three houses on both sides of the street. */
const BURNING = [
  { side: -1, z: -37, s: 1 },
  { side: 1, z: -75, s: 1.1 },
  { side: -1, z: -106, s: 0.95 },
];

export interface Fire {
  x: number;
  y: number;
  z: number;
  s: number;
  /** The tongues of flame: where each one stands, how wide and how high it is. */
  tongues: { x: number; y: number; z: number; w: number; h: number }[];
  /** Where the smoke leaves the house. */
  top: number;
}

function burning(side: number, near: number, s: number): Fire {
  const h = houses.filter((q) => q.side === side).reduce((a, b) => (Math.abs(b.z - near) < Math.abs(a.z - near) ? b : a));
  const x = side * (FRONT - 0.12);
  const tongues: Fire["tongues"] = [];
  // out of the windows of both floors, one of them already burnt out
  [4.5, 7.1].forEach((y, f) =>
    [-0.3, 0, 0.3].forEach((c, i) => {
      if (f === 0 && i === 1) return;
      const big = 1 + 0.35 * Math.sin(i * 2.6 + f * 1.7 + near);
      tongues.push({ x, y: (y - 0.55) * h.sy, z: h.z + c * h.w, w: 1.5 * big, h: (2.5 + f * 0.5) * big });
    }),
  );
  // through the roof, and out of the shop below
  for (let i = -1; i <= 1; i++) tongues.push({ x: side * (FRONT + 0.7), y: 8.5 * h.sy, z: h.z + i * h.w * 0.27, w: 2.7, h: 4.6 - Math.abs(i) * 1.3 });
  for (let i = 0; i < 3; i++) tongues.push({ x: side * (FRONT - 0.35), y: 0.1, z: h.z + (i - 1) * 1.25, w: 1.9, h: 2.1 + (i % 2) * 1.1 });
  return { x: side * (HW - 0.2), y: 1.6, z: h.z, s, tongues, top: 9.5 * h.sy };
}

function ruin(): Fire {
  const { z } = STREET.ruin;
  const tongues = [
    [2.6, 0.7, -0.6, 3.2, 4.8], [3.4, 1.4, 1.1, 2.8, 4.2], [1.6, 0.8, 1.5, 2.2, 3.2], [1.2, 0.9, -1.4, 1.9, 2.6],
    [0.2, 1.0, 0.4, 1.6, 2.1], [4.6, 3.0, 0, 3.4, 4.6], [5.6, 4.4, -1.5, 2.6, 3.6], [-0.9, 0.5, -0.9, 1.2, 1.4], [-0.7, 0.5, 1.7, 1.1, 1.3], [6.4, 6.0, 1.2, 2.6, 3.8], [2.2, 1.0, 0.3, 2.4, 3.8],
  ].map(([into, y, dz, w, h]) => ({ x: -(FRONT + into), y, z: z + dz, w, h }));
  return { x: -(HW + 2.4), y: 0.9, z, s: 1.9, tongues, top: 7 };
}

export const FIRES: Fire[] = [ruin(), ...BURNING.map((b) => burning(b.side, b.z, b.s))];

/** What the fires sound like at a place in the street: how near (0..1), and from which side (-1 left .. 1 right). */
export function fireHeard(x: number, z: number) {
  let near = 0;
  let side = 0;
  let all = 0;
  for (const f of FIRES) {
    const d = Math.hypot(f.x - x, f.z - z);
    const loud = Math.min(1, f.s / (1 + (d / TUNING.bike.fireNear) ** 2));
    near = Math.max(near, loud);
    side += (loud * (f.x - x)) / Math.max(d, 1);
    all += loud;
  }
  return { near, from: side / all };
}

/** Placements per model: whole houses first, then the damaged ones (near a fire, and one here and there). */
export function houseRows() {
  const rows = GABLES.map(() => ({ placements: [] as THREE.Matrix4[], tints: [] as THREE.Color[] }));
  for (const h of houses) {
    const hit = h.odd < 0.1 || FIRES.some((f) => Math.abs(f.z - h.z) < 12 && Math.sign(f.x) === h.side);
    const row = rows[h.kind + (hit ? 3 : 0)];
    row.placements.push(place(h.side * FRONT, 0, h.z, { yaw: h.side > 0 ? 0 : Math.PI, sy: h.sy }));
    row.tints.push(h.tint);
  }
  return rows;
}
