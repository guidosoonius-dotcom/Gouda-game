import { describe, expect, it } from "vitest";
import { CHIMNEYS, SHEETS, TOWER, TOWERS } from "@/components/rooftop/course";
import { GUTTER, RIDGE_Z } from "@/components/rooftop/layout";
import { SHEET_Z, createLight, hears, litBy, shadeAt, stepLight, type Body, type Light } from "@/components/rooftop/light";
import { boots, createPatrol, patrolHears, stepPatrol, torchOn, vanX, type Patrol } from "@/components/rooftop/street";
import { TUNING } from "@/game/tuning";

const T = TUNING.rooftop;
const DT = 1 / 60;
const RUN = 1.74, SNEAK = 1.12, DUCK = 0.9;
/** Somebody at `dz` metres from the ridge, and how tall they make themselves. */
const at = (x: number, dz: number, tall: number): Body => ({ x, z: RIDGE_Z + dz, tall });
/** The most light that falls on them as the beam of tower `i` comes by. */
const most = (i: number, b: Body) => {
  let best = 0;
  for (let x = b.x - 12; x <= b.x + 12; x += 0.1) best = Math.max(best, litBy(i, x, b));
  return best;
};

describe("what the searchlight sees", () => {
  it("shows whoever is on the ridge, standing or ducked", () => {
    // (away from the chimneys: their shadows fall along the ridge)
    for (const x of [3, 23, 29.5, 36, 57.5, 80, 95]) for (const tall of [RUN, DUCK]) expect(most(x > 66 ? 1 : 0, at(x, 0, tall)), `at ${x}`).toBeCloseTo(1, 5);
  });

  it("passes over you just below the ridge of a steep roof", () => {
    expect(most(0, at(20, 1.9, DUCK))).toBe(0);
    expect(most(0, at(20, 1.9, SNEAK))).toBeLessThan(0.1);
    // upright the head still sticks out
    expect(most(0, at(20, 1.4, RUN))).toBeGreaterThan(0.3);
  });

  it("falls over the low roofs, almost as far as the gutter", () => {
    expect(most(0, at(36, 1.9, SNEAK))).toBeGreaterThan(0.45);
    expect(most(0, at(36, 3, RUN))).toBeGreaterThan(0.45);
    expect(most(0, at(36, GUTTER, SNEAK))).toBeLessThan(0.1);
  });

  it("leaves only the shadow of a chimney or of the washing dark on a flat roof", () => {
    expect(most(0, at(57.5, 0.1, DUCK))).toBeCloseTo(1, 5);
    // seen from the tower at 38 the shadows fall ahead of what throws them
    const shadow = (x: number, z: number, dz: number) => x + ((x - TOWERS[0].x) / (z - TOWER.z)) * (RIDGE_Z + dz - z);
    expect(most(0, at(shadow(CHIMNEYS[6], -2, 0.1), 0.1, DUCK))).toBeLessThan(0.15);
    for (const q of SHEETS) {
      expect(most(0, at(shadow(q.x, SHEET_Z, 0.2), 0.2, DUCK)), `sheet at ${q.x}`).toBeLessThan(0.1);
      expect(most(0, at(shadow(q.x, SHEET_Z, 0.2), 0.2, SNEAK)), `sheet at ${q.x}`).toBeLessThan(0.1);
    }
  });

  it("can tell where the dark begins: near the ridge of a steep roof, low on the others, nowhere on a flat one", () => {
    expect(shadeAt(20, SNEAK)).toBeGreaterThan(1.2);
    expect(shadeAt(20, SNEAK)).toBeLessThan(2.1);
    expect(shadeAt(36, SNEAK)).toBeGreaterThan(3.5);
    expect(shadeAt(62, SNEAK)).toBeNull();
    for (const x of [6, 20, 40, 80, 95]) {
      const dz = shadeAt(x, SNEAK);
      if (dz !== null) for (const i of [0, 1]) if (x > TOWERS[i].from && x < TOWERS[i].to) expect(most(i, at(x, dz + 0.05, SNEAK)), `at ${x}`).toBeLessThan(0.12);
    }
  });

  it("lights only what is in the beam", () => {
    expect(litBy(0, 20, at(20, 0, RUN))).toBe(1);
    expect(litBy(0, 20 + T.light.r + 0.1, at(20, 0, RUN))).toBe(0);
  });
});

/** Lets a light go about its business with somebody at a fixed place. */
function watch(l: Light, b: Body, seconds: number, each?: (t: number) => void) {
  for (let t = 0; t < seconds; t += DT) {
    stepLight(l, b, litBy(l.i, l.x, b), DT);
    each?.(t);
  }
}

