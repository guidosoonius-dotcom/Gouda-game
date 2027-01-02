/**
 * Over de daken with one button (`settings.oneButton`): hold it and they go, let go and they duck. Where they walk and how
 * fast they work out themselves: in the dark as far as there is any, round loose tiles and pigeons, at a run where it pays.
 * When to go and when to wait is still up to you.
 */
import { TUNING } from "@/game/tuning";
import { ALLEYS, BIRDS, LADDER, TILES, WIDE } from "./course";
import { BLOCKS, RIDGE_Z, floorOf, height } from "./layout";
import { shadeAt } from "./light";
import type { RoofSim } from "./sim";
import type { RoofInput } from "./steer";

const SNEAK = 0.5;
const memo = new Map<number, number | null>();
/** How far below the ridge somebody who ducks is in the dark (worked out once per half metre). Who goes on there still sticks out a little. */
function dark(x: number) {
  const k = Math.round(x * 2);
  if (!memo.has(k)) memo.set(k, shadeAt(k / 2, 0.95));
  return memo.get(k)!;
}

/** The best line over the roof at `x`: metres below the ridge. */
function lane(s: RoofSim, x: number) {
  const { flat, max } = floorOf(x);
  const shade = dark(x);
  let dz = flat || shade === null || s.raid !== null ? 0.1 : Math.min(max, shade + 0.1);
  const i = ALLEYS.findIndex((q) => x < q.to), a = ALLEYS[i];
  if (a && a.from - x < 6) {
    // over the widest alley by the ladder; over the others where the other side is not too high
    if (i === WIDE) return s.kees ? 0.1 : LADDER.dz;
    const fits = (q: number) => height(a.to + 0.3, RIDGE_Z + q) - height(a.from - 0.3, RIDGE_Z + q) < TUNING.rooftop.jump.up - 0.1;
    while (dz > 0 && !fits(dz)) dz = Math.max(0, dz - 0.1);
  }
  return dz;
}

export function autoInput(s: RoofSim, hold: boolean): RoofInput {
  if (!hold) return { ahead: 0, side: 0 };
  const dz = s.z - RIDGE_Z, raid = s.raid !== null;
  let to = lane(s, s.x + 0.4);
  const i = ALLEYS.findIndex((q) => s.x < q.to), a = ALLEYS[i];
  const near = a ? a.from - s.x : 99, ladder = i === WIDE && !s.kees;
  // (on the flat roofs, where there is no dark to run in, they go softly: then it is up to you to wait behind something)
  let run = raid || s.hide > 0 || (s.noise < 0.3 && dark(s.x) !== null);
  TILES.forEach((q, n) => {
    if (s.tiles[n] < 2 && q.x > s.x - 0.3 && q.x < s.x + 2.6 && Math.abs(q.dz - dz) < 0.75) run = false;
  });
  BIRDS.forEach((q, n) => {
    if (raid || s.birds[n] || q.x < s.x - 2.9 || q.x > s.x + 4.5 || Math.abs(q.dz - dz) > 2.8) return;
    run = false;
    if (q.x > s.x - 1 && Math.abs(q.dz - to) < 1.1) to = q.dz + 1.15;
  });
  if (near < 3.4 && near > -0.2 && !ladder) run = true;
  // a dormer: over or under it, whichever is nearer to where they want to be, and they keep to that
  for (const b of BLOCKS) {
    if (b.d0 < 0 || b.x1 < s.x - 0.3 || b.x0 > s.x + 2.2) continue;
    const over = lane(s, b.x0) < (b.d0 + b.d1) / 2 ? dz < b.d1 : dz <= b.d0;
    if (over && to > b.d0 - 0.34) to = b.d0 - 0.34;
    if (!over && to < b.d1 + 0.34) to = b.d1 + 0.34;
  }
  const side = Math.abs(to - dz) > 0.12 ? Math.max(-1, Math.min(1, (to - dz) * 1.6)) : 0;
  const size = Math.hypot(1, side), pull = run ? 1 : SNEAK;
  return { ahead: pull / size, side: (side * pull) / size };
}
