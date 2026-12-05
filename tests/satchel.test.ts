import { describe, expect, it } from "vitest";
import { existsSync, statSync } from "node:fs";
import { LOOKS, lookSrc, satchelItems } from "@/data/satchel";
import { CHAPTERS } from "@/data/chapters";
import { SIDES } from "@/data/sides";
import { SPOREN } from "@/data/sporen";
import { GEWOON } from "@/data/gewoon";

describe("the satchel's drawings", () => {
  it("every look has a small drawing", () => {
    for (const look of [...LOOKS, "tas"]) {
      const file = `public/img/tas/${look}.webp`;
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size, file).toBeLessThan(250 * 1024);
    }
  });
  it("everything that can end up in the satchel has one of them", () => {
    const all = [...CHAPTERS.map((c) => c.id), ...SIDES.map((s) => s.id), 6];
    const items = satchelItems(all, { "ch1.pass": "glazen" });
    expect(items.length).toBeGreaterThan(10);
    for (const it of items) expect(existsSync(`public${lookSrc(it.look)}`), it.id).toBe(true);
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
  });
});

describe("the marks on the map", () => {
  it("every spoor and gewoon story has a place on the map", () => {
    for (const p of [...SPOREN, ...GEWOON]) {
      expect(p.map.x, p.id).toBeGreaterThanOrEqual(2);
      expect(p.map.x, p.id).toBeLessThanOrEqual(98);
      expect(p.map.y, p.id).toBeGreaterThanOrEqual(2);
      expect(p.map.y, p.id).toBeLessThanOrEqual(98);
    }
  });
});
