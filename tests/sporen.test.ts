import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { SPOREN } from "@/data/sporen";
import { PLACES } from "@/data/places";
import { FACTS } from "@/data/sources";
import { haversine } from "@/lib/geo";

describe("sporen (things to look at on location)", () => {
  it("each has a chapter, a look-assignment, facts from the register and a picture that exists", () => {
    expect(new Set(SPOREN.map((s) => s.id)).size).toBe(SPOREN.length);
    for (const s of SPOREN) {
      expect(PLACES.some((c) => c.id === s.chapter), s.id).toBe(true);
      expect(s.look.length, s.id).toBeGreaterThan(10);
      expect(s.facts.length, s.id).toBeGreaterThan(0);
      for (const f of s.facts) expect(FACTS[f], `${s.id}: ${f}`).toBeDefined();
      // an illustration that exists, or a real photograph on record (its file comes from `npm run archive`)
      expect(!!s.image || !!s.photo, `${s.id} has no picture`).toBe(true);
      if (s.image) expect(existsSync(`public${s.image.src}`), s.image.src).toBe(true);
      if (s.image) expect(s.image.alt, s.id).toBeTruthy();
    }
  });

  it("lie in the centre of Gouda, within a short walk of their chapter", () => {
    for (const s of SPOREN) {
      const chapter = PLACES.find((c) => c.id === s.chapter)!;
      expect(haversine(s.coords, { lat: 52.0116, lng: 4.7104 }), s.id).toBeLessThan(1500);
      expect(haversine(s.coords, chapter.coords), s.id).toBeLessThan(400);
    }
  });

  it("make no claims of their own: no digits (years, counts) outside the facts", () => {
    for (const s of SPOREN) expect(/\d{3,}/.test(s.intro + s.look), s.id).toBe(false);
  });

  it("group by theme, and a dispute names at least two sources and what is settled", async () => {
    const { DISPUTES } = await import("@/data/disputes");
    const { sporenByTheme } = await import("@/data/sporen");
    const groups = sporenByTheme();
    expect(groups.reduce((n, g) => n + g.items.length, 0)).toBe(SPOREN.length);
    // short groups: no theme empty, none longer than half the list
    for (const g of groups) expect(g.items.length, g.theme.id).toBeGreaterThan(0);
    for (const g of groups) expect(g.items.length, g.theme.id).toBeLessThanOrEqual(Math.ceil(SPOREN.length / 2));
    for (const s of SPOREN) if (s.dispute) expect(DISPUTES[s.dispute], s.id).toBeDefined();
    for (const [id, d] of Object.entries(DISPUTES)) {
      expect(d.voices.length, id).toBeGreaterThanOrEqual(2);
      expect(new Set(d.voices.map((v) => v.who)).size, id).toBe(d.voices.length);
      for (const f of d.settled) expect(FACTS[f], `${id}: ${f}`).toBeDefined();
    }
  });

  it("keep Oosthaven 31 quiet: no count, no stamp, and only there (chapter 3)", async () => {
    const { COUNTED } = await import("@/data/sporen");
    const quiet = SPOREN.filter((s) => s.quiet);
    expect(quiet.map((s) => s.chapter)).toEqual([3]);
    expect(COUNTED.length).toBe(SPOREN.length - quiet.length);
  });

  it("name everyone behind their facts, each once and in short", async () => {
    const { sourcesLine } = await import("@/data/makers");
    const { GEWOON } = await import("@/data/gewoon");
    for (const s of [...SPOREN, ...GEWOON]) {
      const line = sourcesLine(s.facts);
      expect(line, s.id).toMatch(/^Bron(nen)?: /);
      const names = line.replace(/^Bron(nen)?: /, "").split(", ");
      expect(new Set(names).size, line).toBe(names.length);
      expect(line, s.id).not.toMatch(/ via |Historische Vereniging/);
    }
  });

  it("a teaser under a newspaper makes no claims of its own", () => {
    for (const s of SPOREN) if (s.teaser) expect(/\d{3,}/.test(s.teaser.text + s.teaser.label), s.id).toBe(false);
  });
});
