import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { CHAPTERS } from "@/data/chapters";
import { FACTS, type Fact } from "@/data/sources";
import { voicesOf } from "@/data/refs";
import { DISPUTES } from "@/data/disputes";
import { ARCHIVE } from "@/data/archive";
import { PAPERS, fullWidth, paperFacts } from "@/data/newspapers";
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

  it("never leaves half a newspaper row empty: a long article takes both columns, and so does one that is left alone", () => {
    const rows = (...wide: boolean[]) => fullWidth(wide.map((w) => ({ wide: w })));
    expect(rows(false)).toEqual([true]);
    expect(rows(false, false)).toEqual([false, false]);
    expect(rows(false, false, false)).toEqual([false, false, true]);
    expect(rows(true, false)).toEqual([true, true]);
    expect(rows(false, true, false, false)).toEqual([true, true, false, false]);
  });

  it("calls a fact checked only when two reliable sources say it that do not lean on one another", () => {
    for (const [id, f] of Object.entries(FACTS) as [string, Fact][]) {
      if (f.verified) {
        expect(f.source.startsWith("nog te bepalen"), id).toBe(false);
        // not counted: Wikipedia, a catalogue entry, a page nobody opened, and a second text by the same maker (`voice`)
        expect(voicesOf(f.refs ?? []).size, id).toBeGreaterThanOrEqual(2);
        expect(f.todo, `${id}: nothing left to look up`).toBeUndefined();
      } else expect(f.todo, `${id}: says what is still missing`).toBeTruthy();
    }
  });

  it("says that something is settled only when it is checked, wherever sources disagree", () => {
    const { bevrijding, oosthaven, namen, bank, hongerwinter, water, soldaten, zesnovember, nobelstraat } = DISPUTES;
    for (const d of [bevrijding, oosthaven, namen, bank, hongerwinter, water, soldaten, zesnovember, nobelstraat]) for (const id of d.settled) expect(FACTS[id].verified, id).toBe(true);
    for (const a of Object.values(PAPERS).flat()) if (a.dispute) expect(DISPUTES[a.dispute], a.headline).toBeDefined();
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
    const { facts, names, namesFact } = ch3.memorial!;
    if ([...facts, namesFact!].some((id) => !FACTS[id].verified)) expect(names).toEqual([]);
  });

  it("remembers the people of Oosthaven 31 by name: real people, each once, and nobody lost by accident", () => {
    const { names } = CHAPTERS.find((c) => c.id === 3)!.memorial!;
    // 56 stones of 2013 and 8 of 2020 (docs/research/feitencontrole.md): change this number only with two sources
    expect(names.length).toBe(64);
    expect(new Set(names.map((n) => n.name)).size).toBe(names.length);
    for (const { name, age } of names) {
      expect(name).toMatch(/^\p{Lu}[\p{L}\- ]+$/u);
      expect(age, name).toBeGreaterThanOrEqual(20);
      expect(age, name).toBeLessThan(100);
    }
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
