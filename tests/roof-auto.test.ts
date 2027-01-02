import { expect, test } from "vitest";
import { autoInput } from "@/components/rooftop/auto";
import { ALLEYS, BIRDS } from "@/components/rooftop/course";
import { RIDGE_Z } from "@/components/rooftop/layout";
import { createRoof, place, stepRoof, type RoofSim } from "@/components/rooftop/sim";

/** Plays with one button. `hold` says when it is pressed. */
function ride(hold: (s: RoofSim) => boolean, kees = false, first = 0, safe = false) {
  const s = createRoof(kees);
  s.status = "play";
  s.lights[0].x += first;
  if (safe) s.caught = -99;
  const events: string[] = [];
  for (let t = 0; t < 200 && (s.status as string) !== "done"; t += 1 / 60) for (const e of stepRoof(s, autoInput(s, hold(s)), 1 / 60)) events.push(e.type);
  return { s, events };
}

test("with one button the courier finds the way over every roof and every alley", () => {
  for (const kees of [false, true]) {
    const { s, events } = ride(() => true, kees, 0, true);
    expect(s.status, `stands still at ${s.x.toFixed(1)}`).toBe("done");
    expect(s.x).toBeGreaterThan(ALLEYS[ALLEYS.length - 1].to);
    // no stumbling: where a tile is loose they go round it or step softly
    expect(events).not.toContain("slip");
  }
});

test("who lets go in time gets there unseen; who never does is seen", () => {
  const near = (s: RoofSim) => s.raid === null && (s.seen > 0.12 || s.lights.some((l) => Math.abs(l.x - s.x) < 5.5 && (l.v * (s.x - l.x) > 0 || Math.abs(l.x - s.x) < 3.4)));
  let careful = 0, blind = 0;
  for (const kees of [false, true]) {
    for (let first = 0; first < 12; first += 2) {
      careful += ride((s) => !near(s), kees, first).s.outcome === "ongezien" ? 1 : 0;
      blind += ride(() => true, kees, first).s.outcome === "ongezien" ? 1 : 0;
    }
  }
  expect(careful).toBeGreaterThanOrEqual(10);
  expect(blind).toBeLessThanOrEqual(7);
});

test("letting go is ducking, and they pass the pigeons without a sound", () => {
  const s = createRoof();
  s.status = "play";
  expect(autoInput(s, false)).toEqual({ ahead: 0, side: 0 });
  const b = BIRDS[0];
  place(s, b.x - 6, 0.1);
  s.lights = [];
  for (let i = 0; i < 60 * 14 && s.x < b.x + 3; i++) stepRoof(s, autoInput(s, true), 1 / 60);
  expect(s.x).toBeGreaterThan(b.x + 2.9);
  expect(s.birds[0]).toBe(false);
  expect(s.z).toBeGreaterThan(RIDGE_Z);
});
