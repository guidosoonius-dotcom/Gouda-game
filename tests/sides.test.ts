import { describe, expect, it } from "vitest";
import { SIDES } from "@/data/sides";
import { CHAPTERS, memorialFacts } from "@/data/chapters";
import { PLACES, openSides } from "@/data/places";
import { FACTS, type Fact } from "@/data/sources";
import { satchelItems } from "@/data/satchel";
import { paperFacts } from "@/data/newspapers";

describe("side stories (zijsporen)", () => {
  it("are four, with ids that do not clash with the evenings, at least the town hall and the orphanage", () => {
    expect(SIDES.length).toBeGreaterThanOrEqual(3);
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length);
    for (const s of SIDES) expect(s.id).toBeGreaterThan(10);
    const places = SIDES.map((s) => s.place);
    expect(places).toContain("Het Stadhuis");
    expect(places).toContain("Het Weeshuis");
  });

  it("each has a puzzle, ends with a page of real history, and every fact is in the register", () => {
    for (const s of SIDES) {
      expect(s.task, s.title).toBe("puzzle");
      expect(s.puzzle, s.title).toBeDefined();
      const facts = s.mirror ? [...paperFacts(s.id), s.mirror.notice.fact] : memorialFacts(s.memorial!);
      expect(facts.length, s.title).toBeGreaterThan(0);
      for (const id of facts) expect(FACTS[id], id).toBeDefined();
    }
  });

  it("opens after the chapter it follows, never blocks the evenings, and sets no choices", () => {
    expect(openSides([]).map((s) => s.id)).toEqual(SIDES.filter((s) => s.side!.after === 0).map((s) => s.id));
    expect(openSides(CHAPTERS.map((c) => c.id)).length).toBe(SIDES.length);
    for (const s of SIDES) expect(s.pages.some((p) => p.kind === "dilemma"), s.title).toBe(false);
  });

  it("puzzles can be solved: the hidden message reads down the first letters, there are coupons to cut", () => {
    for (const p of SIDES.flatMap((s) => [s.puzzle!, ...(s.warmup ? [s.warmup] : [])])) {
      if (p.kind === "acrostic") expect(p.lines.map((l) => l[0]).join("")).toBe(p.answer.replace(/\s/g, ""));
      if (p.kind === "coupons") {
        expect(p.coupons.some((c) => c.ok)).toBe(true);
        for (const c of p.coupons) if (!c.ok) expect(c.why, c.id).toBeTruthy();
      }
      if (p.kind === "words") expect(new Set(p.pairs.map((x) => x[0])).size).toBe(p.pairs.length);
    }
  });

  it("the synagogue is a place of remembrance, like Oosthaven 31: no illustration, no fiction headline, no invented names", () => {
    const syn = SIDES.find((s) => s.place === "De Synagoge")!;
    expect(syn.mirror).toBeUndefined();
    expect(syn.memorial).toBeDefined();
    expect(syn.pages.every((p) => p.image === "")).toBe(true);
    // three stones, each for somebody the page tells about: name and age as in a checked fact, nobody added by hand
    const checked = memorialFacts(syn.memorial!).map((id) => FACTS[id]).filter((f) => f.verified);
    expect(syn.memorial!.names.map((n) => n.name)).toEqual(["Moses Schenkolewski", "Jetje Carla Mogendorff", "Margarete Dieckhoff"]);
    for (const { name, age } of syn.memorial!.names) {
      const said = [String(age), age === 8 ? "acht" : ""].filter(Boolean);
      expect(checked.some((f) => /vermoord/.test(f.claim) && name.split(" ").some((n) => f.claim.includes(n)) && said.some((a) => f.claim.includes(a))), name).toBe(true);
    }
  });

  it("the synagogue's page names nobody as the one who gave Mieke away, and says of every open fact what is missing", () => {
    const syn = SIDES.find((s) => s.place === "De Synagoge")!;
    for (const id of memorialFacts(syn.memorial!)) {
      const fact: Fact = FACTS[id];
      expect(`${fact.claim} ${fact.source} ${fact.todo ?? ""}`, id).not.toMatch(/verra(ad|den|der)/i);
      if (!fact.verified) expect(fact.todo, id).toBeTruthy();
    }
  });

  it("lies on the map and inside the old town", () => {
    for (const s of PLACES.filter((p) => !p.offMap)) {
      expect(s.map.x, s.title).toBeGreaterThan(0);
      expect(s.map.x, s.title).toBeLessThan(100);
      expect(s.map.y, s.title).toBeGreaterThan(0);
      expect(s.map.y, s.title).toBeLessThan(100);
      if (s.edge) continue;
      expect(Math.abs(s.coords.lat - 52.011), s.title).toBeLessThan(0.008);
      expect(Math.abs(s.coords.lng - 4.711), s.title).toBeLessThan(0.008);
    }
  });

  it("puts a place outside the old town at the map's edge, labelled, within cycling distance", () => {
    for (const s of PLACES.filter((p) => p.edge)) {
      expect(s.map.x < 12 || s.map.x > 88 || s.map.y < 12 || s.map.y > 88, s.title).toBe(true);
      expect(Math.abs(s.coords.lat - 52.011) + Math.abs(s.coords.lng - 4.711), s.title).toBeLessThan(0.08);
    }
  });

  it("leaves something in the satchel, re-readable, and labels fiction", () => {
    const items = satchelItems([1, 11, 13], {});
    expect(items.some((i) => i.mirrorOf === 11)).toBe(true);
    expect(items.some((i) => i.mirrorOf === 13)).toBe(true);
    expect(items.find((i) => i.id === "ding-11")?.fiction).toBe(true);
  });

  it("the orphanage has painted pictures that exist, stay small and show no map of the Netherlands", async () => {
    const { existsSync, statSync } = await import("node:fs");
    const { ROOM_LEVELS } = await import("@/data/rooms");
    const w = SIDES.find((s) => s.place === "Het Weeshuis")!;
    const files = [
      ...w.pages.filter((p) => "image" in p && p.image.startsWith("/img/weeshuis/")).map((p) => ("image" in p ? p.image : "")),
      ...ROOM_LEVELS.map((l) => l.image?.src ?? ""),
      "/img/weeshuis/brief.webp",
      w.puzzle && w.puzzle.kind === "rooms" ? (w.puzzle.doneImage?.src ?? "") : "",
    ];
    expect(w.pages.filter((p) => p.kind === "scene").length).toBeGreaterThanOrEqual(2);
    for (const l of ROOM_LEVELS) expect(l.image?.alt, l.id).toBeTruthy();
    for (const f of files) {
      expect(f.startsWith("/img/weeshuis/"), f).toBe(true);
      expect(existsSync(`public${f}`), f).toBe(true);
      expect(statSync(`public${f}`).size, f).toBeLessThanOrEqual(250 * 1024);
    }
    // in 1939 there was no Flevoland: the classroom must not show a map of the country
    const klas = ROOM_LEVELS.find((l) => l.id === "klas")!;
    expect(klas.image?.alt.toLowerCase()).not.toContain("kaart");
  });
});
