import { describe, expect, it } from "vitest";
import { beamAt, createBirds, SIZE, stepBirds } from "@/components/canal/birds";
import { trail } from "@/components/canal/oars";
import { COURSE } from "@/components/canal/sim";
import { CANAL, playCanal } from "./players";

/** Beak, tail, both wings and the middle of a bird. */
const body = (b: { kind: number; x: number; z: number; yaw: number }) =>
  [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]].map(([along, across]) => {
    const [l, w] = [SIZE[b.kind][0] * along, SIZE[b.kind][1] * across];
    return { x: b.x + Math.sin(b.yaw) * l + Math.cos(b.yaw) * w, z: b.z + Math.cos(b.yaw) * l - Math.sin(b.yaw) * w };
  });

/** Rows straight down the canal at `x` and counts the birds of which any part ends up under an oar or the hull. */
function hits(x: number, v: number, dt = 1 / 30) {
  const birds = createBirds();
  const s = { x, z: 0, heading: 0, v: 0 };
  const hit = new Set<number>();
  for (let t = 0; s.z > -140; t += dt) {
    s.v = v * (1 - Math.exp(-0.8 * t)); // (she starts from rest)
    s.z -= s.v * dt;
    stepBirds(birds, s, t, dt);
    birds.forEach((b, i) => {
      const side = b.x > s.x ? 1 : -1;
      const reach = Math.max(0.75, 2.9 * Math.cos(trail(s, side)));
      if (body(b).some((p) => Math.abs(p.z - s.z) < 0.7 && Math.abs(p.x - s.x) < reach)) hit.add(i);
    });
  }
  return hit.size;
}

describe("ducks and swans", () => {
  it("make way for the boat before the oars reach them", () => {
    for (const v of [0.8, 1.6, 2.4, 3.2]) for (const x of [-4, -3.2, -2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4, 3.2, 4]) expect(hits(x, v), `x ${x}, ${v} m/s`).toBe(0);
  });

  it("never end up in the boat, in a moored one or in the quay, however somebody rows", () => {
    // players who zigzag from reed to reed, wait in them, brake and bump: not the straight lines above
    for (const [level, player] of Object.entries(CANAL)) for (let seed = 1; seed <= 6; seed++) {
      const birds = createBirds();
      let before = 0, back = -9;
      playCanal(player, seed, 2, (s, events) => {
        const dt = s.t - before;
        before = s.t;
        if (events.some((e) => e.type === "respawn")) back = s.t; // (she is put back in the reeds, wherever they are)
        const old = birds.map((b) => ({ x: b.x, z: b.z }));
        stepBirds(birds, s, s.t, dt);
        const c = Math.cos(s.heading), n = Math.sin(s.heading), at = `${level} ${seed} at ${s.t.toFixed(1)} s`;
        if (s.t - back < 0.5) return;
        birds.forEach((b, i) => {
          if (Math.hypot(b.x - old[i].x, b.z - old[i].z) > 10 * dt) expect.fail(`${at}: bird ${i} jumps`);
          for (const p of body(b)) {
            const [dx, dz] = [p.x - s.x, p.z - s.z];
            if (Math.abs(dx * c + dz * n) < beamAt(dx * n - dz * c) - 0.03) expect.fail(`${at}: bird ${i} in the boat`);
            if (Math.abs(p.x) > COURSE.halfWidth + 0.05) expect.fail(`${at}: bird ${i} in the quay`);
            for (const m of COURSE.moored) {
              const along = Math.max(m.z - m.half, Math.min(m.z + m.half, p.z));
              if (Math.hypot(p.x - m.x, p.z - along) < m.r - 0.75 - 0.15) expect.fail(`${at}: bird ${i} in a moored boat`);
            }
          }
        });
      });
    }
  });

  it("do not swim through one another", () => {
    for (const x of [-1.6, 0, 1.2, 2.4]) {
      const birds = createBirds();
      for (let t = 0; t < 90; t += 1 / 30) {
        stepBirds(birds, { x, z: -t * 1.8, heading: 0, v: 1.8 }, t, 1 / 30);
        birds.forEach((a, i) => birds.slice(i + 1).forEach((b) => {
          if (Math.hypot(a.x - b.x, a.z - b.z) < (a.kind === 2 && b.kind === 2 ? 1 : 0.4)) expect.fail(`x ${x}: ${i} and another meet at ${t.toFixed(1)} s`);
        }));
      }
    }
  });

  it("go back to their own spot afterwards", () => {
    const birds = createBirds();
    for (let t = 0; t < 90; t += 1 / 30) stepBirds(birds, { x: 0, z: -t * 2, heading: 0, v: 2 }, t, 1 / 30);
    for (const b of birds) expect(Math.hypot(b.x - b.hx, b.z - b.hz)).toBeLessThan(2.6);
  });
});
