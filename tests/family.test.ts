import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { HOME_IN_MAY, INTERLUDES, LETTERS, lettersFor, pendingInterlude } from "@/data/family";
import { FACTS } from "@/data/sources";
import { ECHOES, OUTCOMES } from "@/game/choices";
import { heroText } from "@/game/hero";

const everyone: Record<string, string>[] = [{}, { hero: "meisje" }, { "ch2.bert": "onderduik" }, { "ch2.bert": "duitsland", hero: "meisje" }];

describe("the family at the Gouwe", () => {
  it("has a scene before the first evening, after each evening and after the epilogue, each with a picture", () => {
    expect(INTERLUDES.map((i) => i.after)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    for (const i of INTERLUDES) expect(existsSync(`public${i.image}`), i.image).toBe(true);
  });

  it("stands every scene in 1940-45 on a fact from the register", () => {
    for (const i of INTERLUDES.filter((x) => x.after >= 1 && x.after <= 5)) {
      expect(i.fact, i.id).toBeDefined();
      expect(FACTS[i.fact!], i.id).toBeDefined();
    }
  });

  it("asks about Bert once, with the stored values, and both answers come back later", () => {
    const asks = INTERLUDES.filter((i) => i.choice);
    expect(asks).toHaveLength(1);
    expect(asks[0].choice!.options.map((o) => o.value).sort()).toEqual([...OUTCOMES["ch2.bert"]].sort());
    for (const v of OUTCOMES["ch2.bert"]) {
      expect(ECHOES.some((e) => e.when.flag === "ch2.bert" && e.when.is === v && e.slot === "epilogue"), v).toBe(true);
    }
  });

  it("never lets Bert die for a choice the player made", () => {
    const fate = ECHOES.filter((e) => e.when.flag === "ch2.bert" && e.slot === "epilogue").map((e) => e.text).join(" ");
    expect(fate).not.toMatch(/dood|gestorven|omgekomen|kwam niet terug/i);
  });

  it("reads right for boys, girls and both answers: no braces left in scenes, letters or May", () => {
    for (const f of everyone) {
      for (const i of INTERLUDES) for (const l of [...i.lines(f), i.quote ?? ""]) expect(heroText(l, f), i.id).not.toMatch(/[{}|]/);
      for (const [id, l] of Object.entries(LETTERS)) for (const t of [...l.lines(f), l.note(f)]) expect(heroText(t, f), id).not.toMatch(/[{}|]/);
      for (const t of HOME_IN_MAY) expect(heroText(t, f)).not.toMatch(/[{}|]/);
    }
  });

  it("shows each scene once, in order, only after its chapter, and hands over the letters", () => {
    expect(pendingInterlude([], [])!.id).toBe("proloog");
    expect(pendingInterlude([], ["proloog"])).toBeUndefined();
    expect(pendingInterlude([1, 2], ["proloog"])!.id).toBe("thuis-1");
    expect(pendingInterlude([1, 2], ["proloog", "thuis-1"])!.id).toBe("thuis-2");
    expect(pendingInterlude([1, 2, 3, 4, 5, 6], INTERLUDES.slice(0, 6).map((i) => i.id))!.id).toBe("slot");
    expect(lettersFor([1, 2])).toEqual([]);
    expect(lettersFor([1, 2, 3, 4, 5])).toEqual(["bert", "vader", "rie"]);
  });
});
