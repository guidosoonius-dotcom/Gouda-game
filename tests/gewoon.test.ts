import { describe, expect, it } from "vitest";
import { canSail, DIRS, fastest, finished, inIrons, isTack, MARKS, sail, start, zeilStars } from "@/game/zeil";
import { fewestTrades, ruilStars, start as ruilStart, stuck, trade, TRADERS, won } from "@/game/ruil";

describe("Zeilweek 1942", () => {
  it("never sails straight into the wind", () => {
    const b = start();
    expect(canSail(b, { dx: 0, dy: -1 })).toBe(false);
    expect(sail(b, { dx: 0, dy: -1 })).toBe(b);
    expect(inIrons({ dx: 1, dy: -1 })).toBe(false);
  });

  it("charges an extra move for going about", () => {
    expect(isTack({ dx: 1, dy: -1 }, { dx: -1, dy: -1 })).toBe(true);
    expect(isTack({ dx: 1, dy: 0 }, { dx: -1, dy: -1 })).toBe(false);
    let b = sail(start(), { dx: 1, dy: -1 });
    b = sail(b, { dx: -1, dy: -1 });
    expect(b.cost).toBe(3);
    expect(b.tacks).toBe(1);
  });

  it("can be sailed round both buoys and back, and a greedy bot gets there", () => {
    const best = fastest();
    expect(Number.isFinite(best)).toBe(true);
    expect(best).toBeGreaterThan(8);
    // a bot that always steps toward the next mark, allowed to go about, still finishes
    let b = start();
    for (let i = 0; i < 200 && !finished(b); i++) {
      const m = MARKS[b.next];
      const options = DIRS.filter((d) => canSail(b, d)).map((d) => ({ d, n: sail(b, d) }));
      const dist = (x: number, y: number) => Math.max(Math.abs(m.x - x), Math.abs(m.y - y)) + (y > m.y ? 0.5 : 0);
      options.sort((p, q) => dist(p.n.x, p.n.y) - dist(q.n.x, q.n.y) + (Math.random() - 0.5) * 0.4);
      b = options[0].n;
    }
    expect(finished(b)).toBe(true);
    expect(b.cost).toBeGreaterThanOrEqual(best);
    expect(zeilStars(best)).toBe(3);
    expect(zeilStars(best + 10)).toBe(1);
  });
});

describe("Zondag op het veld", () => {
  it("leads from the marbles to a lace in a few trades", () => {
    const n = fewestTrades();
    expect(n).toBe(5);
    let s = ruilStart();
    for (const id of ["henk", "kapper", "buurvrouw", "fournituren", "zadelmaker"]) s = trade(s, id);
    expect(won(s)).toBe(true);
    expect(ruilStars(s.trades)).toBe(3);
  });

  it("has dead ends that need a fresh start, but never blocks for good", () => {
    let s = trade(ruilStart(), "opa");
    s = trade(s, "spaarder");
    expect(stuck(s)).toBe(true);
    expect(stuck(ruilStart())).toBe(false);
    // trading twice with one person does nothing
    const once = trade(ruilStart(), "henk");
    expect(trade(once, "henk")).toBe(once);
    expect(ruilStars(7)).toBe(2);
    expect(ruilStars(9)).toBe(1);
  });

  it("gives every trader a clue and something to give", () => {
    for (const t of TRADERS) {
      expect(t.says.length).toBeGreaterThan(20);
      expect(t.wants).not.toBe(t.gives);
    }
  });
});

describe("Gewoon leven", async () => {
  const { existsSync } = await import("node:fs");
  const { GEWOON } = await import("@/data/gewoon");
  const { FACTS } = await import("@/data/sources");
  const { ROUTE } = await import("@/data/route");

  it("tells every story with facts from the register and a picture that exists", () => {
    expect(new Set(GEWOON.map((g) => g.id)).size).toBe(GEWOON.length);
    for (const g of GEWOON) {
      if (g.image) expect(existsSync(`public${g.image.src}`), g.image.src).toBe(true);
      expect(g.facts.length, g.id).toBeGreaterThan(0);
      for (const id of g.facts) expect(FACTS[id], id).toBeDefined();
      // the intro and the question claim nothing of their own
      expect(/\d/.test(g.intro + (g.question ?? "")), g.id).toBe(false);
      expect(g.sources.length).toBeGreaterThan(5);
    }
  });

  it("tells a grey story without a verdict: always with a question", () => {
    const grey = GEWOON.filter((g) => g.grey);
    expect(grey.length).toBeGreaterThan(0);
    for (const g of grey) expect(g.question?.endsWith("?"), g.id).toBe(true);
  });

  it("shows up on the walk where the route passes, each story once", () => {
    const onWalk = ROUTE.flatMap((s) => s.leg?.gewoon ?? []);
    expect(new Set(onWalk).size).toBe(onWalk.length);
    expect(onWalk.length).toBeGreaterThanOrEqual(3);
  });
});
