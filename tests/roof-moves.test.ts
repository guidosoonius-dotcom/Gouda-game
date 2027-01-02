import { describe, expect, it } from "vitest";
import { TAKES } from "../scripts/moves/takes";
import { AT, BODY, SIDES, foot, hand, hipJoint, shoulder, type Pose } from "@/components/rooftop/moves/pose";
import { Courier, type Gap } from "@/components/rooftop/moves/courier";
import * as THREE from "three";

/** The movements of the courier on the roofs are worked out, not recorded: these are the things an eye would catch at once. */
type Name = keyof typeof TAKES;
const NAMES = Object.keys(TAKES) as Name[];
const V = new THREE.Vector3();
const world = (n: { x: number; y: number; z: number; yaw: number; pose: Pose }, i: number) => {
  const [s, c] = [Math.sin(n.yaw), Math.cos(n.yaw)];
  const [x, y, z] = [n.pose[i], n.pose[i + 1], n.pose[i + 2]];
  return [n.x + c * x + s * z, n.y + y, n.z - s * x + c * z];
};
const gap = (a: ArrayLike<number>, b: ArrayLike<number>, k = 1) => Math.hypot(...[0, 1, 2].map((i) => a[i] - b[i] * k));

function play(name: Name, fps: number, seconds: number, each: (n: ReturnType<ReturnType<(typeof TAKES)[Name]>["now"]>, t: number) => void) {
  const take = TAKES[name]();
  for (let f = 1; f <= seconds * fps; f++) {
    take.step(1 / fps);
    each(take.now(), f / fps);
  }
}

describe.each(NAMES)("%s", (name) => {
  it("never jerks: no part of the body changes its speed all at once", () => {
    // m/s (places) and rad/s (angles) that the speed may change in a sixtieth of a second; the most is for the hips when
    // two hands catch an edge after a fall of nearly 5 m/s
    const parts: [string, number, boolean, number][] = [
      ["hips", AT.hips, true, 4], ["hips turn", AT.hipsTurn, false, 2], ["chest", AT.chest, false, 2.9], ["head", AT.head, false, 2],
      ...SIDES.flatMap((s): [string, number, boolean, number][] => [[`foot ${s}`, foot(s), true, 7.5], [`hand ${s}`, hand(s), true, 6]]),
    ];
    const was = parts.map(() => ({ p: null as number[] | null, v: null as number[] | null }));
    const jerks: string[] = [];
    play(name, 60, 8, (n, t) =>
      parts.forEach(([what, i, place, most], k) => {
        const p = place ? world(n, i) : [...n.pose.slice(i, i + 3)];
        const v = was[k].p && p.map((x, j) => (x - was[k].p![j]) * 60);
        if (v && was[k].v && gap(v, was[k].v!) > most) jerks.push(`${what} ${gap(v, was[k].v!).toFixed(1)} at ${t.toFixed(2)}`);
        Object.assign(was[k], { p, v });
      }),
    );
    expect(jerks).toEqual([]);
  });

  it("keeps hands and feet within reach of the body", () => {
    let leg = 0, arm = 0;
    play(name, 60, 8, (n) => {
      // (in the air the hands may point at an edge they do not reach yet)
      if ("note" in n && n.note?.startsWith("air")) return;
      for (const s of SIDES) {
        leg = Math.max(leg, hipJoint(n.pose, s, V).distanceTo(new THREE.Vector3(...n.pose.slice(foot(s), foot(s) + 3))));
        arm = Math.max(arm, shoulder(n.pose, s, V).distanceTo(new THREE.Vector3(...n.pose.slice(hand(s), hand(s) + 3))));
      }
    });
    expect(leg).toBeLessThan((BODY.leg.upper + BODY.leg.lower) * 1.2);
    expect(arm).toBeLessThan((BODY.arm.upper + BODY.arm.lower) * 1.3);
  });

  it("is the same at 30 and at 144 pictures a second", () => {
    const ends = [30, 144].map((fps) => {
      let x = 0, z = 0;
      play(name, fps, 6, (n) => ([x, z] = [n.x, n.z]));
      return [x, z];
    });
    expect(Math.hypot(ends[0][0] - ends[1][0], ends[0][1] - ends[1][1])).toBeLessThan(0.3);
  });
});

