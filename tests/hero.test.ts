import { describe, expect, it } from "vitest";
import { heroOf, heroText } from "@/game/hero";
import { PLACES } from "@/data/places";
import { OUTCOMES } from "@/game/choices";

describe("boy or girl", () => {
  it("picks the words that go with the player, the boy's words when nothing was chosen", () => {
    const t = "‘Lees hem goed, {jongen|meisje}.’ {Hij|Zij} knikt.";
    expect(heroText(t, {})).toBe("‘Lees hem goed, jongen.’ Hij knikt.");
    expect(heroText(t, { hero: "jongen" })).toBe("‘Lees hem goed, jongen.’ Hij knikt.");
    expect(heroText(t, { hero: "meisje" })).toBe("‘Lees hem goed, meisje.’ Zij knikt.");
    expect(heroOf({ hero: "meisje" })).toBe("meisje");
    expect(heroText("Geen accolades hier.", { hero: "meisje" })).toBe("Geen accolades hier.");
  });

  it("leaves no braces in any newspaper story, for either player", () => {
    for (const p of PLACES) {
      if (!p.mirror) continue;
      const variants: Record<string, string>[] = [{}];
      for (const [id, values] of Object.entries(OUTCOMES)) for (const v of values) variants.push({ [id]: v });
      for (const hero of ["jongen", "meisje"])
        for (const f of variants) {
          const s = p.mirror.story({ ...f, hero });
          expect(heroText(s.headline + s.body, { hero }), p.title).not.toMatch(/[{}|]/);
        }
    }
  });
});
