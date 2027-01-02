import { describe, expect, it } from "vitest";
import { ALLEYS, BIRDS, CHIMNEYS, LADDER, TILES, WIDE } from "@/components/rooftop/course";
import { BLOCKS, GUTTER, HOUSES, RIDGE_Z, floorOf, height, roofAt } from "@/components/rooftop/layout";

const first = CHIMNEYS[0];
const last = CHIMNEYS[CHIMNEYS.length - 1];
const played = HOUSES.filter((h) => h.x1 > first && h.x0 < last);
/** The roof at `dz` metres from the ridge, just before and just past alley `i`. */
const sides = (i: number, dz: number) => [height(ALLEYS[i].from - 0.3, RIDGE_Z + dz), height(ALLEYS[i].to + 0.3, RIDGE_Z + dz)];
const between = (i: number) => [HOUSES.findIndex((h) => Math.abs(h.x1 - ALLEYS[i].from) < 0.01), HOUSES.findIndex((h) => Math.abs(h.x0 - ALLEYS[i].to) < 0.01)];

describe("the row of roofs", () => {
  it("has all three kinds on the way, and one kind per block so that you can walk on", () => {
    expect(new Set(played.map((h) => h.kind)).size).toBe(3);
    played.slice(1).forEach((h, i) => {
      if (h.x0 - played[i].x1 > 1) return;
      expect(h.kind, `house at ${h.x0}`).toBe(played[i].kind);
      expect(Math.abs(h.ridge - played[i].ridge)).toBeLessThanOrEqual(0.35);
    });
  });

  it("puts every alley between two houses, one of them too wide to jump cleanly", () => {
    ALLEYS.forEach((a, i) => {
      const [l, r] = between(i);
      expect(r, `alley ${i}`).toBe(l + 1);
      expect(a.to - a.from).toBeGreaterThan(1.5);
      if (i === WIDE) expect(a.to - a.from).toBeGreaterThanOrEqual(3.2);
      else expect(a.to - a.from).toBeLessThanOrEqual(2.4);
    });
  });

  it("lets you over every alley somewhere: nowhere a wall from the ridge to the gutter", () => {
    ALLEYS.forEach((_, i) => {
      if (i === WIDE) return;
      const open = [0, 0.5, 1, 1.5, 2, 3, 4].filter((dz) => {
        const [a, b] = sides(i, dz);
        return b - a <= 0.75 && b - a > -2;
      });
      expect(open.length, `alley ${i}`).toBeGreaterThanOrEqual(3);
      expect(open).toContain(0);
    });
  });

  it("lays the ladder level across the widest alley", () => {
    expect(LADDER.alley).toBe(WIDE);
    const a = ALLEYS[WIDE];
    const z = RIDGE_Z + LADDER.dz;
    for (const x of [a.from - 0.3, a.to + 0.3]) expect(Math.abs(height(x, z) - height((a.from + a.to) / 2, z)), `at ${x}`).toBeLessThan(0.15);
    // beside it there is nothing
    expect(height((a.from + a.to) / 2, z + 0.8)).toBeLessThan(0);
  });

  it("gives one continuous floor from the ridge to the gutter, and nothing beyond it", () => {
    for (const h of played) {
      const x = (h.x0 + h.x1) / 2 + 0.3;
      const { flat, max } = floorOf(x);
      expect(flat).toBe(h.kind === "dakhuis_plat");
      let was = height(x, RIDGE_Z);
      for (let dz = 0.05; dz <= max; dz += 0.05) {
        const y = height(x, RIDGE_Z + dz);
        expect(Math.abs(y - was), `${h.kind} at ${dz.toFixed(2)}`).toBeLessThan(0.16);
        was = y;
      }
      if (!flat) {
        expect(max).toBeCloseTo(GUTTER, 5);
        expect(height(x, RIDGE_Z + GUTTER + 0.4)).toBeLessThan(0);
      }
    }
  });

  it("stands every chimney on a roof", () => {
    for (const x of CHIMNEYS) expect(height(x, RIDGE_Z)).toBeGreaterThan(5);
  });
});

describe("what stands on the roofs", () => {
  const big = BLOCKS.filter((b) => b.d0 > 0 && b.x1 - b.x0 > 1);
  it("leaves a way past every dormer, above it and below it", () => {
    expect(big.length).toBeGreaterThan(6);
    for (const b of big) {
      expect(b.d0, `above the dormer at ${b.x0}`).toBeGreaterThan(0.6);
      expect(floorOf((b.x0 + b.x1) / 2).max - b.d1, `below the dormer at ${b.x0}`).toBeGreaterThan(0.7);
    }
  });

  it("keeps the ridge itself free", () => {
    for (const b of BLOCKS) expect(b.d0 > 0.25 || b.d1 < -0.25, `block at ${b.x0}`).toBe(true);
  });

  it("puts loose tiles and pigeons where you can get to them, never inside something", () => {
    const inside = (x: number, dz: number) => BLOCKS.some((b) => x > b.x0 - 0.2 && x < b.x1 + 0.2 && dz > b.d0 - 0.2 && dz < b.d1 + 0.2);
    for (const t of [...TILES, ...BIRDS]) {
      expect(height(t.x, RIDGE_Z + t.dz), `at ${t.x}`).toBeGreaterThan(5);
      expect(t.dz).toBeLessThanOrEqual(floorOf(t.x).max);
      expect(inside(t.x, t.dz), `at ${t.x}, ${t.dz}`).toBe(false);
    }
    for (const t of TILES) expect(floorOf(t.x).flat).toBe(false);
    // who slips has room to slide before the gutter
    for (const t of TILES) expect(t.dz).toBeLessThan(GUTTER - 1);
  });

  it("knows the height of the tiles everywhere", () => {
    for (const h of played) expect(roofAt((h.x0 + h.x1) / 2, 1)).toBeCloseTo(h.ridge - h.slope, 5);
  });
});
