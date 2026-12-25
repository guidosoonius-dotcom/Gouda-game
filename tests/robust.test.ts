import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import config from "../next.config";
import { chapterById } from "@/data/places";
import { goOnWithout } from "@/game/without";
import { useGameStore } from "@/store/useGameStore";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));
const stamps = JSON.parse(config.env!.NEXT_PUBLIC_STAMPS!) as Record<string, string>;

describe("files of the 3D scenes", () => {
  const source = ["canal", "bike", "ride", "rooftop"].flatMap((d) => files(`src/components/${d}`)).map((f) => [f, readFileSync(f, "utf8")] as const);

  it("are always asked for with the stamp of their contents, so an old copy never meets new code", () => {
    const bare = source.flatMap(([f, s]) =>
      [...s.matchAll(/(.{0,6})["`]\/(models|img)\/[^"`]*["`]/g)].filter((m) => !m[1].endsWith("asset(")).map((m) => `${f}: ${m[0]}`),
    );
    expect(bare).toEqual([]);
  });

  it("all have a stamp", () => {
    const dirs = new Set(source.flatMap(([, s]) => [...s.matchAll(/asset\(["`](\/(?:models|img\/[a-z]+|img\/\$\{from\}))\//g)].map((m) => m[1])));
    dirs.delete("/img/${from}"); // the skies: rooftop and rit, checked by name
    for (const dir of [...dirs, "/img/rooftop", "/img/rit"])
      for (const f of readdirSync(`public${dir}`)) expect(stamps[`${dir}/${f}`], `${dir}/${f}`).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe("a game that cannot be shown", () => {
  beforeEach(() => useGameStore.setState({ flags: {}, stars: {}, view: "task" }));

  it.each([
    [2, "ch2.task", "gezien"],
    [4, "ch4.task", "gezien"],
    [5, "ch5.task", "enkelen"],
    [7, "ch6.task", "opgeschreven"],
  ])("never blocks the story: chapter %i goes on with the middle outcome and without stars", (chapter, flag, middle) => {
    const task = chapterById(chapter);
    useGameStore.setState({ chapter, page: 9 });
    goOnWithout();
    const s = useGameStore.getState();
    expect(task.id).toBe(chapter);
    expect(s.flags[flag]).toBe(middle);
    expect(s.view).toBe("mirror");
    expect(s.stars).toEqual({});
  });

  it("leaves the story of the first time alone in a replay", () => {
    useGameStore.setState({ chapter: 4, page: 9, flags: { "ch4.task": "stil" } });
    goOnWithout();
    expect(useGameStore.getState().flags["ch4.task"]).toBe("stil");
  });
});
