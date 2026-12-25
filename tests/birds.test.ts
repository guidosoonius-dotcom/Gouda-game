import { describe, expect, it } from "vitest";
import { createBirds, stepBirds } from "@/components/canal/birds";
import { trail } from "@/components/canal/oars";

/** Rows straight down the canal at `x` and counts the birds that end up under an oar or the hull. */
function hits(x: number, v: number, dt = 1 / 30) {
  const birds = createBirds();
  const s = { x, z: 0 };
  const hit = new Set<number>();
  for (let t = 0; s.z > -140; t += dt) {
    s.z -= v * (1 - Math.exp(-0.8 * t)) * dt; // (she starts from rest)
    stepBirds(birds, s, t, dt);
    birds.forEach((b, i) => {
      const side = b.x > s.x ? 1 : -1;
      const reach = Math.max(0.75, 2.9 * Math.cos(trail(s, side)));
      if (Math.abs(b.z - s.z) < 0.7 && Math.abs(b.x - s.x) < reach) hit.add(i);
    });
  }
  return hit.size;
}

describe("ducks and swans", () => {
  it("make way for the boat before the oars reach them", () => {
    for (const v of [0.8, 1.6, 2.4, 3.2]) for (const x of [-4, -3.2, -2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4, 3.2, 4]) expect(hits(x, v), `x ${x}, ${v} m/s`).toBe(0);
  });

  it("go back to their own spot afterwards", () => {
    const birds = createBirds();
    for (let t = 0; t < 90; t += 1 / 30) stepBirds(birds, { x: 0, z: -t * 2 }, t, 1 / 30);
    for (const b of birds) expect(Math.hypot(b.x - b.hx, b.z - b.hz)).toBeLessThan(2.6);
  });
});
