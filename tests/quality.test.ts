import { beforeEach, describe, expect, it, vi } from "vitest";
import { TUNING } from "@/game/tuning";
import { allowed, answer, notes, Probe, Quality, tooMuch, type Extra } from "@/components/canal/quality";

const G = TUNING.gfx;
const X = G.extra;

/** A phone: what the processor needs for a picture, and the graphics chip per million pixels and for the extras. */
interface Phone {
  cpu: number;
  gpu: number;
  /** Milliseconds more for level 1 and for level 2. */
  extra: [number, number];
  /** Pictures only come at whole ticks of the screen. */
  stepped?: boolean;
  hz?: number;
  /** Everything takes this much longer from this second on. */
  heat?: [number, number];
}
const FAST: Phone = { cpu: 5, gpu: 4, extra: [1.5, 4] };
const pixels = (dpr: number) => (390 * 844 * dpr * dpr) / 1e6;
const ms = (p: Phone, dpr: number, e: Extra, t = 0) => {
  const hot = p.heat && t > p.heat[0] ? p.heat[1] : 1;
  const chip = (p.gpu * pixels(dpr) + (e ? p.extra[e - 1] : 0) * (pixels(dpr) / pixels(1.5))) * hot;
  const tick = 1000 / (p.hz ?? 60);
  const need = Math.max(p.cpu * hot, chip);
  return p.stepped ? Math.ceil(need / tick - 1e-6) * tick : Math.max(tick, need);
};

function play(p: Phone, q: Quality, seconds: number, from = 0) {
  const seen: string[] = [];
  let t = from;
  while (t < from + seconds) {
    const dt = ms(p, q.dpr, q.extra, t) / 1000;
    t += dt;
    if (q.tick(dt)) seen.push(`${q.dpr}/${q.extra}`);
  }
  return { seen, fps: 1000 / ms(p, q.dpr, q.extra, t) };
}

/** What the probe finds behind the curtain: one after the other, and slower while the phone wakes up. */
function probe(p: Phone, most: Extra) {
  const q = new Probe(most);
  let spent = 0;
  for (let i = 0; q.next !== null; i++) {
    const e = q.next;
    const t = (p.cpu + p.gpu * pixels(1.5) + (e ? p.extra[e - 1] : 0)) * (1 + 1.2 * Math.exp(-i / 2));
    spent += t;
    q.took(t);
    expect(i).toBeLessThan(40);
  }
  return { level: q.level, spent };
}

describe("de extra grafische stand: wie krijgt hem", () => {
  it("gives a fast phone the glow and the mirror at once, and a slow phone hardly loses time over the question", () => {
    expect(probe(FAST, 2).level).toBe(2);
    expect(probe(FAST, 1).level).toBe(1);
    const slow = probe({ cpu: 14, gpu: 30, extra: [6, 20] }, 2);
    expect(slow.level).toBe(0);
    expect(slow.spent).toBeLessThan(200);
    // fast enough for the glow, not for the whole scene twice
    expect(probe({ cpu: 5, gpu: 6, extra: [3, 14] }, 2).level).toBe(1);
  });

  it("never asks when a scene or the settings leave nothing to ask", () => {
    expect(new Probe(0).next).toBeNull();
    expect(new Probe(0).level).toBe(0);
  });

  it("stops asking a phone that is far too slow, or that never finishes in time", () => {
    const q = new Probe(2);
    let n = 0;
    while (q.next !== null) (q.took(2000), n++);
    expect([q.level, n]).toEqual([0, 2]);
    const near = new Probe(2);
    near.took(X.plain - 1);
    for (n = 0; near.next !== null; n++) near.took(X.budget + 1);
    expect([near.level, n]).toEqual([0, X.tries * 2]);
  });
});

