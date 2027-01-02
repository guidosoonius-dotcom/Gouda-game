import { describe, expect, it } from "vitest";
import { ALLEYS, BIRDS, LADDER, START, TILES, WIDE } from "@/components/rooftop/course";
import { BLOCKS, GUTTER, HOUSES, RIDGE_Z, height, houseAt } from "@/components/rooftop/layout";
import { createRoof, place, stepRoof, type RoofEvent, type RoofInput, type RoofSim } from "@/components/rooftop/sim";
import { TUNING } from "@/game/tuning";

const T = TUNING.rooftop;
const DT = 1 / 60;
const STILL: RoofInput = { ahead: 0, side: 0 };
const SNEAK: RoofInput = { ahead: 0.4, side: 0 };
const RUN: RoofInput = { ahead: 1, side: 0 };
/** Puts the courier somewhere, with the lights and the patrol far away unless the test is about them. */
function put(x: number, dz: number, o: { kees?: boolean; alone?: boolean } = {}) {
  const s = createRoof(!!o.kees, 0);
  s.status = "play";
  place(s, x, dz);
  if (o.alone !== false) {
    s.lights.length = 0;
    s.patrol.x = 1e5;
  }
  return s;
}
function go(s: RoofSim, input: RoofInput | ((s: RoofSim) => RoofInput), seconds: number, each?: (s: RoofSim) => boolean | void) {
  const heard: RoofEvent[] = [];
  for (let t = 0; t < seconds && s.status === "play"; t += DT) {
    heard.push(...stepRoof(s, typeof input === "function" ? input(s) : input, DT));
    if (each?.(s)) break;
  }
  return heard;
}
const dz = (s: RoofSim) => s.z - RIDGE_Z;
const has = (events: RoofEvent[], type: RoofEvent["type"]) => events.some((e) => e.type === type);

describe("one thumb", () => {
  it("a small pull sneaks, low and slow", () => {
    const s = put(5, 0);
    go(s, SNEAK, 1.5);
    expect(s.me.walk.speed).toBeGreaterThan(0.9);
    expect(s.me.walk.speed).toBeLessThan(1.7);
    expect(s.me.walk.low).toBeGreaterThan(0.8);
  });

  it("a long pull runs, upright", () => {
    const s = put(0.5, 0);
    go(s, RUN, 1.9);
    expect(s.me.walk.speed).toBeGreaterThan(4);
    expect(s.me.walk.low).toBeLessThan(0.15);
  });

  it("letting go stops within a second and ducks", () => {
    const s = put(0.5, 0);
    go(s, RUN, 1.8);
    go(s, STILL, 1);
    expect(s.me.walk.speed).toBeLessThan(0.15);
    expect(s.me.walk.low).toBeGreaterThan(0.85);
  });

  it("the ridge is the fastest way, then the tiles, then the gutter", () => {
    const far = [0, 1.2, GUTTER].map((d) => {
      const s = put(83.2, d);
      s.tiles.fill(2);
      go(s, RUN, 2.2);
      return s.x;
    });
    expect(far[0]).toBeGreaterThan(far[1] + 0.8);
    expect(far[1]).toBeGreaterThan(far[2] + 0.8);
  });

  it("to the side you go down the roof as far as the gutter, and up as far as the ridge", () => {
    const s = put(24.9, 0);
    s.tiles.fill(2);
    go(s, { ahead: 0, side: 0.5 }, 9);
    expect(dz(s)).toBeCloseTo(GUTTER, 1);
    go(s, { ahead: 0, side: -1 }, 9);
    expect(dz(s)).toBeLessThan(0.15);
  });

  it("back is possible, slowly, and not over the edge of the town", () => {
    const s = put(3, 0);
    go(s, { ahead: -1, side: 0 }, 1.4);
    expect(s.x).toBeLessThan(2.6);
    expect(s.me.walk.speed).toBeLessThan(1.5);
    go(s, { ahead: -1, side: 0 }, 12);
    expect(s.x).toBeGreaterThan(-3);
    expect(height(s.x, s.z)).toBeGreaterThan(0);
  });
});

