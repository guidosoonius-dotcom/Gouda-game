import { expect, test } from "vitest";
import { darkness, endView, readNow, risen, stirs } from "@/components/bike/arrive";
import { DIG } from "@/components/bike/cast";
import { DOOR } from "@/components/bike/door";
import { createBike, peopleBrought, resolveDilemma, STREET, stepBike, type BikeSim } from "@/components/bike/sim";
import { createStage, settle, stepStage, type Stage } from "@/components/bike/stage";
import { TUNING } from "@/game/tuning";
import { BIKE, playBike } from "./players";

/** Rides to the end with everybody in the street, and on until the text is due. */
function ride(kind: keyof typeof BIKE, seed: number, choice: "zoeken" | "groep", kees = false, each?: (s: BikeSim, st: Stage) => void, dt = 1 / 30) {
  const st = createStage(kees);
  let sim: BikeSim | null = null;
  playBike(BIKE[kind], seed, choice, (s) => {
    sim = s;
    stepStage(st, s, 1 / 30);
    each?.(s, st);
  });
  const s = sim! as BikeSim;
  for (let t = 0; t < 25 && !st.end.text; t += dt) (stepStage(st, s, dt), each?.(s, st));
  return { s, st };
}
/** A ride set down just before its end, with these groups behind you. */
function endOf(choice: "zoeken" | "groep", along: number[], late = false, kees = false) {
  const s = createBike();
  const st = createStage(kees);
  Object.assign(s, { status: "play", choice, z: choice === "zoeken" ? STREET.ruin.z + 5 : STREET.shelterZ + 6, x: 0, v: 3, nextBomb: 999 });
  if (late) s.timeLeft = 0.5;
  s.groups.forEach((g, i) => along.includes(i) && Object.assign(g, { state: "following", heard: true, x: 0, z: s.z + 3 + i }));
  if (choice === "zoeken") s.groups.forEach((g) => g.state === "following" && (g.state = "gerrit"));
  const step = (dt: number) => (stepBike(s, { left: false, right: false, bell: false }, dt), stepStage(st, s, dt));
  s.bombs.push({ x: 0, z: s.z - 9, at: s.t + 60 }); // still in the air when the ride ends
  while (s.status !== "done") step(1 / 60);
  return { s, st, step };
}

test("every ending gets to its text, and soon enough", () => {
  const all = [0, 1, 2, 3];
  const cases = [
    { ...endOf("groep", all), kind: "kelder", within: 13 },
    { ...endOf("groep", all, false, true), kind: "kelder", within: 14 },
    { ...endOf("groep", [0, 2]), kind: "kelder", within: 10.5 },
    { ...endOf("groep", []), kind: "kelder", within: 6 },
    { ...endOf("zoeken", all), kind: "puin", within: 7 },
    { ...endOf("groep", [1], true), kind: "straat", within: 5 },
  ];
  for (const { s, st, step, kind, within } of cases) {
    while (!st.end.text && st.end.t < 30) step(1 / 30);
    expect(st.end.kind).toBe(kind);
    expect(st.end.text, `${kind} ${peopleBrought(s)}`).toBeGreaterThan(2.5);
    expect(st.end.text, `${kind} ${peopleBrought(s)}`).toBeLessThan(within);
    // one cut in the dark, and none over the street
    expect(st.end.cut).toBe(kind !== "straat");
    expect(endView(st.end) !== null).toBe(kind !== "straat");
    expect(risen(st.end) > 0.5).toBe(kind === "straat");
    expect(darkness({ ...st.end, t: TUNING.bike.end.cut })).toBe(kind === "straat" ? 0 : 1);
    expect(stirs(st.end)).toBe(kind === "puin" ? 1 : 0);
  }
});

