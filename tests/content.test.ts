import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { CHAPTERS } from "@/data/chapters";
import { FACTS } from "@/data/sources";
import { ARCHIVE } from "@/data/archive";
import { PAPERS, paperFacts } from "@/data/newspapers";
import { CHOICES, OUTCOMES } from "@/game/choices";
import { LEVELS, canPlace, initPieces, isPacked, dims } from "@/components/packing/levels";

describe("history rules", () => {
  it("every fact shown in a mirror exists in the sources register", () => {
    for (const ch of CHAPTERS) {
      if (!ch.mirror) continue;
      expect(PAPERS[ch.id]?.length, ch.title).toBeGreaterThan(0);
      for (const id of [...paperFacts(ch.id), ch.mirror.notice.fact]) expect(FACTS[id], id).toBeDefined();
    }
  });

  it("a newspaper's own lines claim nothing: no years or numbers outside the facts", () => {
    for (const [id, articles] of Object.entries(PAPERS)) {
      for (const a of articles) {
        const own = [a.headline, a.deck ?? "", ...a.paras.map((p) => (typeof p === "string" ? "" : p.say))].join(" ");
        expect(/\d/.test(own), `${id}: ${a.headline}`).toBe(false);
        if (a.drawing) {
          expect(a.drawing.alt.startsWith("Tekening"), a.headline).toBe(true);
          expect(existsSync(`public${a.drawing.src}`), a.drawing.src).toBe(true);
        }
        if (a.film) {
          // an AI-coloured photo never stands in for the original: both files must be there
          expect(a.drawing, a.headline).toBeUndefined();
          for (const f of [a.film.poster, a.film.video, `/img/archive/${a.film.original.file}`]) expect(existsSync(`public${f}`), f).toBe(true);
          expect(a.film.alt.startsWith("Ingekleurde foto"), a.headline).toBe(true);
        }
      }
    }
  });

  it("a verified fact always names a real source", () => {
    for (const [id, f] of Object.entries(FACTS)) {
      if (f.verified) expect(f.source.startsWith("nog te bepalen"), id).toBe(false);
    }
  });

  it("chapter 3 is a testimony: no dilemma, no outcome, no newspaper with a fiction headline", () => {
    const ch3 = CHAPTERS.find((c) => c.id === 3)!;
    expect(ch3.task).toBe("witness");
    expect(ch3.pages.some((p) => p.kind === "dilemma")).toBe(false);
    expect(ch3.mirror).toBeUndefined();
    expect(ch3.memorial).toBeDefined();
    expect(CHOICES.some((c) => (c.chapter as number) === 3)).toBe(false);
    expect(Object.keys(OUTCOMES).some((id) => id.startsWith("ch3"))).toBe(false);
    // no generated imagery at this place: no illustrations, only the place itself on a real
    // photograph with its credit, and only on the opening page
    expect(ch3.pages.every((p) => p.image === "")).toBe(true);
    const photos = ch3.pages.filter((p) => p.kind === "scene" && p.photo);
    expect(photos.length).toBeLessThanOrEqual(1);
    for (const p of photos) if (p.kind === "scene") expect(Object.values(ARCHIVE).map((a) => a.file)).toContain(p.photo!.file);
    // names of victims are never invented: the list stays empty until they are verified
    for (const id of ch3.memorial!.facts) expect(FACTS[id]).toBeDefined();
    if (ch3.memorial!.facts.some((id) => !FACTS[id].verified)) expect(ch3.memorial!.names).toEqual([]);
  });
});

describe("packing puzzle", () => {
  it("each crate is exactly filled by its panels", () => {
    for (const level of LEVELS) {
      const area = level.pieces.reduce((sum, p) => sum + p.w * p.h, 0);
      expect(area, level.crate).toBe(level.cols * level.rows);
    }
  });

  it("the stored solution of each crate is valid, so Willem can always finish", () => {
    for (const level of LEVELS) {
      let pieces = initPieces(level);
      for (const def of level.pieces) {
        const piece = { ...pieces.find((p) => p.id === def.id)!, rot: def.sol.rot };
        expect(canPlace(level, pieces, piece, def.sol.col, def.sol.row), `${level.crate}/${def.id}`).toBe(true);
        pieces = pieces.map((p) => (p.id === def.id ? { ...piece, at: { col: def.sol.col, row: def.sol.row } } : p));
      }
      expect(isPacked(pieces)).toBe(true);
    }
  });

  it("rejects overlaps and panels sticking out of the crate", () => {
    const level = LEVELS[0];
    const pieces = initPieces(level);
    const a = pieces.find((p) => p.id === "a")!;
    const b = pieces.find((p) => p.id === "b")!;
    expect(canPlace(level, pieces, a, 3, 0)).toBe(false);
    const placed = pieces.map((p) => (p.id === "a" ? { ...p, at: { col: 0, row: 0 } } : p));
    expect(canPlace(level, placed, b, 1, 1)).toBe(false);
    expect(canPlace(level, placed, b, 2, 0)).toBe(true);
    expect(dims({ w: 1, h: 3, rot: true })).toEqual({ w: 3, h: 1 });
  });
});
