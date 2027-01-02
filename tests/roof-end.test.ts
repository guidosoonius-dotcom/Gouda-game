import { expect, test } from "vitest";
import { ALLEY, SKYLIGHT, darkness, endView, knock, lightX, pressing, readNow, settle, stepEnd, underDoor, type EndEvent } from "@/components/rooftop/arrive";
import { GUTTER, RIDGE_Z, height, roofAt } from "@/components/rooftop/layout";
import { FINISH, createRoof, place, stepRoof, type RoofOutcome, type RoofSim } from "@/components/rooftop/sim";
import { TUNING } from "@/game/tuning";

const E = TUNING.rooftop.end;
const LANES = [0.1, 1.6, 3.3, GUTTER];

/** A run set down just before its end, on the ridge or `dz` metres below it. */
function run(outcome: RoofOutcome, kees = false, dz = 0.1): RoofSim {
  const s = createRoof(kees);
  place(s, FINISH - 1, dz);
  Object.assign(s, { status: "play", t: 3, raid: 5, caught: outcome === "gezien" ? 1 : 0, timeLeft: outcome === "telaat" ? 0.2 : 40 });
  for (let i = 0; i < 600 && s.status !== "done"; i++) stepRoof(s, { ahead: outcome === "telaat" ? 0 : 1, side: 0 }, 1 / 60);
  expect(s.outcome).toBe(outcome);
  return s;
}
/** Plays the last pictures until the text is due. */
function play(s: RoofSim, dt = 1 / 60, each?: (s: RoofSim) => void) {
  const heard: EndEvent[] = [];
  for (let t = 0; t < 20 && !s.end?.text; t += dt) {
    heard.push(...stepEnd(s, dt));
    each?.(s);
  }
  return heard;
}
const count = (heard: EndEvent[], what: EndEvent) => heard.filter((e) => e === what).length;

test("every ending gets to its text, and soon enough, wherever the run ended", () => {
  for (const [outcome, kind, within] of [["ongezien", "raam", 8.5], ["gezien", "klep", 7.5], ["telaat", "steeg", 5]] as const) {
    for (const kees of [false, true]) {
      for (const dz of LANES) {
        const s = run(outcome, kees, dz), what = `${kind}, Kees ${kees}, ${dz} m below the ridge`;
        play(s);
        expect(s.end!.kind).toBe(kind);
        expect(s.end!.age, what).toBeGreaterThan(2.5);
        expect(s.end!.age, what).toBeLessThan(within);
      }
    }
  }
});

test("three taps, the press stops, the curtain goes, and then the light", () => {
  const s = run("ongezien", true);
  let shown = 0;
  const heard = play(s, 1 / 60, (r) => {
    const e = r.end!;
    // the lamp shows only behind the curtain, and never goes back on
    if (e.t < E.curtain) expect(e.curtain).toBe(0);
    if (e.curtain > 0.95 && e.lamp > 0.95) shown += 1 / 60;
    if (e.t > E.lamp + 0.2) expect(e.lamp).toBe(0);
    if (e.t > E.hush) expect(pressing(e)).toBe(1);
    // nobody looks for you: by the time you tap the light has gone away
    if (e.t > E.taps[0]) expect(SKYLIGHT.x - lightX(1, r)).toBeGreaterThan(12);
    expect(e.who.every((w) => w.on)).toBe(true);
  });
  expect(shown).toBeGreaterThan(1.3);
  expect(count(heard, "tap")).toBe(3);
  expect(count(heard, "press")).toBeGreaterThan(1);
  expect(heard.slice(heard.lastIndexOf("tap") + 1)).toEqual(expect.arrayContaining(["curtain", "lamp"]));
  expect(heard.indexOf("curtain")).toBeLessThan(heard.indexOf("lamp"));
  // on their knees on either side of the glass, looking at each other, the hand on it at each tap
  const { who } = s.end!;
  expect(who.map((w) => w.knee)).toEqual([1, 1]);
  expect(who[0].x - SKYLIGHT.x).toBeGreaterThan(SKYLIGHT.w / 2);
  expect(SKYLIGHT.x - who[1].x).toBeGreaterThan(SKYLIGHT.w / 2);
  expect(Math.sin(who[0].yaw)).toBeLessThan(-0.95);
  expect(Math.sin(who[1].yaw)).toBeGreaterThan(0.95);
  expect(knock({ ...s.end!, t: E.taps[1] })).toBe(0);
  expect(knock({ ...s.end!, t: E.taps[0] - 0.5 })).toBe(1);
});

test("nobody kneels before they are at the glass", () => {
  for (const dz of LANES) {
    play(run("ongezien", true, dz), 1 / 60, (r) => {
      for (const [i, w] of r.end!.who.entries()) if (w.knee > 0) expect(Math.hypot(w.x - (SKYLIGHT.x + (i ? -0.98 : 1)), w.z - RIDGE_Z - SKYLIGHT.down), `from ${dz}`).toBeLessThan(0.3);
    });
  }
});