describe("feet and alleys", () => {
  it("a foot that is down stays where it is", () => {
    const c = new Courier(0, 1.2, Math.PI / 2, (_, z) => 5 - 0.64 * Math.abs(z), 0);
    const spots: (number[] | null)[] = [null, null];
    let worst = 0;
    for (let f = 0; f < 600; f++) {
      const t = f / 60;
      c.step({ vx: t < 1 ? 0 : t < 4 ? 0.95 : t < 6 ? 0.5 : 0, vz: t > 4 && t < 5.5 ? -0.6 : 0, low: 1 }, 1 / 60);
      const feet = c.walk.feet.feet;
      SIDES.forEach((s) => {
        const spot = feet[s].down ? [feet[s].x, feet[s].z] : null;
        if (spot && spots[s]) worst = Math.max(worst, Math.hypot(spot[0] - spots[s]![0], spot[1] - spots[s]![1]));
        spots[s] = spot;
      });
    }
    expect(worst).toBeLessThan(1e-9);
  });

  it("never sinks into the roof: up to a ridge with a cap of tiles, along it, and waiting there", () => {
    const cap = (_: number, z: number) => Math.max(5 - 0.7 * Math.abs(z) + 0.05, 5.07 - 0.25 * Math.abs(z) - Math.max(0, Math.abs(z) - 0.12) * 9);
    const c = new Courier(0, 1.3, Math.PI / 2, cap, 0);
    let least = 9;
    for (let f = 0; f < 720; f++) {
      const t = f / 60;
      c.step(t < 3 ? { vx: 0.5, vz: -0.7, low: 1 } : t < 6 ? { vx: 0.9, vz: 0, low: 0.3 } : { vx: 0, vz: 0, low: 1 }, 1 / 60);
      const [x, y, z] = world(c.now(), AT.hips);
      least = Math.min(least, y - cap(x, z));
    }
    expect(least).toBeGreaterThan(0.36);
  });

  const over = (wide: number, rise: number, short: boolean, start: number, fps = 60) => {
    const g = { from: 0, to: wide, top: 5 + rise, short };
    const c = new Courier(start, 0, Math.PI / 2, (x, z) => (x < 0 ? 5 : x > wide ? 5 + rise : -20) - 0.64 * Math.abs(z), 0);
    const heard: string[] = [];
    let asked = false, off = 0;
    for (let f = 0; f < 9 * fps && c.walk.x < wide + 2; f++) {
      if (!asked && c.walk.x > -4) (c.jump(g), (asked = true));
      c.step({ vx: 4.4, vz: 0, low: 0 }, 1 / fps);
      if (c.sounds.includes("jump")) off = Math.max(...c.walk.feet.feet.map((q) => q.from[2] + c.walk.x).filter((x) => x < 0.5));
      heard.push(...c.sounds.filter((s) => s !== "step"));
    }
    return { heard, off, c };
  };
  it("jumps from the roof and never from thin air, wherever the run begins", () => {
    for (let start = -11; start < -7; start += 0.37)
      for (const fps of [30, 60, 144]) {
        const { heard, off, c } = over(2.2, 0.4, false, start, fps);
        expect(heard, `start ${start}`).toEqual(["jump", "land"]);
        expect(off, `start ${start}`).toBeLessThan(0.12);
        expect(c.walk.y).toBeGreaterThan(5);
      }
  });
  it("catches the edge when it is too far, and climbs up", () => {
    const { heard, c } = over(3.1, 0.6, true, -9);
    expect(heard).toEqual(["jump", "catch", "top"]);
    expect(c.doing).toBe("ground");
    expect(c.walk.y).toBeGreaterThan(5.3);
  });

  /** One alley of `wide` metres at `z` in front of the ridge, seen from a start `start` metres before it. */
  const slopes = (z: number, wide: number, drop: number, start: number, more: Partial<Gap> = {}) => {
    const height = (x: number, q: number) => (x < 0 ? 5 : x > wide ? 5 - drop : -20) - 0.64 * Math.abs(q);
    const c = new Courier(start, z, Math.PI / 2, height, 0);
    return { c, height, gap: { from: 0, to: wide, top: height(wide + 0.3, z), ...more } as Gap };
  };
  it("jumps lower down the roof too, and lands on the tiles there", () => {
    for (const z of [1.5, 3.5]) {
      const { c, height, gap } = slopes(z, 2.2, 0.3, -7);
      const heard: string[] = [];
      let asked = false;
      for (let f = 0; f < 240 && !heard.includes("land"); f++) {
        if (!asked && c.walk.x > -2.3) (c.jump(gap), (asked = true));
        c.step({ vx: 3.7, vz: 0, low: 0 }, 1 / 60);
        heard.push(...c.sounds.filter((s) => s !== "step"));
      }
      expect(heard).toEqual(["jump", "land"]);
      expect(c.walk.z).toBeCloseTo(z, 1);
      expect(Math.abs(c.walk.y - height(c.walk.x + 0.3, c.walk.z))).toBeLessThan(0.25);
    }
  });

  it("jumps from standing still at the edge: a hard push, and no leap to the moon", () => {
    for (const wide of [1.7, 2.4]) {
      const { c, gap } = slopes(0, wide, 0, -1.15);
      for (let f = 0; f < 30; f++) c.step({ vx: 0, vz: 0, low: 1 }, 1 / 60);
      c.jump(gap);
      let top = 0, t = 0;
      for (; t < 3 && !c.sounds.includes("land"); t += 1 / 60) {
        c.step({ vx: 4.5, vz: 0, low: 0 }, 1 / 60);
        top = Math.max(top, c.walk.y);
      }
      expect(t, `${wide} m`).toBeLessThan(1.7);
      expect(top, `${wide} m`).toBeLessThan(5.7);
      expect(c.walk.x).toBeGreaterThan(wide - 0.1);
    }
  });

  it("is up in half the time when somebody gives a hand", () => {
    const long = [1, 1.9].map((hand) => {
      const { c, gap } = slopes(0, 3.4, 0, -6, { short: true, hand });
      let t = 0, asked = false;
      for (let f = 0; f < 600 && !c.sounds.includes("top"); f++) {
        if (!asked && c.walk.x > -2.3) (c.jump(gap), (asked = true));
        c.step({ vx: 4.5, vz: 0, low: 0 }, 1 / 60);
        if (c.doing === "hang") t += 1 / 60;
      }
      return t;
    });
    expect(long[0]).toBeCloseTo(2.26, 1);
    expect(long[1]).toBeGreaterThan(1.1);
    expect(long[1]).toBeLessThan(1.45);
  });

  it("keeps both feet in the gutter, a hand on the tiles above it", () => {
    const trough = (_: number, z: number) => (z > 5.3 ? -20 : z > 5 ? 1.7 : 5 - 0.66 * Math.abs(z));
    const c = new Courier(0, 5.15, Math.PI / 2, trough, 0, 5.15);
    let out = 0, hand = 0;
    for (let f = 0; f < 420; f++) {
      c.step({ vx: f < 30 || f > 340 ? 0 : 1.2, vz: 0, low: 1 }, 1 / 60);
      for (const q of c.walk.feet.feet) if (q.down) out = Math.max(out, Math.abs(q.z - 5.15));
      if (f > 90 && f < 320) hand = Math.max(hand, c.walk.rail.on);
    }
    expect(out).toBeLessThan(0.11);
    expect(hand).toBeGreaterThan(0.8);
    expect(c.walk.rail.z).toBeLessThan(5);
  });
});