describe("what is in the way", () => {
  it("nobody walks through a dormer or a chimney, however hard they push", () => {
    for (const b of BLOCKS.filter((q) => q.d0 > 0 && q.x1 - q.x0 > 1 && q.x0 > 1 && q.x1 < 110)) {
      for (const d of [b.d0 + 0.1, (b.d0 + b.d1) / 2, b.d1 - 0.1]) {
        const from = Math.max(b.x0 - 3, HOUSES[houseAt((b.x0 + b.x1) / 2)].x0 + 0.5);
        if (BLOCKS.some((q) => q !== b && from > q.x0 - 0.4 && from < q.x1 + 0.4 && d > q.d0 - 0.4 && d < q.d1 + 0.4)) continue;
        const s = put(from, d);
        s.tiles.fill(2);
        go(s, { ahead: 0.55, side: 0 }, 7, () => {
          const inside = s.x > b.x0 - 0.1 && s.x < b.x1 + 0.1 && dz(s) > b.d0 - 0.1 && dz(s) < b.d1 + 0.1;
          expect(inside, `dormer at ${b.x0.toFixed(1)}, from ${d.toFixed(1)}: ${s.x.toFixed(2)}, ${dz(s).toFixed(2)}`).toBe(false);
          return s.x > b.x1 + 0.2;
        });
        // and nobody gets stuck either
        expect(s.x, `past the dormer at ${b.x0.toFixed(1)}, from ${d.toFixed(1)}`).toBeGreaterThan(b.x1);
      }
    }
  });
});

describe("alleys", () => {
  it("who runs at one jumps it, from every height where it can be done", () => {
    ALLEYS.forEach((a, i) => {
      if (i === WIDE) return;
      for (const d of [0, 1, 2, 3, 4, GUTTER]) {
        const rise = height(a.to + 0.3, RIDGE_Z + d) - height(a.from - 0.3, RIDGE_Z + d);
        if (rise > T.jump.up) continue;
        const s = put(a.from - 5, d);
        s.tiles.fill(2);
        const heard = go(s, RUN, 8, () => s.x > a.to + 1.2 && s.me.doing === "ground");
        expect(has(heard, "jump"), `alley ${i} at ${d}`).toBe(true);
        expect(has(heard, "land"), `alley ${i} at ${d}`).toBe(true);
        expect(s.x, `alley ${i} at ${d}`).toBeGreaterThan(a.to);
      }
    });
  });

  it("who sneaks to one stops at the edge, and can still jump from there", () => {
    const a = ALLEYS[0];
    const s = put(a.from - 3, 0);
    go(s, SNEAK, 6);
    expect(s.x).toBeGreaterThan(a.from - 1.4);
    expect(s.x).toBeLessThan(a.from);
    expect(s.me.walk.speed).toBeLessThan(0.15);
    const heard = go(s, RUN, 3);
    expect(has(heard, "jump")).toBe(true);
    expect(s.x).toBeGreaterThan(a.to);
  });

  it("stops you where the other side is too high, and says so", () => {
    const a = ALLEYS[2];
    const s = put(a.from - 5, 4.2);
    go(s, RUN, 4);
    expect(s.x).toBeLessThan(a.from);
    expect(s.stop).toBe("high");
    // higher up the roof you get over
    go(s, { ahead: 0.1, side: -1 }, 3);
    go(s, { ahead: -1, side: 0 }, 1);
    go(s, RUN, 4);
    expect(s.x).toBeGreaterThan(a.to);
  });

  it("is never a dead end: who pulls toward the ridge there gets up, past dormers and all", () => {
    ALLEYS.forEach((a, i) => {
      for (const d of [0.6, 1.4, 2.2, 3, 3.7, 4.4, GUTTER]) {
        for (const input of [{ ahead: 0.7, side: -0.7 }, { ahead: 0.3, side: -0.3 }, { ahead: 0, side: -1 }]) {
          const s = put(a.from - 1.2, d);
          s.tiles.fill(2);
          go(s, input, 12, () => s.x > a.to || dz(s) < 0.3);
          expect(s.x > a.to || dz(s) < 0.3, `alley ${i} from ${d}, ${JSON.stringify(input)}: ${s.x.toFixed(2)}, ${dz(s).toFixed(2)}`).toBe(true);
        }
      }
    });
  });

  it("lets go in mid-air: you come down and lie still", () => {
    const a = ALLEYS[1];
    const s = put(a.from - 5, 0);
    go(s, RUN, 4, () => s.me.doing === "air");
    go(s, STILL, 2.5);
    expect(s.me.doing).toBe("ground");
    expect(s.x).toBeGreaterThan(a.to);
    expect(s.me.walk.speed).toBeLessThan(0.15);
  });

  const hang = (kees: boolean) => {
    const a = ALLEYS[WIDE];
    const s = put(58, 0.3, { kees });
    // with Kees: he goes first, so wait for him
    if (kees) go(s, STILL, 14, () => s.kees!.across);
    let up = 0;
    const heard = go(s, RUN, 9, () => {
      if (s.me.doing === "hang") up += DT;
      return up > 0 && s.me.doing === "ground";
    });
    expect(has(heard, "catch")).toBe(true);
    expect(s.x).toBeGreaterThan(a.to);
    return up;
  };
  it("the widest one: your hands just reach it; alone that takes two seconds, with Kees's hand half", () => {
    expect(hang(false)).toBeGreaterThan(2);
    expect(hang(true)).toBeLessThan(1.5);
  });

  it("the widest one: over the ladder it is quiet, and beside it you stop", () => {
    const a = ALLEYS[WIDE];
    const s = put(a.from - 2, LADDER.dz + 0.3);
    let loud = 0;
    go(s, SNEAK, 9, () => ((loud = Math.max(loud, s.noise)), s.x > a.to + 0.6));
    expect(s.x).toBeGreaterThan(a.to + 0.5);
    expect(loud).toBeLessThan(0.15);
    const t = put(a.from - 2, 3.6);
    go(t, RUN, 4);
    expect(t.x).toBeLessThan(a.from);
    expect(t.stop).toBe("wide");
  });
});

