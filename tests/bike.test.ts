import { describe, expect, it } from "vitest";
import { STREET, createBike, inEarshot, peopleBrought, peopleMissed, peopleSafe, peopleTotal, resolveDilemma, stepBike, type BikeSim } from "@/components/bike/sim";
import { around } from "@/components/bike/course";
import { bikeEnding } from "@/components/bike/endings";
import { TUNING } from "@/game/tuning";

const DT = 1 / 60;
const T = TUNING.bike;

function started(): BikeSim {
  const s = createBike();
  s.status = "play";
  return s;
}

/** A careful rider: steers round rubble, stops short of marked impacts, rings for everyone. */
function runBot(choice: "zoeken" | "groep", careful = true) {
  const s = started();
  let lastBell = -9;
  while (s.status !== "done" && s.t < 300) {
    if (s.status === "dilemma") resolveDilemma(s, choice);
    let want = 0;
    const waiting = s.groups.find((g) => (g.state === "waiting" || g.state === "scared") && g.z < s.z + 8 && g.z > s.z - 12);
    if (waiting && careful) want = waiting.x * 0.55;
    for (const r of STREET.rubble) {
      if (r.z < s.z && r.z > s.z - 9 && Math.abs(want - r.x) < r.r + 1.4) want = r.x + (r.x > 0 ? -1 : 1) * (r.r + 1.9);
    }
    const danger = careful && s.bombs.some((b) => Math.hypot(b.x - s.x, b.z - (s.z - 2.5)) < T.bombRadius + 2.2 && b.z < s.z + 1);
    const left = danger || want < s.x - 0.25;
    const right = danger || want > s.x + 0.25;
    const bell = careful && !!waiting && Math.hypot(waiting.x - s.x, waiting.z - s.z) < T.bellRange - 0.5 && s.t - lastBell > 0.6;
    if (bell) lastBell = s.t;
    stepBike(s, { left, right, bell }, DT);
  }
  return s;
}

