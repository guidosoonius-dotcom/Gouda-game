import { describe, expect, it } from "vitest";
import { CHIMNEY_Z, RIDGE_Z, TOWERS, hideAt } from "@/components/rooftop/layout";
import { ROOF, beamX } from "@/components/rooftop/sim";

/** Does the straight line from (ax, az) to (bx, bz) cross the chimney (1.2 x 1.0 m) at (cx, CHIMNEY_Z)? */
function blocked(ax: number, az: number, bx: number, bz: number, cx: number) {
  let from = 0;
  let to = 1;
  for (const [a, b, lo, hi] of [
    [ax, bx, cx - 0.6, cx + 0.6],
    [az, bz, CHIMNEY_Z - 0.5, CHIMNEY_Z + 0.5],
  ]) {
    const d = b - a;
    if (Math.abs(d) < 1e-6) {
      if (a < lo || a > hi) return false;
      continue;
    }
    const [t0, t1] = [(lo - a) / d, (hi - a) / d].sort((p, q) => p - q);
    from = Math.max(from, t0);
    to = Math.min(to, t1);
  }
  return from < to;
}

describe("hiding behind a chimney", () => {
  it("keeps the courier in its shadow whenever a searchlight stands on it", () => {
    const at = { x: 0, z: 0 };
    let checked = 0;
    for (const cover of ROOF.covers) {
      for (let t = 0; t < 40; t += 0.1) {
        TOWERS.forEach((tower, i) => {
          if (Math.abs(beamX(i, t) - cover) > 1.2) return;
          // both lights on the same chimney, from opposite sides: for a moment there is no dark side
          if (TOWERS.some((_, j) => j !== i && Math.abs(beamX(j, t) - cover) < ROOF.beams[j].r * 2)) return;
          hideAt(cover, t, at);
          checked++;
          expect(blocked(tower.x, tower.z + 1.2, cover + at.x, RIDGE_Z + at.z, cover), `chimney at ${cover}, t ${t.toFixed(1)}, light ${i}`).toBe(true);
        });
      }
    }
    expect(checked).toBeGreaterThan(50);
  });
});
