import { afterEach, describe, expect, it } from "vitest";
import { applyAssist } from "@/game/assist";
import { roofStars } from "@/game/stars";
import { ROOF, playRoof, type RoofRoute } from "./players";

/**
 * Over de daken as a promise: whoever looks, listens and picks a way gets across; running on, or running and waiting by
 * turns without looking, does not; and no way over the roofs is the best one for everybody.
 */
const RUNS = 28;
const ROUTES: RoofRoute[] = ["nok", "kant", "goot"];
const many = (who: string, route: RoofRoute = "kant", kees = false) => {
  const runs = Array.from({ length: RUNS }, (_, i) => playRoof(ROOF[who], i, { route, kees }));
  const share = (o: string) => runs.filter((r) => r.outcome === o).length / RUNS;
  const mean = (value: (r: (typeof runs)[0]) => number) => runs.reduce((n, r) => n + value(r), 0) / RUNS;
  return { unseen: share("ongezien"), late: share("telaat"), stars: mean((r) => roofStars(r.outcome)), time: mean((r) => r.time) };
};
const done = new Map<string, ReturnType<typeof many>>();
const played = (who: string, route: RoofRoute = "kant", kees = false) => {
  const key = `${who} ${route} ${kees}`;
  if (!done.has(key)) done.set(key, many(who, route, kees));
  return done.get(key)!;
};

afterEach(() => applyAssist(false));

describe("Over de daken, for players of different skill", () => {
  it("running on, or running and waiting by turns without looking, never stays unseen", () => {
    for (const who of ["tikker", "wachter"]) for (const route of ROUTES) expect(played(who, route).unseen, `${who}, ${route}`).toBeLessThan(0.05);
  });

  it("a beginner who looks gets there in time, on every way", () => {
    for (const route of ROUTES) {
      expect(played("beginner", route).late, route).toBeLessThan(0.15);
      expect(played("beginner", route).stars, route).toBeGreaterThan(2.4);
    }
  });

  it("someone who is good at it mostly stays unseen", () => {
    expect(Math.max(...ROUTES.map((r) => played("goed", r).unseen))).toBeGreaterThan(0.6);
  });

  it("every way is the best one for somebody: most stars, and when that is equal the quickest", () => {
    const best = ["beginner", "dromer", "goed", "durfal"].map((who) =>
      ROUTES.map((route) => ({ route, ...played(who, route) })).sort((a, b) => (Math.abs(a.stars - b.stars) > 0.02 ? b.stars - a.stars : a.time - b.time))[0].route);
    expect(new Set(best), best.join(", ")).toEqual(new Set(ROUTES));
  });

  it("lasts between one and two minutes", () => {
    for (const who of ["beginner", "goed"]) for (const route of ROUTES) {
      expect(played(who, route).time, `${who}, ${route}`).toBeGreaterThan(45);
      expect(played(who, route).time, `${who}, ${route}`).toBeLessThan(115);
    }
  });

  it("with Kees it is no worse", () => {
    const mean = (kees: boolean) => ROUTES.reduce((n, r) => n + played("gemiddeld", r, kees).stars, 0) / 3;
    expect(mean(true)).toBeGreaterThan(mean(false) - 0.12);
  }, 60_000); // many runs: on a busy machine more than the usual 20 seconds

  it("the help mode helps", () => {
    const before = ROUTES.reduce((n, r) => n + played("beginner", r).unseen, 0);
    applyAssist(true);
    expect(ROUTES.reduce((n, r) => n + many("beginner", r).unseen, 0)).toBeGreaterThan(before);
  });
});