describe("de extra grafische stand: het tempo", () => {
  it("keeps the extras on a fast phone, and sharpens the picture on top of them", () => {
    const q = new Quality(3, 2);
    const { fps } = play(FAST, q, 40);
    expect([q.dpr, q.extra, q.failed]).toEqual([G.dprMax, 2, null]);
    expect(fps).toBeGreaterThan(58);
  });

  for (const stepped of [false, true])
    it(`takes away the mirror, or the glow too, within a few seconds when they are too heavy (${stepped ? "whole ticks" : "any pace"})`, () => {
      // the mirror costs too much, the glow does not
      const mid = new Quality(3, 2);
      play({ cpu: 6, gpu: 8, extra: [3, 18], stepped }, mid, 3);
      expect([mid.dpr, mid.extra, mid.failed]).toEqual([1.5, 1, { level: 2, lasting: true }]);
      // neither fits
      const low = new Quality(3, 2);
      play({ cpu: 6, gpu: 18, extra: [14, 30], stepped }, low, 6);
      expect([low.extra, low.failed]).toEqual([0, { level: 1, lasting: true }]);
      expect(low.dpr).toBe(1.5);
    });

  it("gives way in order when the phone grows warm: first the sharpness, then the mirror, then the glow", () => {
    const p: Phone = { ...FAST, heat: [60, 3] };
    const q = new Quality(3, 2);
    play(p, q, 60);
    expect([q.dpr, q.extra]).toEqual([2, 2]);
    const { seen, fps } = play(p, q, 40, 60);
    expect(seen.map((s) => s.split("/")[0]).slice(0, 2)).toEqual(["1.75", "1.5"]);
    expect(q.extra).toBeLessThan(2);
    // the phone is not to blame, so it may try again another day
    expect(q.failed?.lasting).toBe(false);
    expect(fps).toBeGreaterThan(G.fpsLow);
  });

  it("only lowers the sharpness when the player chose the extras", () => {
    const q = new Quality(3, 2, true);
    play({ cpu: 6, gpu: 20, extra: [6, 16] }, q, 30);
    expect([q.dpr, q.extra, q.failed]).toEqual([G.dprMin, 2, null]);
  });

  it("does what it did before on a phone without extras", () => {
    const slow = new Quality(3);
    const { fps } = play({ cpu: 8, gpu: 30, extra: [0, 0] }, slow, 30);
    expect(slow.dpr).toBe(1.25);
    expect(fps).toBeGreaterThan(G.fpsLow);
    const quick = new Quality(3);
    play(FAST, quick, 30);
    expect(quick.dpr).toBe(2);
    // a screen without so many pixels
    const plain = new Quality(1);
    play(FAST, plain, 30);
    expect(plain.dpr).toBe(1);
  });

  it("does not keep jumping between two sizes", () => {
    const q = new Quality(3, 2);
    // 1.5 fits, 1.75 does not
    const { seen } = play({ cpu: 5, gpu: 14, extra: [1, 5] }, q, 180);
    expect(seen.filter((s) => s.startsWith("1.75")).length).toBeLessThanOrEqual(2);
    expect([q.dpr, q.extra]).toEqual([1.5, 2]);
  });

  it("gives a phone that saves its battery its sharp picture back, and does not blame the extras", () => {
    const q = new Quality(3, 2);
    play({ ...FAST, hz: 30 }, q, 30);
    expect([q.dpr, q.extra, q.failed]).toEqual([1.5, 0, null]);
    // the saving ends: everything as usual again
    play(FAST, q, 30);
    expect(q.dpr).toBe(2);
  });

  it("is not thrown off by one long stall or a tab in the background", () => {
    const q = new Quality(3, 2);
    play(FAST, q, 5);
    for (let i = 0; i < 20; i++) expect(q.tick(2)).toBe(false);
    expect(q.extra).toBe(2);
  });

  it("follows the settings while a game is open", () => {
    const q = new Quality(3, 0);
    play(FAST, q, 5);
    q.set(2, true);
    expect(q.extra).toBe(2);
    play({ cpu: 6, gpu: 20, extra: [6, 16] }, q, 20);
    expect(q.extra).toBe(2);
    q.set(0, false);
    expect(q.extra).toBe(0);
  });
});

describe("de extra grafische stand: het geheugen van de telefoon", () => {
  const box = new Map<string, string>();
  beforeEach(() => {
    box.clear();
    vi.stubGlobal("localStorage", { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v) });
    vi.useFakeTimers({ now: Date.UTC(2026, 11, 26) });
    return () => (vi.unstubAllGlobals(), vi.useRealTimers());
  });

  it("knows which game has something to mirror", () => {
    expect([allowed("roof"), allowed("canal"), allowed("bike"), allowed("ride")]).toEqual([1, 2, 2, 2]);
  });

  it("does not try for a week what was too much, per game, and then once more", () => {
    tooMuch("bike", 2);
    expect([allowed("bike"), allowed("canal")]).toEqual([1, 2]);
    vi.setSystemTime(Date.UTC(2026, 11, 26 + X.again - 1));
    expect(allowed("bike")).toBe(1);
    vi.setSystemTime(Date.UTC(2026, 11, 26 + X.again));
    expect(allowed("bike")).toBe(2);
  });

  it("keeps what was only the heat to itself", () => {
    tooMuch("ride", 1, false);
    expect(allowed("ride")).toBe(0);
    expect(notes().most.ride).toBeUndefined();
  });

  it("survives rubbish and a browser that keeps nothing", () => {
    box.set("koerier-beeld", "{{");
    expect(allowed("canal")).toBe(2);
    answer("canal", 1);
    expect(notes().got?.canal).toBe(1);
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("no"); }, setItem: () => { throw new Error("no"); } });
    expect(() => (tooMuch("canal", 2), answer("canal", 2))).not.toThrow();
    expect(allowed("canal")).toBe(2);
  });
});
