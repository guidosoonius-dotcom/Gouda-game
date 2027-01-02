import { describe, expect, it } from "vitest";
import { ALLEYS, LADDER, WIDE } from "@/components/rooftop/course";
import { BLOCKS, RIDGE_Z, height } from "@/components/rooftop/layout";
import { createRoof, place, stepRoof, type RoofInput, type RoofSim } from "@/components/rooftop/sim";
import { TUNING } from "@/game/tuning";

/** A thumb that does not know what it is doing. Whatever it does: on the roof, out of the walls, and never stuck. */
const T = TUNING.rooftop;
function random(seed: number) {
  let s = (seed * 7919 + 13) >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
const thumb = (next: () => number): RoofInput => {
  if (next() < 0.2) return { ahead: 0, side: 0 };
  const way = (next() - 0.5) * 5, pull = 0.15 + next() * 0.85;
  return { ahead: Math.cos(way) * pull, side: Math.sin(way) * pull };
};
const at = (s: RoofSim) => `${s.x.toFixed(2)}, ${(s.z - RIDGE_Z).toFixed(2)} (${s.me.doing})`;

function check(s: RoofSim) {
  const dz = s.z - RIDGE_Z, { walk, doing } = s.me;
  expect(Number.isFinite(s.x + s.z + walk.speed + s.noise + s.seen), at(s)).toBe(true);
  if (doing !== "ground" || s.me.leaping) return;
  expect(height(s.x, s.z), `on a roof at ${at(s)}`).toBeGreaterThan(0);
  const a = ALLEYS.find((q) => s.x > q.from && s.x < q.to);
  if (a) expect(a === ALLEYS[WIDE] && Math.abs(dz - LADDER.dz) < 0.3, `not over an alley at ${at(s)}`).toBe(true);
  const b = BLOCKS.find((q) => s.x > q.x0 - 0.1 && s.x < q.x1 + 0.1 && dz > q.d0 - 0.1 && dz < q.d1 + 0.1);
  expect(b && [b.x0, b.d0], `out of the dormers at ${at(s)}`).toBeUndefined();
}

describe("a thumb that does not know what it is doing", () => {
  it("stays on the roofs and out of the walls, and the clock ends it", () => {
    for (let seed = 0; seed < 12; seed++) {
      const next = random(seed), s = createRoof(seed % 2 === 0, seed % 3 === 0 ? 1 : 0);
      s.status = "play";
      let input = thumb(next), left = 0;
      for (let i = 0; s.status === "play"; i++) {
        if ((left -= 1 / 30) < 0) ((input = thumb(next)), (left = 0.1 + next() * 1.6));
        stepRoof(s, input, [1 / 30, 1 / 60, 1 / 20][i % 3]);
        check(s);
        expect(s.t).toBeLessThan(T.time + 4);
      }
      expect(s.outcome).not.toBeNull();
    }
  });

  it("is never stuck: from wherever it got to, ahead and a little up the roof goes on", () => {
    for (let k = 0; k < 70; k++) {
      const next = random(k + 100), s = createRoof();
      s.status = "play";
      s.lights.length = 0;
      s.patrol.x = 1e5;
      place(s, 1 + next() * 84, 0);
      if (ALLEYS.some((a) => s.x > a.from - 0.4 && s.x < a.to + 0.4) || BLOCKS.some((b) => b.d0 < 0.3 && s.x > b.x0 - 0.5 && s.x < b.x1 + 0.5)) continue;
      s.tiles.fill(2);
      for (let round = 0; round < 5; round++) {
        const wild = thumb(next);
        for (let t = 0; t < 2.5; t += 1 / 30) stepRoof(s, wild, 1 / 30);
        for (const on of [{ ahead: 0.9, side: -0.3 }, { ahead: 0.4, side: -0.35 }]) {
          const { x } = s, from = at(s);
          for (let t = 0; t < 7 && s.x < x + 1.2; t += 1 / 30) stepRoof(s, on, 1 / 30);
          if (s.status !== "play") break; // (the van was there)
          // (who sneaks may stand at the edge of an alley)
          const edge = on.ahead < 0.5 && ALLEYS.some((a) => s.x > a.from - 1.6 && s.x < a.from);
          expect(s.x > x + 1.2 || edge || s.status !== "play", `from ${from} with ${on.ahead}: no further than ${at(s)}`).toBe(true);
        }
      }
    }
  });
});
