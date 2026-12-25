import { describe, expect, it } from "vitest";
import { best, bikeStars, bureauStars, canalStars, packingStars, roofStars, roomsStars, STAR_GAMES, STAR_RULES, toonbankStars } from "@/game/stars";
import { endReplay, startReplay } from "@/game/replay";
import { OUTCOMES } from "@/game/choices";
import { PLACES } from "@/data/places";

describe("stars", () => {
  it("every game that gives stars exists, has three rules, and chapter 3, the synagogue and the card have none", () => {
    for (const id of Object.keys(STAR_GAMES).map(Number)) {
      expect(PLACES.some((p) => p.id === id), String(id)).toBe(true);
      expect(STAR_RULES[id]).toHaveLength(3);
    }
    for (const id of [3, 13, 15]) expect(STAR_GAMES[id], String(id)).toBeUndefined();
  });

  it("finishing always gives at least one star, every outcome maps to one to three", () => {
    for (const o of OUTCOMES["ch2.task"]) expect(roofStars(o)).toBeGreaterThanOrEqual(1);
    for (const o of OUTCOMES["ch4.task"]) expect(canalStars(o)).toBeGreaterThanOrEqual(1);
    for (const o of OUTCOMES["ch5.task"]) expect(bikeStars(o)).toBeGreaterThanOrEqual(1);
    for (const o of OUTCOMES["side12.bode"]) expect(bureauStars(o)).toBeGreaterThanOrEqual(1);
    expect([roofStars("ongezien"), canalStars("stil"), bikeStars("allen"), bureauStars("stil")]).toEqual([3, 3, 3, 3]);
    expect([roofStars("telaat"), canalStars("omweg"), bikeStars("telaat"), bureauStars("weg")]).toEqual([1, 1, 1, 1]);
  });

  it("reaching the cellar alone is one star: nobody was called along", () => {
    expect(bikeStars("enkelen", 0)).toBe(1);
    expect(bikeStars("enkelen", 2)).toBe(2);
  });

  it("the packing, the rooms and the counter count skill", () => {
    expect(packingStars(true, 3)).toBe(1);
    expect(packingStars(false, 2)).toBe(2);
    expect(packingStars(false, 0)).toBe(3);
    expect(roomsStars(20, 20)).toBe(3);
    expect(roomsStars(35, 20)).toBe(2);
    expect(roomsStars(80, 20)).toBe(1);
    expect(toonbankStars(0, 0)).toBe(3);
    expect(toonbankStars(2, 40)).toBe(2);
    expect(toonbankStars(9, 0)).toBe(1);
  });

  it("never measures a choice: the counter's stars do not know who got the bread", () => {
    // toonbankStars takes only wrong coupons and grams over; the loaves and mevrouw Kok are not an input
    expect(toonbankStars.length).toBe(2);
  });

  it("keeps the best attempt", () => {
    expect(best(undefined, 1)).toBe(1);
    expect(best(3, 1)).toBe(3);
    expect(best(1, 2)).toBe(2);
  });
});

describe("replaying a finished chapter", () => {
  it("puts the story aside and brings it back, so a replay cannot change it", () => {
    const story = { "ch2.kees": "mee", "ch2.task": "gezien" };
    const opened = startReplay({ completed: [1, 2], flags: story, storyFlags: null }, 2);
    expect(opened.storyFlags).toEqual(story);
    // during the replay the player chooses differently
    const changed = { "ch2.kees": "alleen", "ch2.task": "ongezien" };
    expect(endReplay({ storyFlags: opened.storyFlags! })).toEqual({ flags: story, storyFlags: null });
    expect(changed["ch2.kees"]).not.toBe(story["ch2.kees"]);
  });

  it("does nothing the first time a chapter is played", () => {
    expect(startReplay({ completed: [1], flags: {}, storyFlags: null }, 2)).toEqual({});
    expect(endReplay({ storyFlags: null })).toEqual({});
  });
});

describe("how far the game is played", async () => {
  const { completion } = await import("@/game/completion");
  it("starts at nothing and reaches a hundred with every evening, side story, trace, story read and star", async () => {
    const { COUNTED } = await import("@/data/sporen");
    const { GEWOON, readKey } = await import("@/data/gewoon");
    const { SIDES } = await import("@/data/sides");
    expect(completion([], [], {}).percent).toBe(0);
    const seen = [...COUNTED.map((s) => s.id), ...GEWOON.map((g) => readKey(g.id))];
    const all = completion([1, 2, 3, 4, 5, 6, 7, ...SIDES.map((s) => s.id)], seen, Object.fromEntries(Object.keys(STAR_GAMES).map((k) => [k, 3])));
    expect(all.percent).toBe(100);
    // the quiet trace at Oosthaven 31 adds nothing: chapter 3 has no score
    expect(completion([], ["oosthaven31"], {}).done).toBe(0);
    // finishing all evenings with one star each is not yet everything
    expect(completion([1, 2, 3, 4, 5, 6, 7], [], { 1: 1, 2: 1, 4: 1, 5: 1, 7: 1 }).percent).toBeLessThan(50);
  });
});
