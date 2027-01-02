import { describe, expect, it } from "vitest";
import { ALLEYS, LADDER, TILES } from "@/components/rooftop/course";
import { Rings } from "@/components/rooftop/Marks";
import { createRoof, place, stepRoof, type RoofSim } from "@/components/rooftop/sim";
import { clockOf, endingOf, hudOf, lateLine, lineOf } from "@/components/rooftop/words";
import { TUNING } from "@/game/tuning";

const at = (x: number, dz: number, kees = false) => {
  const s = createRoof(kees);
  s.status = "play";
  place(s, x, dz);
  s.patrol.x = 1e5;
  return s;
};

describe("the clock", () => {
  it("runs from eight minutes to eight to curfew", () => {
    expect(clockOf(TUNING.rooftop.time)).toBe("19:52");
    expect(clockOf(TUNING.rooftop.time / 2)).toBe("19:56");
    expect(clockOf(0.01)).toBe("19:59");
    expect(clockOf(0)).toBe("20:00");
  });
});

describe("the one line on the screen", () => {
  it("begins with how to move, with Kees as well", () => {
    for (const kees of [false, true]) expect(lineOf(at(0.4, 0, kees))).toMatch(/Sleep omhoog/);
    expect(lineOf(at(4.5, 0, true))).toMatch(/^‘/);
  });
  it("never tells somebody with one button to drag or to choose a way", () => {
    for (const kees of [false, true])
      for (let x = 0.4; x < 112; x += 0.7)
        for (const dz of [0, 1.4, 3, 4.6]) {
          const s = at(x, dz, kees);
          for (const stop of [null, "edge", "high", "wide", "kees"] as const) expect(lineOf(Object.assign(s, { stop }), true), `at ${x.toFixed(1)}, ${dz}`).not.toMatch(/sleep |ga hoger|ga naar|loop |sluipen/i);
        }
    expect(lineOf(at(0.4, 0), true)).toMatch(/Houd/);
  });
  it("says first what is most urgent: seen, then the van, then the light", () => {
    const s = at(95, 0.3);
    Object.assign(s, { seen: 0.6, hide: 2, raid: 1 });
    expect(lineOf(s)).toMatch(/Gezien/);
    s.hide = 0;
    expect(lineOf(s)).toMatch(/overvalwagen/);
    s.raid = null;
    expect(lineOf(s)).toMatch(/Laat los|Stil/);
  });
  it("does not tell you to lie down while you are in the air", () => {
    const s = at(10.5, 0);
    for (let i = 0; i < 300 && s.me.doing !== "air"; i++) stepRoof(s, { ahead: 1, side: 0 }, 1 / 60);
    expect(s.me.doing).toBe("air");
    Object.assign(s, { seen: 0.6, hide: 0 });
    expect(lineOf(s)).toMatch(/zodra je landt/);
  });
  it("says why you stop at an alley", () => {
    const wide = ALLEYS[LADDER.alley];
    for (const [x, dz, kees, word] of [[12.2, 0, false, /spring/], [wide.from - 0.9, 3.5, false, /ladder/], [wide.from - 0.9, 3.5, true, /Kees/]] as const) {
      const s = at(x, dz, kees);
      for (let i = 0; i < 90; i++) stepRoof(s, { ahead: 0.45, side: 0 }, 1 / 60);
      s.noise = s.seen = 0;
      expect(s.stop, `at ${x}`).not.toBeNull();
      expect(lineOf(s)).toMatch(word);
    }
  });
  it("warns for a loose tile before you stand on it, not after it is gone", () => {
    const q = TILES[1], s = at(q.x - 2.5, q.dz);
    expect(lineOf(s)).toMatch(/pan/);
    s.tiles.fill(2);
    expect(lineOf(s)).not.toMatch(/pan/);
  });
  it("fits on two lines of a small phone", () => {
    const all = new Set<string>();
    for (const kees of [false, true])
      for (let x = 0.4; x < 118; x += 0.5) for (const dz of [0, 1.4, 3.1, 4.9]) for (const one of [false, true]) all.add(hudOf(at(x, dz, kees), one).line);
    for (const line of all) expect(line.length, line).toBeLessThanOrEqual(74);
  });
});

describe("the rings of sound", () => {
  const rings = (loud: number, heat: number) => {
    const r = new Rings();
    r.add(5, 0, loud, heat);
    r.step(0.3);
    const look = r.mesh.geometry.getAttribute("aLook");
    return { n: r.mesh.geometry.instanceCount, wide: look.getX(0) };
  };
  it("are as wide as the sound carries, and go away", () => {
    expect(rings(0.5, 0.5).wide).toBeGreaterThan(rings(0.1, 0.5).wide * 1.5);
    const r = new Rings();
    r.add(5, 0, 0.3, 0.3);
    for (let i = 0; i < 300; i++) r.step(1 / 60);
    expect(r.mesh.geometry.instanceCount).toBe(0);
  });
  it("there is never more than the one drawing holds", () => {
    const r = new Rings();
    for (let i = 0; i < 200; i++) r.add(i / 10, 0, 0.3, 0.3);
    r.step(1 / 60);
    expect(r.mesh.geometry.instanceCount).toBeLessThanOrEqual(28);
  });
});

describe("how it ended", () => {
  const over = (o: Partial<RoofSim>) => Object.assign(at(90, 0), { status: "done", ...o });
  it("says that it strikes eight only when it does", () => {
    const clock = over({ outcome: "telaat", timeLeft: 0 });
    expect(endingOf(clock).title + lateLine(clock)).toMatch(/slaat acht.*slaat acht/);
    for (const [why, word] of [[{ raid: TUNING.rooftop.raid.time + 0.1 }, /overvalwagen/], [{ caught: TUNING.rooftop.maxCaught }, /daken/]] as const) {
      const s = over({ outcome: "telaat", timeLeft: 30, ...why });
      expect(endingOf(s).title).toMatch(word);
      expect(endingOf(s).title + endingOf(s).body + lateLine(s)).not.toMatch(/slaat acht|acht uur/);
    }
  });
  it("keeps the other two apart", () => {
    expect(endingOf(over({ outcome: "ongezien" })).title).not.toBe(endingOf(over({ outcome: "gezien", caught: 1 })).title);
  });
});
