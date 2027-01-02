import * as THREE from "three";
import type { Walker } from "./ground";
import { AT, SIDES, foot, hand, out, shoulder, type Pose, type Side } from "./pose";
import { ease } from "./spring";

/** An alley ahead: the edge they jump from, the edge on the other side and how high the roof is there. */
export interface Gap {
  from: number;
  to: number;
  top: number;
  /** Too far: only the hands get there. */
  short?: boolean;
  /** Somebody on the other side pulls them up: how many times as fast. */
  hand?: number;
}

const V = new THREE.Vector3();

/** In the air: the arms go up and out, the chest comes forward to meet the roof; or both hands go for the edge. */
export function fly(p: Pose, walk: Walker, gap: Gap, last: Side | null) {
  const f = walk.flight!;
  const u = f.t / f.long;
  const k = Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.04)) ** 0.8;
  p[AT.chest] += gap.short ? -0.1 * k : 0.22 * ease(0.3, 1, u) - 0.14 * ease(0, 0.25, u) * (1 - u);
  p[AT.head] += 0.12 * k;
  for (const side of SIDES) {
    const i = hand(side), o = out(side);
    const s = shoulder(p, side, V);
    // a long split: the leading leg reaches ahead, the other stays behind; across from it an arm goes ahead
    const lead = side !== last;
    const split = gap.short ? 0.4 : Math.min(1.2, (gap.to - gap.from) / 2);
    p[foot(side) + 1] += (lead ? 0.15 : 0.09) * k * split;
    p[foot(side) + 2] += (lead ? 0.2 : -0.2) * k * split;
    const to = lead ? [s.x + o * 0.36, s.y - 0.12, s.z - 0.24] : [s.x + o * 0.16, s.y - 0.04, s.z + 0.38];
    const w = k * 0.8;
    to.forEach((v, n) => (p[i + n] += (v - p[i + n]) * w));
    if (!gap.short) continue;
    const g = ease(0.3, 0.95, u);
    const edge = [out(side) * 0.17, gap.top + 0.06 - walk.y, gap.to + 0.06 - walk.x];
    edge.forEach((v, n) => (p[i + n] += (v - p[i + n]) * g));
    p[i + 6] = g;
  }
}