describe("noise", () => {
  it("running on and on can be heard, sneaking cannot", () => {
    const loudest = (input: RoofInput) => {
      const s = put(73.6, 1);
      s.tiles.fill(2);
      let n = 0;
      go(s, input, 3.4, () => void (n = Math.max(n, s.noise)));
      return n;
    };
    expect(loudest(RUN)).toBeGreaterThan(T.noise.heard);
    expect(loudest(SNEAK)).toBeLessThan(0.15);
  });

  it("a short run stays under it", () => {
    const s = put(2, 0);
    let n = 0;
    go(s, RUN, 1.1, () => void (n = Math.max(n, s.noise)));
    go(s, STILL, 1, () => void (n = Math.max(n, s.noise)));
    expect(n).toBeLessThan(T.noise.heard);
  });

  it("who runs over a loose tile slips, who sneaks only hears it creak", () => {
    const tile = TILES[1];
    const fast = put(tile.x - 1, tile.dz + 0.05);
    fast.me.walk.vx = 3.6;
    let loud = 0;
    expect(has(go(fast, RUN, 1, () => void (loud = Math.max(loud, fast.noise))), "slip")).toBe(true);
    expect(loud).toBeGreaterThan(T.noise.heard);
    go(fast, STILL, 3);
    expect(fast.me.doing).toBe("ground");
    expect(dz(fast)).toBeGreaterThan(tile.dz + 0.4);
    const slow = put(tile.x - 1, tile.dz + 0.05);
    const heard = go(slow, SNEAK, 2.5);
    expect(has(heard, "slip")).toBe(false);
    expect(has(heard, "tile")).toBe(true);
  });

  it("pigeons fly up for who runs, not for who sneaks past", () => {
    const b = BIRDS[0];
    const fast = put(b.x - 5, 0);
    expect(has(go(fast, RUN, 1.6), "birds")).toBe(true);
    const slow = put(b.x - 2, 1.2);
    expect(has(go(slow, SNEAK, 4, () => slow.x > b.x + 1.5), "birds")).toBe(false);
    expect(slow.x).toBeGreaterThan(b.x + 1.4);
  });

  it("noise brings the light; in the street the boots stop", () => {
    const s = put(21, 0.9, { alone: false });
    s.lights[0].x = 34;
    s.noise = 0.9;
    expect(has(go(s, STILL, 0.2), "heard")).toBe(true);
    go(s, STILL, 2.2);
    expect(Math.abs(s.lights[0].x - s.x)).toBeLessThan(3.5);
    const t = put(36, GUTTER, { alone: false });
    t.patrol.x = 37;
    t.noise = 0.5;
    expect(has(go(t, STILL, 0.2), "halt")).toBe(true);
    expect(has(go(t, STILL, 2), "shine")).toBe(true);
  });
});

