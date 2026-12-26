import { expect, test } from "vitest";
import { ALLEY, SKYLIGHT, darkness, endView, knock, lightX, pressing, readNow, settle, stepEnd, underDoor, type EndEvent } from "@/components/rooftop/arrive";
import { RIDGE_Z, roofAt } from "@/components/rooftop/layout";
import { ROOF, beamX, createRoof, stepRoof, type RoofOutcome, type RoofSim } from "@/components/rooftop/sim";
import { TUNING } from "@/game/tuning";

const E = TUNING.rooftop.end;
const last = ROOF.covers.length - 1;

/** A run set down just before its end. */
function run(outcome: RoofOutcome, kees = false): RoofSim {
  const s = createRoof(kees);
  Object.assign(s, { status: "play", t: 3, cover: last - 1, x: ROOF.covers[last] - 0.4, moving: true, crossed: true, caught: outcome === "gezien" ? 1 : 0, timeLeft: outcome === "telaat" ? 0.01 : 40 });
  for (let i = 0; i < 60 && s.status !== "done"; i++) stepRoof(s, { tap: false, hold: false }, 1 / 60);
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

test("every ending gets to its text, and soon enough", () => {
  for (const [outcome, kind, within] of [["ongezien", "raam", 6.5], ["gezien", "klep", 5], ["telaat", "steeg", 5]] as const) {
    for (const kees of [false, true]) {
      const s = run(outcome, kees);
      play(s);
      expect(s.end!.kind).toBe(kind);
      expect(s.end!.text, `${kind}, Kees ${kees}`).toBeGreaterThan(2.5);
      expect(s.end!.text, `${kind}, Kees ${kees}`).toBeLessThan(within);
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
    // nobody looks for you: the light stays far from the skylight
    if (e.t > 1) expect(Math.abs(lightX(1, r) - SKYLIGHT.x)).toBeGreaterThan(12);
    expect(e.who.every((w) => w.on)).toBe(true);
  });
  expect(shown).toBeGreaterThan(1.3);
  expect(count(heard, "tap")).toBe(3);
  expect(count(heard, "press")).toBeGreaterThan(1);
  expect(heard.slice(heard.lastIndexOf("tap") + 1)).toEqual(expect.arrayContaining(["curtain", "lamp"]));
  expect(heard.indexOf("curtain")).toBeLessThan(heard.indexOf("lamp"));
  // on their knees on either side of the glass, the hand on it at each tap
  const { who } = s.end!;
  expect(who.map((w) => w.knee)).toEqual([1, 1]);
  expect(who[0].x - SKYLIGHT.x).toBeGreaterThan(SKYLIGHT.w / 2);
  expect(SKYLIGHT.x - who[1].x).toBeGreaterThan(SKYLIGHT.w / 2);
  expect(knock({ ...s.end!, t: E.taps[1] })).toBe(0);
  expect(knock({ ...s.end!, t: E.taps[0] - 0.5 })).toBe(1);
});

test("seen: everybody is inside before the light gets there, and the casement is shut", () => {
  for (const kees of [false, true]) {
    const s = run("gezien", kees);
    const heard = play(s, 1 / 60, (r) => {
      const e = r.end!;
      const out = e.who.some((w) => w.on);
      if (out) expect(lightX(1, r)).toBeLessThan(SKYLIGHT.x - 4);
      if (e.who.some((w) => w.on && w.hang > 0.2)) expect(e.casement).toBeGreaterThan(0.6);
    });
    expect(s.end!.who.some((w) => w.on)).toBe(false);
    expect(s.end!.casement).toBe(0);
    expect(count(heard, "climb")).toBe(kees ? 2 : 1);
    expect(count(heard, "shut")).toBe(1);
    expect(lightX(1, s)).toBeGreaterThan(SKYLIGHT.x - 3);
    expect(lightX(0, s)).toBe(beamX(0, s.t));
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

test("nobody jumps, hovers or goes through the tiles on the way to the glass", () => {
  for (const outcome of ["ongezien", "gezien"] as const) {
    const was = new Map<object, { x: number; z: number; yaw: number }>();
    play(run(outcome, true), 1 / 60, (r) => {
      for (const w of r.end!.who) {
        const b = was.get(w);
        was.set(w, { x: w.x, z: w.z, yaw: w.yaw });
        if (!w.on || w.hang > 0) continue;
        expect(w.y).toBeCloseTo(roofAt(w.x, w.z - RIDGE_Z), 5);
        // not over the glass, only beside it
        if (Math.abs(w.x - SKYLIGHT.x) < SKYLIGHT.w / 2) expect(w.z - RIDGE_Z).toBeLessThan(SKYLIGHT.down - SKYLIGHT.l * 0.42);
        if (!b) continue;
        expect(Math.hypot(w.x - b.x, w.z - b.z) * 60).toBeLessThan(6.5);
        expect(Math.abs(Math.atan2(Math.sin(w.yaw - b.yaw), Math.cos(w.yaw - b.yaw))) * 60).toBeLessThan(32);
      }
    });
  }
});

test("the last pictures take as long at 30 as at 144 pictures a second", () => {
  for (const outcome of ["ongezien", "gezien", "telaat"] as const) {
    const [slow, fast] = [30, 144].map((rate) => {
      const s = run(outcome, true);
      const heard = play(s, 1 / rate);
      return { text: s.end!.text, heard: heard.join(), beam: s.end!.beam };
    });
    expect(slow.text).toBeCloseTo(fast.text, 1);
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

test("nobody is caught in mid-air: whoever jumps comes down first", () => {
  for (let seed = 0; seed < 60; seed++) {
    const s = createRoof(false);
    Object.assign(s, { status: "play", t: seed * 0.37 });
    for (let i = 0; i < 60 * 100 && s.status !== "done"; i++) {
      stepRoof(s, { tap: !s.moving || s.leap === "open", hold: false }, 1 / 60);
      if (s.status === "caught") expect(s.leap).not.toBe("air");
    }
  }
});