describe("Vluchtspoor", () => {
  it("along the kerb you ride around carts, crates and rubble, and never get wedged between them", () => {
    for (const side of ["left", "right"] as const) {
      const s = started();
      let still = 0;
      let longest = 0;
      while (s.status !== "done" && s.t < 300) {
        if (s.status === "dilemma") resolveDilemma(s, "groep");
        const z = s.z;
        stepBike(s, { left: side === "left", right: side === "right", bell: false }, DT);
        for (const o of STREET.things) {
          if (o.x * s.x > 0 && s.z < o.from && s.z > o.to) expect(Math.abs(s.x), `${o.kind} at ${o.z}`).toBeLessThanOrEqual(o.edge - 0.35);
        }
        // (standing dazed after a bomb close by is part of the game)
        still = s.t >= s.dazedUntil && z - s.z < 0.3 * DT ? still + DT : 0;
        longest = Math.max(longest, still);
      }
      expect(s.z, side).toBeLessThan(STREET.shelterZ + 4);
      expect(longest, side).toBeLessThan(1);
    }
  });

  it("everyone can be brought to the shelter in time when you escort the group", () => {
    const s = runBot("groep");
    expect(s.outcome).toBe("allen");
    expect(peopleSafe(s)).toBe(peopleTotal);
    process.stderr.write(`bike bot groep: ${s.t.toFixed(0)} s, ${s.timeLeft.toFixed(0)} s to spare\n`);
  });

  it("searching the collapsed house also ends well, with Gerrit bringing the others", () => {
    const s = runBot("zoeken");
    expect(s.outcome).toBe("allen");
    expect(s.z).toBeLessThan(STREET.ruin.z + 3);
  });

  it("riding straight through without ringing leaves people behind, but never blocks the story", () => {
    const s = runBot("groep", false);
    expect(s.status).toBe("done");
    expect(s.outcome).not.toBe("allen");
  });

  it("when the raid ends before you arrive, Gerrit takes over: nobody is lost by the clock", () => {
    const s = started();
    while (s.status !== "done") stepBike(s, { left: true, right: true, bell: false }, 0.1);
    expect(s.outcome).toBe("telaat");
  });

  it("a bomb too close scatters everyone behind you, and one ring from where you stand brings them all back", () => {
    const s = started();
    s.nextBomb = 999;
    s.z = -60;
    s.groups.forEach((g, i) => Object.assign(g, { state: "following", heard: true, x: 0, z: s.z + 2.6 + i * 2.2 }));
    s.bombs.push({ x: s.x, z: s.z - 1, at: s.t + 0.05 });
    for (let i = 0; i < 10; i++) stepBike(s, { left: false, right: false, bell: false }, DT);
    expect(s.groups.every((g) => g.state === "scared")).toBe(true);
    // you must be able to see them on a narrow phone: ahead of the back wheel, near the middle of the picture, off the rubble
    for (const g of s.groups) {
      expect(g.z).toBeLessThan(s.z);
      expect(Math.abs(g.x - s.x * 0.4)).toBeLessThan(2.3);
      for (const r of STREET.rubble) expect(Math.hypot(g.x - r.x, g.z - r.z)).toBeGreaterThan(r.r + 0.5);
    }
    // the rider cannot turn round: whoever lies down must stay within reach of the bell, with time to use it
    for (let i = 0; i < T.dazed * 60; i++) stepBike(s, { left: false, right: false, bell: false }, DT);
    expect(s.groups.every((_, i) => inEarshot(s, i))).toBe(true);
    expect(peopleMissed(s)).toBe(0);
    stepBike(s, { left: false, right: false, bell: true }, DT);
    expect(s.groups.every((g) => g.state === "following")).toBe(true);
  });

  it("outside the red circle you are clear", () => {
    for (const [off, state] of [[T.bombRadius + 0.6, "following"], [T.bombRadius - 0.6, "scared"]] as const) {
      const s = started();
      s.nextBomb = 999;
      s.z = -60;
      Object.assign(s.groups[0], { state: "following", x: 0, z: s.z + 2.6 });
      s.bombs.push({ x: s.x, z: s.z - off, at: s.t + DT / 2 });
      stepBike(s, { left: true, right: true, bell: false }, DT);
      expect(s.groups[0].state, String(off)).toBe(state);
    }
  });

  it("the ending tells what happened: alone, with some, with all, or at the collapsed house", () => {
    const alone = runBot("groep", false);
    expect(peopleBrought(alone)).toBe(0);
    const titles = [bikeEnding("enkelen", false, 0), bikeEnding("enkelen", false, 3), bikeEnding("allen", false, 10), bikeEnding("allen", true, 5), bikeEnding("telaat", false, 5)].map((e) => e.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("whoever walks behind you goes around the rubble in one easy bend, and past the carts", () => {
    for (const h of STREET.rubble) {
      for (let start = -4.8; start <= 4.8; start += 0.4) {
        let x = start;
        for (let z = h.z + 5; z > h.z - 5; z -= 0.05) {
          const next = around(start, z, x);
          expect(Math.hypot(next - h.x, z - h.z)).toBeGreaterThan(h.r - 0.05);
          expect(Math.abs(next)).toBeLessThan(STREET.halfWidth);
          if (z < h.z + 5) expect(Math.abs(next - x)).toBeLessThan(0.08);
          x = next;
        }
      }
    }
    for (const o of STREET.things) expect(Math.abs(around(Math.sign(o.x) * 4.4, o.z, o.x))).toBeLessThan(o.edge);
  });

  it("rubble and people never overlap, and the dilemma comes before the collapsed house", () => {
    for (const g of STREET.groups) for (const r of STREET.rubble) expect(Math.hypot(g.x - r.x, g.z - r.z)).toBeGreaterThan(r.r + 1.5);
    expect(STREET.dilemmaZ).toBeGreaterThan(STREET.ruin.z + 20);
  });
});