describe("being seen", () => {
  /** Holds the light on the courier. */
  const held = (s: RoofSim) => void Object.assign(s.lights[s.x > 66 ? 1 : 0], { x: s.x, mode: "lock", v: 0 });

  it("is not the end at once: there is time to get out of the light", () => {
    const s = put(83.9, 0, { alone: false });
    s.tiles.fill(2);
    held(s);
    go(s, { ahead: 0, side: 0.01 }, 0.1, held);
    go(s, { ahead: 0.16, side: 0 }, 0.7, held);
    expect(s.caught).toBe(0);
    expect(s.seen).toBeGreaterThan(0.25);
    go(s, { ahead: 0, side: 1 }, 1.5);
    go(s, STILL, 3.5);
    expect(s.caught).toBe(0);
    expect(s.seen).toBeLessThan(0.3);
  });

  it("who ducks and does not move at all is not sure to be somebody", () => {
    const s = put(30, 0, { alone: false });
    go(s, STILL, 20, held);
    expect(s.caught).toBe(0);
    expect(s.seen).toBeGreaterThan(0.3);
  });

  it("counts after a while, and then there is a moment to hide", () => {
    const s = put(30, 0, { alone: false });
    const heard = go(s, { ahead: -0.3, side: 0 }, 9, (q) => (held(q), q.caught > 0));
    expect(has(heard, "seen")).toBe(true);
    go(s, STILL, T.seen.grace - 0.2, held);
    expect(s.caught).toBe(1);
  });

  it("three times and the roofs are no longer safe: the alley, never stuck", () => {
    const s = put(30, 0, { alone: false });
    go(s, { ahead: 0, side: 0.3 }, 90, (q) => {
      held(q);
      if (q.z - RIDGE_Z > 0.6) place(q, 30, 0);
    });
    expect(s.status).toBe("done");
    expect(s.outcome).toBe("telaat");
    expect(s.timeLeft).toBeGreaterThan(5);
  });
});

describe("the end", () => {
  const last = (input: RoofInput | ((s: RoofSim) => RoofInput), caught = 0) => {
    const s = put(T.raid.from - 1.5, 0.1);
    s.tiles.fill(2);
    s.birds.fill(true);
    s.caught = caught;
    return [s, go(s, input, 40)] as const;
  };
  it("the van turns into the street; who runs is in time, who sneaks is not", () => {
    const [fast, heard] = last(RUN);
    expect(has(heard, "raid")).toBe(true);
    expect(fast.outcome).toBe("ongezien");
    const [seen] = last(RUN, 1);
    expect(seen.outcome).toBe("gezien");
    const [slow] = last((s) => (s.me.walk.x > ALLEYS[4].from - 3 && s.x < ALLEYS[4].to ? RUN : SNEAK));
    expect(slow.outcome).toBe("telaat");
    expect(slow.timeLeft).toBeGreaterThan(0);
  });

  it("doing nothing: the clock strikes eight", () => {
    const s = put(0.4, 3.6);
    while (s.status === "play") stepRoof(s, STILL, 0.05);
    expect(s.outcome).toBe("telaat");
    expect(s.t).toBeCloseTo(T.time, 0);
  });

  it("Willem's key starts two roofs further", () => {
    expect(createRoof(false, 1).x - createRoof(false, 0).x).toBeCloseTo(START[1] - START[0], 5);
  });
});

