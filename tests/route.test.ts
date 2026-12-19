import { describe, expect, it } from "vitest";
import { hasPaper, legMetres, ROUTE, routeMetres, stopFacts, stopPictures, straightMetres } from "@/data/route";
import { PLACES } from "@/data/places";
import { SPOREN } from "@/data/sporen";
import { FACTS } from "@/data/sources";
import { gewoonById } from "@/data/gewoon";

describe("city walk", () => {
  it("passes every place exactly once", () => {
    const ids = ROUTE.map((s) => s.place);
    expect(new Set(ids).size).toBe(ids.length);
    // a place whose address is still being checked (`offWalk`) waits for its stop
    const inTown = PLACES.filter((p) => !p.edge && !p.offWalk);
    expect([...ids].sort((a, b) => a - b)).toEqual(inTown.map((p) => p.id).sort((a, b) => a - b));
  });

  it("shows each spoor at its own place", () => {
    for (const s of ROUTE) for (const id of s.sporen) expect(SPOREN.find((x) => x.id === id)?.chapter).toBe(s.place);
    expect(ROUTE.flatMap((s) => s.sporen).sort()).toEqual(SPOREN.map((s) => s.id).sort());
  });

  it("has something real to tell at every stop", () => {
    for (const s of ROUTE) {
      const facts = stopFacts(s.place);
      expect(facts.length, `stop ${s.place}`).toBeGreaterThan(0);
      for (const id of facts) expect(FACTS[id]).toBeDefined();
    }
  });

  it("marks every picture as a photograph with credit or as an illustration", () => {
    for (const s of ROUTE)
      for (const p of stopPictures(s.place)) {
        if (p.src.startsWith("/img/archive/")) expect(p.credit).toBeTruthy();
        else expect(p.credit).toBeUndefined();
      }
  });

  it("is a walk, not a hike, with directions and tips between every two stops", () => {
    for (let i = 0; i < ROUTE.length - 1; i++) {
      const leg = ROUTE[i].leg!;
      expect(leg, `leg ${i}`).toBeDefined();
      // along the streets is never shorter than as the crow flies, and not absurdly longer
      expect(leg.metres).toBeGreaterThanOrEqual(straightMetres(i)! - 10);
      expect(leg.metres).toBeLessThan(straightMetres(i)! * 2.2 + 50);
      expect(leg.way.length).toBeGreaterThan(40);
      for (const id of leg.tips) expect(FACTS[id], id).toBeDefined();
      for (const id of leg.gewoon ?? []) expect(gewoonById(id), id).toBeDefined();
    }
    expect(ROUTE.at(-1)!.leg).toBeUndefined();
    expect(legMetres(ROUTE.length - 1)).toBeNull();
    expect(routeMetres()).toBeLessThan(4000);
    // every tip is told once
    const tips = ROUTE.flatMap((s) => s.leg?.tips ?? []);
    expect(new Set(tips).size).toBe(tips.length);
    expect(ROUTE.some((s) => hasPaper(s.place))).toBe(true);
  });
});