describe("what the searchlight does", () => {
  it("goes up and down where you are, and passes you every so often", () => {
    const l = createLight(0);
    const b = at(20, 2.2, DUCK);
    let over = 0, was = false;
    watch(l, b, 40, () => {
      const now = Math.abs(l.x - b.x) < 2;
      if (now && !was) over++;
      was = now;
    });
    expect(over).toBeGreaterThanOrEqual(4);
    expect(over).toBeLessThanOrEqual(12);
  });

  it("comes to a noise within three seconds, looks around, and goes on when it stays quiet", () => {
    const l = createLight(0);
    const b = at(20, 2.2, DUCK);
    watch(l, b, 3.3);
    l.x = 42;
    hears(l, 20);
    let came = -1, left = -1;
    watch(l, b, 9, (t) => {
      if (came < 0 && Math.abs(l.x - 20) < 2) came = t;
      if (came >= 0 && left < 0 && Math.abs(l.x - 20) > 5) left = t;
    });
    expect(came).toBeGreaterThan(0.5);
    expect(came).toBeLessThan(3);
    expect(left - came).toBeGreaterThan(1.5);
    expect(left - came).toBeLessThan(6);
  });

  it("follows whoever it sees, and searches where it lost them", () => {
    const l = createLight(0);
    const b = at(8, 0, SNEAK);
    Object.assign(l, { x: 8, mode: "lock" });
    for (let t = 0; t < 4; t += DT) {
      b.x += 1.5 * DT;
      stepLight(l, b, litBy(0, l.x, b), DT);
    }
    expect(Math.abs(l.x - b.x)).toBeLessThan(2);
    b.z = RIDGE_Z + 4;
    b.x += 6;
    watch(l, b, 1);
    expect(l.mode).toBe("look");
    watch(l, b, 4);
    expect(l.mode).toBe("sweep");
  });

  it("takes somebody who does not move at all for a chimney, in the end", () => {
    const l = createLight(0);
    const b = at(23, 0, DUCK);
    Object.assign(l, { x: 23, mode: "lock" });
    for (let t = 0; t < T.light.doubt + 0.3; t += DT) stepLight(l, b, litBy(0, l.x, b), DT, 0.5, true);
    expect(l.mode).toBe("sweep");
  });

  it("stays on its own side of the town", () => {
    const l = createLight(1);
    watch(l, at(5, 0, DUCK), 30, () => expect(l.x).toBeGreaterThan(TOWERS[1].from - 3));
  });
});

describe("the boots in the street", () => {
  const walk = (p: Patrol, b: Body, still: boolean, seconds: number, each?: () => void) => {
    for (let t = 0; t < seconds; t += DT) (stepPatrol(p, b.x, DT), each?.());
  };

  it("walks along with you, up and down", () => {
    const p = createPatrol(30);
    const xs: number[] = [];
    walk(p, at(20, 0, DUCK), true, 60, () => xs.push(p.x));
    expect(Math.min(...xs)).toBeGreaterThan(20 - 20);
    expect(Math.max(...xs)).toBeLessThan(20 + 40);
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(10);
  });

  it("hears steps in the gutter right above, not on the ridge or far off", () => {
    const p = createPatrol(40);
    expect(patrolHears(p, 41, GUTTER, 0.5)).toBe(true);
    expect(patrolHears(p, 41, GUTTER, 0.08)).toBe(false);
    expect(patrolHears(p, 41, 0, 0.5)).toBe(false);
    expect(patrolHears(p, 60, GUTTER, 1)).toBe(false);
  });

  it("stands still, shines a torch along the gutter and walks on when nothing stirs", () => {
    const p = createPatrol(40);
    patrolHears(p, 42, GUTTER, 0.6);
    const seen: string[] = [];
    walk(p, at(42, GUTTER, DUCK), true, 9, () => seen.at(-1) !== p.mode && seen.push(p.mode));
    expect(seen).toEqual(["halt", "shine", "walk"]);
  });

  it("the torch finds whoever moves in the gutter, not whoever ducks and waits, nor anyone higher up", () => {
    const p = createPatrol(40);
    Object.assign(p, { mode: "shine", torch: 42, on: 1 });
    expect(torchOn(p, at(42, GUTTER, SNEAK), false)).toBeGreaterThan(0.8);
    expect(torchOn(p, at(42, GUTTER, DUCK), true)).toBeLessThan(0.15);
    expect(torchOn(p, at(42, 3, SNEAK), false)).toBe(0);
    expect(torchOn(p, at(46, GUTTER, SNEAK), false)).toBe(0);
  });
});

describe("what you hear and see of the street", () => {
  it("a boot comes down for every pace they walk, and none while they stand still", () => {
    const p = createPatrol(20);
    let n = 0, was = p.x;
    for (let i = 0; i < 60 * 10; i++) (stepPatrol(p, 15, DT), (n += boots(was, p.x)), (was = p.x));
    // two men, a little out of step
    expect(n).toBeGreaterThan((10 * T.patrol.walk) / 0.75);
    expect(n).toBeLessThan((10 * T.patrol.walk) / 0.3);
    expect(boots(20, 20)).toBe(0);
  });

  it("the van comes down the street, never backward, and is at the door when the time is up", () => {
    expect(vanX(0)).toBeCloseTo(T.raid.door + T.raid.far, 5);
    let was = vanX(0);
    for (let t = 0; t < T.raid.time; t += 0.05) {
      const x = vanX(t);
      expect(x).toBeLessThanOrEqual(was + 1e-9);
      expect((was - x) / 0.05, `speed at ${t}`).toBeLessThan(11);
      was = x;
    }
    expect(vanX(T.raid.time)).toBeCloseTo(T.raid.door, 5);
    expect(vanX(T.raid.time + 30)).toBe(vanX(T.raid.time));
  });
});