test("seen: everybody is inside before the light gets there, and the casement is shut", () => {
  for (const kees of [false, true]) {
    for (const from of [70, 118]) {
      const s = run("gezien", kees);
      s.lights[1].x = from;
      const heard = play(s, 1 / 60, (r) => {
        const e = r.end!;
        if (e.t > E.lift && e.who.some((w) => w.on)) expect(lightX(1, r)).toBeLessThan(SKYLIGHT.x - 4);
        if (e.who.some((w) => w.on && w.hang > 0.2)) expect(e.casement).toBeGreaterThan(0.6);
      });
      expect(s.end!.who.some((w) => w.on)).toBe(false);
      expect(s.end!.casement).toBe(0);
      expect(count(heard, "climb")).toBe(kees ? 2 : 1);
      expect(count(heard, "shut")).toBe(1);
      expect(lightX(1, s)).toBeGreaterThan(SKYLIGHT.x - 3);
    }
  }
});

test("too late: black between the roofs and the alley, six blows, and somebody comes", () => {
  const s = run("telaat", true);
  let blackest = 0;
  const heard = play(s, 1 / 60, (r) => {
    const e = r.end!;
    if (Math.abs(e.t - E.cut) < 1 / 60) blackest = darkness(r);
    if (e.cut) for (const w of e.who) expect(Math.abs(w.x - ALLEY.x)).toBeLessThan(ALLEY.w / 2 - 0.2);
  });
  expect(blackest).toBe(1);
  expect(darkness(s)).toBe(0);
  expect(count(heard, "bang")).toBe(E.bangs.length);
  expect(heard.at(-1)).toBe("stir");
  expect(underDoor(s.end)).toBe(1);
  expect(endView(s.end!).k).toBe(1);
});

test("nobody jumps, hovers or goes through the glass on the way to it", () => {
  for (const outcome of ["ongezien", "gezien"] as const) {
    for (const dz of LANES) {
      const was = new Map<object, { x: number; z: number; yaw: number }>();
      play(run(outcome, true, dz), 1 / 60, (r) => {
        for (const w of r.end!.who) {
          const b = was.get(w);
          was.set(w, { x: w.x, z: w.z, yaw: w.yaw });
          if (!w.on || w.hang > 0) continue;
          const what = `${outcome} from ${dz} at ${w.x.toFixed(2)}, ${(w.z - RIDGE_Z).toFixed(2)}`;
          expect(Math.abs(w.y - height(w.x, w.z)), what).toBeLessThan(0.3);
          // not over the glass, only round it
          const over = Math.abs(w.x - SKYLIGHT.x) < SKYLIGHT.w / 2 && Math.abs(w.z - RIDGE_Z - SKYLIGHT.down) < SKYLIGHT.l / 2;
          expect(over, what).toBe(false);
          if (!b) continue;
          expect(Math.hypot(w.x - b.x, w.z - b.z) * 60, what).toBeLessThan(6.5);
          expect(Math.abs(Math.atan2(Math.sin(w.yaw - b.yaw), Math.cos(w.yaw - b.yaw))) * 60, what).toBeLessThan(32);
        }
      });
    }
  }
});

test("the last pictures take as long at 30 as at 144 pictures a second", () => {
  for (const outcome of ["ongezien", "gezien", "telaat"] as const) {
    const [slow, fast] = [30, 144].map((rate) => {
      const s = run(outcome, true);
      const heard = play(s, 1 / rate);
      return { age: s.end!.age, heard: heard.join(), beam: s.end!.beam };
    });
    expect(Math.abs(slow.age - fast.age)).toBeLessThan(0.15);
    expect(slow.heard).toBe(fast.heard);
    expect(Math.abs(slow.beam - fast.beam)).toBeLessThan(0.8);
  }
});

test("a tap brings the text at once, less motion goes straight to the last picture, and a new run starts clean", () => {
  const tapped = run("ongezien");
  stepEnd(tapped, 1 / 60);
  readNow(tapped);
  expect(tapped.end!.text).toBeGreaterThan(0);
  for (const outcome of ["ongezien", "gezien", "telaat"] as const) {
    const s = run(outcome, true);
    settle(s);
    expect(s.end!.text).toBeGreaterThan(0);
    expect(s.end!.t).toBeGreaterThan(3);
    expect(darkness(s)).toBe(0);
  }
  expect(createRoof(false).end).toBeNull();
});

test("the camera never looks from inside the roof", () => {
  for (const outcome of ["ongezien", "gezien"] as const) {
    play(run(outcome, true), 1 / 30, (r) => {
      const { from } = endView(r.end!);
      expect(from[1]).toBeGreaterThan(roofAt(from[0], from[2] - RIDGE_Z) + 0.5);
    });
  }
});