test("with everybody in, the doors shut on an empty street; with anyone missing they stay open and Gerrit goes back", () => {
  for (const kees of [false, true]) {
    const { st, step } = endOf("groep", [0, 1, 2, 3], false, kees);
    while (!st.end.text) {
      step(1 / 30);
      if (st.end.door < 0.98) for (const b of st.all) expect(!b.on || b.x < DOOR.x - 1 || b.x > DOOR.x + 0.7).toBe(true);
    }
    expect(st.end.door).toBe(0);
    for (const p of [...st.folk, st.gerrit, ...st.riders.map((r) => r.body)]) expect(p.on && p.x < DOOR.x).toBe(false);
    expect(st.riders.every((r) => r.off === 1 && r.fell === 1)).toBe(true);
  }
  const { st, step } = endOf("groep", [0, 2]);
  while (!st.end.text) step(1 / 30);
  for (let i = 0; i < 90; i++) step(1 / 30);
  expect(st.end.door).toBe(1);
  expect(st.gerrit.z).toBeGreaterThan(-140);
  expect(st.riders[0].off).toBe(0);
});

test("nobody disappears in the open, jumps, or stands in a wall, from the first metre to the text", () => {
  for (const [who, seed, choice] of [["beginner", 1, "groep"], ["goed", 2, "groep"], ["goed", 3, "zoeken"], ["gemiddeld", 4, "zoeken"]] as const) {
    const was = new Map<object, { x: number; z: number; on: boolean }>();
    let cut = false;
    ride(who, seed, choice, false, (_, st) => {
      const jumped = st.end.cut !== cut; // the cut itself: the picture is black
      cut = st.end.cut;
      for (const p of [...st.folk, st.gerrit, st.man]) {
        const b = was.get(p);
        was.set(p, { x: p.x, z: p.z, on: p.on });
        if (!b?.on || jumped) continue;
        if (!p.on) expect(p.x).toBeGreaterThan(DOOR.x + 2);
        expect(Math.hypot(p.x - b.x, p.z - b.z) * 30).toBeLessThan(9.5);
        if (p.x > DOOR.x - 0.3 && p.x < DOOR.x + 1) expect(Math.abs(p.z - DOOR.z)).toBeLessThan(0.5);
      }
    });
  }
});

test("at the question the man has your handlebars and Gerrit stands in sight; then he runs back to his house", () => {
  const s = createBike();
  const st = createStage(false);
  Object.assign(s, { status: "play", z: STREET.dilemmaZ + 25, v: 5, nextBomb: 999 });
  const step = () => (stepBike(s, { left: false, right: false, bell: false }, 1 / 30), stepStage(st, s, 1 / 30));
  while (s.status !== "dilemma") step();
  // he is there when he is spoken of, and you do not ride through him
  expect(Math.hypot(st.man.x - s.x, st.man.z - s.z)).toBeLessThan(1.7);
  for (let i = 0; i < 60; i++) step();
  expect(st.man.doing).toBe("hold");
  expect(Math.hypot(st.man.x - s.x, st.man.z - s.z)).toBeGreaterThan(0.5);
  expect(st.close).toBe(1);
  expect(st.gerrit.doing).toBe("wave");
  expect(st.riders[0].down).toBeGreaterThan(0.95);
  resolveDilemma(s, "zoeken");
  while ((s as BikeSim).status !== "done") step();
  expect(Math.hypot(st.man.x - DIG.x, st.man.z - DIG.z)).toBeLessThan(6);
  expect(st.close).toBe(0);
});

test("the last pictures take as long on a slow phone as on a fast one, and nothing falls in them", () => {
  for (const along of [[0, 1, 2, 3], [0, 2]]) {
    const [slow, fast] = [1 / 30, 1 / 144].map((dt) => {
      const e = endOf("groep", along, false, true);
      while (!e.st.end.text) e.step(dt);
      expect(e.s.bombs).toHaveLength(0);
      return e.st;
    });
    expect(Math.abs(slow.end.text - fast.end.text)).toBeLessThan(0.35);
    expect(Math.hypot(slow.gerrit.x - fast.gerrit.x, slow.gerrit.z - fast.gerrit.z)).toBeLessThan(1);
  }
});

test("less motion: straight to the last picture; a tap: straight to the text", () => {
  for (const [choice, along] of [["groep", [0, 1, 2, 3]], ["groep", []], ["zoeken", [0]]] as const) {
    const { s, st } = endOf(choice, [...along]);
    settle(st, s);
    expect(st.end.text).toBeGreaterThan(0);
    expect(st.end.t).toBeGreaterThan(st.end.text + 1.4);
    expect(darkness(st.end)).toBe(0);
  }
  const { st } = endOf("groep", [0]);
  readNow(st.end);
  expect(st.end.text).toBeGreaterThan(0);
});
