import { describe, expect, it } from "vitest";
import { KAARTJE } from "@/data/kaartje";
import { ECHOES, OUTCOMES } from "@/game/choices";
import { SIDES } from "@/data/sides";
import { FACTS } from "@/data/sources";
import { SPOREN } from "@/data/sporen";

const side = SIDES.find((s) => s.id === 15)!;

describe("the card at the Kindervoeding (side story 15)", () => {
  it("has a quiet consequence for each way out, and each way is a stored outcome", () => {
    for (const v of OUTCOMES["side15.kaartje"]) {
      expect(KAARTJE.options[v].title.length, v).toBeGreaterThan(5);
      expect(KAARTJE.after[v].length, v).toBeGreaterThanOrEqual(3);
    }
    expect(Object.keys(KAARTJE.options).sort()).toEqual([...OUTCOMES["side15.kaartje"]].sort());
  });

  it("says the hard thing once, plainly, in either story (one sentence about the food coming back up)", () => {
    for (const v of OUTCOMES["side15.kaartje"]) {
      const text = KAARTJE.after[v].join(" ");
      expect((text.match(/weer uit/g) ?? []).length, v).toBe(1);
    }
  });

  it("has no failure: both choices lead to the newspaper, and each echoes in the epilogue", () => {
    expect(side.puzzle!.kind).toBe("kaartje");
    for (const v of OUTCOMES["side15.kaartje"]) {
      expect(ECHOES.some((e) => e.when.flag === "side15.kaartje" && e.when.is === v && e.slot === "epilogue"), v).toBe(true);
      expect(side.mirror!.story({ "side15.kaartje": v }).headline.length, v).toBeGreaterThan(10);
    }
  });

  it("opens beside the Markt, after the evening at the station, and stands on its sources", () => {
    expect(side.side!.after).toBe(5);
    expect(side.mirror!.notice.fact).toBe("bonera.kaartje");
    for (const id of Object.keys(FACTS).filter((k) => k.startsWith("bonera."))) expect(FACTS[id as keyof typeof FACTS].source.length, id).toBeGreaterThan(20);
    expect(SPOREN.some((s) => s.chapter === 15 && s.dispute === "hongerwinter")).toBe(true);
  });

  it("names the invented parts as invented", () => {
    expect(side.puzzle!.intro).toMatch(/verzonnen/);
    expect(side.mirror!.notice.body).toMatch(/verzonnen/);
  });
});
