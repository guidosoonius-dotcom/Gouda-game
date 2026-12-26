import { expect, test } from "vitest";
import { STREET, waitsAt } from "@/components/bike/course";
import { createCrowd, GOERS, stepCrowd, type Walker } from "@/components/bike/crowd";
import { DOOR } from "@/components/bike/door";
import { FIRES } from "@/components/bike/street";
import { BIKE, playBike } from "./players";

/** Over a few whole rides: how much of the time the people in sight spend where nobody can be (part of 1). */
function watch() {
  const wrong: Record<string, number> = { vuur: 0, puin: 0, spullen: 0, gevel: 0, elkaar: 0, wachtenden: 0, jou: 0, sprong: 0 };
  let seen = 0;
  let inside = 0;
  let out = 0;
  for (const p of [BIKE.beginner, BIKE.goed]) {
    for (let seed = 1; seed <= 3; seed++) {
      const all = createCrowd();
      const was = new Map<Walker, { x: number; z: number; on: boolean; inside: boolean }>();
      playBike(p, seed, seed % 2 ? "groep" : "zoeken", (s) => {
        stepCrowd(all, s, 1 / 30);
        for (const w of all) {
          const b = was.get(w);
          was.set(w, { x: w.x, z: w.z, on: w.on, inside: w.inside });
          if (b?.on && b.inside && !w.on) inside++;
          if (!w.on || w.z > s.z + 11 || w.z < s.z - 90) continue;
          seen++;
          if (b?.on && Math.hypot(w.x - b.x, w.z - b.z) * 30 > w.goer.speed + 2.8) wrong.sprong++;
          if (Math.hypot(w.x - s.x, w.z - s.z) < 0.55) wrong.jou++;
          if (w.inside) {
            if (w.x > 5.2 && w.x < 6.2 && Math.abs(w.z - DOOR.z) > 0.45) wrong.gevel++;
            continue;
          }
          const u = w.x * w.side;
          const inner = u - 0.22;
          const outer = u + (w.goer.child ? 0.7 : 0.22);
          const long = w.goer.rides ? 0.8 : 0.2;
          out = Math.max(out, outer);
          for (const o of STREET.things) {
            if (o.x * w.side > 0 && w.z - long < o.from && w.z + long > o.to && outer > o.edge + 0.04) wrong[o.kind === "vuur" || o.kind === "ruine" ? "vuur" : "spullen"]++;
          }
          if (STREET.rubble.some((r) => Math.hypot(w.x - r.x, w.z - r.z) < r.r + 0.1)) wrong.puin++;
          STREET.groups.forEach((g, i) => {
            if (s.groups[i].state !== "waiting" || g.x * w.side < 0) return;
            const hit = Array.from({ length: g.n }, (_, k) => waitsAt(i, k)).some((q) => Math.abs(q.z - w.z) < 0.35 && Math.abs(q.x) + 0.2 > inner && Math.abs(q.x) - 0.2 < outer);
            if (hit) wrong.wachtenden++;
          });
          const through = all.some((o) => {
            if (o === w || !o.on || o.inside || o.side !== w.side) return false;
            const v = o.x * o.side;
            return Math.abs(o.z - w.z) < long + (o.goer.rides ? 0.8 : 0.2) && outer - 0.02 > v - 0.2 && v + (o.goer.child ? 0.7 : 0.2) > inner + 0.02;
          });
          if (through) wrong.elkaar++;
        }
      });
    }
  }
  return { seen, inside, out, part: Object.fromEntries(Object.entries(wrong).map(([k, v]) => [k, v / seen])) as Record<string, number> };
}
const run = watch();

test("nobody runs through fire, rubble, carts, walls or people waiting", () => {
  expect(run.seen).toBeGreaterThan(50_000);
  for (const k of ["vuur", "puin", "gevel", "jou", "sprong"]) expect(run.part[k], k).toBe(0);
  expect(run.part.spullen).toBeLessThan(0.0005);
  expect(run.part.wachtenden).toBeLessThan(0.0005);
  expect(run.out).toBeLessThan(5.3); // the window sills reach 5.26
});

test("they make way for each other: hardly anybody is ever inside somebody else", () => {
  expect(run.part.elkaar).toBeLessThan(0.02);
});

test("on foot they go into the shelter at the end of the street", () => {
  expect(run.inside).toBeGreaterThan(12);
  expect(GOERS.some((g) => g.back)).toBe(true);
});

test("the flames on the pavement are in the list of things to go round", () => {
  for (const f of FIRES) {
    for (const t of f.tongues) {
      if (t.y > 1.2 || Math.abs(t.x) < 3) continue;
      const covered = STREET.things.some((o) => (o.kind === "vuur" || o.kind === "ruine") && o.x * t.x > 0 && t.z <= o.from + 0.3 && t.z >= o.to - 0.3);
      expect(covered, `flame at ${t.x.toFixed(1)}, ${t.z.toFixed(1)}`).toBe(true);
    }
  }
});