describe("Kees", () => {
  const ride = (input: RoofInput, each: (s: RoofSim) => void, x = 0.4, lane = 0) => {
    const s = put(x, lane, { kees: true });
    s.tiles.fill(2);
    s.birds.fill(true);
    go(s, input, input === RUN ? 60 : 150, each);
    return s;
  };
  const apart = (s: RoofSim) => {
    const [a, b] = [s.me.walk, s.kees!.me.walk];
    return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  };

  it("goes ahead of you over every alley, and is there at the end", () => {
    let far = 0;
    const lead: number[] = [];
    const s = ride(RUN, (q) => {
      const k = q.kees!;
      if (q.x < 52 || q.x > 82) far = Math.max(far, Math.abs(q.x - k.me.walk.x));
      if (q.x < 50 && q.me.walk.speed > 3) lead.push(k.me.walk.x - q.x);
      const y = height(k.me.walk.x, k.me.walk.z);
      if (k.me.doing === "ground" && !k.me.leaping) expect(y, `Kees at ${k.me.walk.x.toFixed(1)}`).toBeGreaterThan(0);
    });
    expect(s.status).toBe("done");
    expect(far).toBeLessThan(7);
    lead.sort((a, b) => a - b);
    expect(lead[Math.floor(lead.length / 4)]).toBeGreaterThan(1.2);
    expect(Math.abs(s.x - s.kees!.me.walk.x)).toBeLessThan(5);
  });

  it("never stands in you, hanging at the widest alley included", () => {
    for (const [input, from] of [[RUN, 0.4], [RUN, 60], [RUN, 66], [{ ahead: 0.45, side: 0 }, 30], [RUN, 90]] as [RoofInput, number][]) {
      let near = 9, at = 0;
      ride(input, (q) => void (apart(q) < near && ((near = apart(q)), (at = q.x))), from);
      expect(near, `from ${from}, at ${at.toFixed(1)}`).toBeGreaterThan(0.5);
    }
  });

  it("at the widest alley he goes first: whoever is at the edge too soon waits for him", () => {
    const s = put(66, 0, { kees: true });
    let waited = 0;
    go(s, RUN, 9, (q) => {
      if (q.stop === "kees") waited += DT;
      if (q.me.doing === "hang") expect(q.kees!.across).toBe(true);
      return q.x > ALLEYS[WIDE].to + 0.5;
    });
    expect(s.x).toBeGreaterThan(ALLEYS[WIDE].to + 0.4);
    expect(waited).toBeGreaterThan(0.3);
    expect(waited).toBeLessThan(4);
  });

  it("waits when you wait or turn back, and ducks when you duck", () => {
    const s = put(76.2, 0.6, { kees: true });
    go(s, RUN, 2);
    go(s, STILL, 2.4);
    expect(s.kees!.me.walk.low).toBeGreaterThan(0.8);
    expect(s.kees!.me.walk.speed).toBeLessThan(0.2);
    const there = s.kees!.me.walk.x;
    go(s, { ahead: -0.5, side: 0 }, 1.5);
    expect(Math.abs(s.kees!.me.walk.x - there)).toBeLessThan(0.4);
  });

  it("his steps count too, but he knows these roofs: no pigeon and no tile wakes up because of him", () => {
    const loud = (kees: boolean) => {
      const s = put(76.2, 0.6, { kees });
      s.tiles.fill(2);
      s.birds.fill(true);
      let n = 0;
      go(s, RUN, 2, () => void (n = Math.max(n, s.noise)));
      return n;
    };
    expect(loud(true)).toBeGreaterThan(loud(false) + 0.05);
    const s = put(17, 1, { kees: true });
    const heard = go(s, SNEAK, 9, (q) => q.kees!.me.walk.x > 23.6);
    expect(s.kees!.me.walk.x).toBeGreaterThan(23.6);
    expect(heard.filter((e) => "kees" in e && e.kees && e.type !== "step")).toEqual([]);
  });
});
