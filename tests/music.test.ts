import { describe, expect, it } from "vitest";
import { existsSync, statSync } from "node:fs";
import { LAYERED_TASKS, PLACE_TRACK, TRACKS, sceneCue, trackSrc, type TrackId } from "@/data/music";
import { PLACES } from "@/data/places";
import { createRoof, roofDanger } from "@/components/rooftop/sim";
import { canalDanger, createSim } from "@/components/canal/sim";
import { bikeDanger, createBike } from "@/components/bike/sim";
import { TUNING } from "@/game/tuning";

const file = (src: string) => `public${src}`;

describe("music files", () => {
  it("every track and the sting exist and stay small", () => {
    for (const id of Object.keys(TRACKS) as TrackId[]) {
      expect(existsSync(file(trackSrc(id))), id).toBe(true);
      expect(statSync(file(trackSrc(id))).size, id).toBeLessThan(1_200_000);
    }
    expect(statSync("public/audio/klaar.m4a").size).toBeLessThan(80_000);
  });

  it("loops are long and leave room for their crossfade", () => {
    for (const [id, t] of Object.entries(TRACKS)) {
      if (!t.loop) continue;
      expect(t.loop.end - t.loop.start, id).toBeGreaterThan(55);
      expect(t.loop.start - t.loop.xf / 2, id).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("which music plays where", () => {
  it("every chapter and side story has its variant", () => {
    for (const p of PLACES) expect(PLACE_TRACK[p.id], `${p.id} ${p.title}`).toBeDefined();
  });

  it("the minigames with danger are layered and have a key for the tension layer", () => {
    for (const p of PLACES.filter((p) => LAYERED_TASKS.includes(p.task))) {
      const cue = sceneCue("task", p.id, p.task);
      expect(cue.layered, p.title).toBe(true);
      expect(TRACKS[cue.track].root, p.title).toBeGreaterThan(0);
    }
  });

  it("follows the screens", () => {
    expect(sceneCue("title", 1).track).toBe("kaart");
    expect(sceneCue("map", 3).track).toBe("kaart");
    expect(sceneCue("dossier", 1).track).toBe("sintjan");
    expect(sceneCue("task", 3, "witness")).toMatchObject({ track: "oosthaven", layered: false });
    expect(sceneCue("mirror", 3, "witness", true).track).toBe("oosthaven");
    expect(sceneCue("epilogue", 5).track).toBe("epiloog");
    expect(sceneCue("dossier", 13).track).toBe("oosthaven");
    // under reading the music stays below the level of a minigame
    expect(sceneCue("dossier", 2).level).toBeLessThan(sceneCue("task", 2, "rooftop").level);
  });
});

describe("danger for the music", () => {
  it("rooftop: calm before the start, full when caught", () => {
    const s = createRoof();
    expect(roofDanger(s)).toBe(0);
    s.status = "play";
    const d = roofDanger(s);
    expect(d).toBeGreaterThanOrEqual(0);
    expect(d).toBeLessThanOrEqual(1);
    s.lit = true;
    expect(roofDanger(s)).toBeGreaterThanOrEqual(0.7);
    s.status = "caught";
    expect(roofDanger(s)).toBe(1);
  });

  it("canal: quiet outside the guards' stretches, tense when alerted", () => {
    const s = createSim();
    s.status = "play";
    expect(canalDanger(s)).toBe(0);
    s.z = -40;
    s.beam = { x: 30, z: -40 };
    expect(canalDanger(s)).toBeLessThan(0.5);
    s.alertUntil = s.t + 2;
    expect(canalDanger(s)).toBeGreaterThanOrEqual(0.85);
  });

  it("bicycle: never fully calm in the raid, peaks when a bomb is about to fall close", () => {
    const s = createBike();
    s.status = "play";
    expect(bikeDanger(s)).toBeCloseTo(TUNING.music.raidFloor);
    s.bombs.push({ x: s.x, z: s.z - 2, at: s.t + 0.1 });
    expect(bikeDanger(s)).toBeGreaterThan(0.9);
  });
});
