import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { darkness, GAP, lastView, MITRE, onRiver, outside, round, sail, sailed, sailing, shipped, swing } from "@/components/canal/outro";
import { COURSE, createSim, type Sim } from "@/components/canal/sim";
import { TUNING } from "@/game/tuning";

/** A boat that has just reached the lock. */
function arrived(x: number, v: number, heading = 0, outcome: "stil" | "gezien" | "omweg" = "stil"): Sim {
  return Object.assign(createSim(), { status: "done" as const, outcome, x, v, heading, z: COURSE.lockZ + 4 });
}

/** The gates: the shut one on the right, the open one on the left, as `build_sluisdeur.py` and `River.tsx` have them. */
const LEAF = COURSE.halfWidth / Math.cos(MITRE);
function between(z: number, gate: number) {
  const d = COURSE.lockZ - z;
  if (d < 0 || d > 10) return [-Infinity, Infinity]; // in the canal the simulation keeps it off the quay; the river is wide
  const turn = MITRE + swing(gate);
  const left = d < LEAF * Math.sin(turn) ? -COURSE.halfWidth + d / Math.tan(turn) : -COURSE.halfWidth;
  const right = d < LEAF * Math.sin(MITRE) ? COURSE.halfWidth - d / Math.tan(MITRE) : COURSE.halfWidth;
  return [left, right];
}

describe("the way out of the lock", () => {
  it("swings the left gate toward the river, where the boat and the lock keeper expect it", () => {
    // the gate as it hangs in the scene: its heel post at the quay, its tip toward the river (-z)
    const leaf = new THREE.Object3D();
    leaf.position.x = -COURSE.halfWidth;
    leaf.rotation.y = swing(1);
    leaf.updateMatrixWorld();
    const tip = leaf.localToWorld(new THREE.Vector3(LEAF * Math.cos(MITRE), 0, -LEAF * Math.sin(MITRE)));
    expect(tip.z).toBeLessThan(-4);
    expect(tip.x).toBeLessThan(GAP - 1);
    // and the test below has it in the same place
    expect(between(COURSE.lockZ + tip.z + 0.01, 1)[0]).toBeCloseTo(tip.x, 1);
  });

  it.each([[-4.2, 3.5, -0.9], [-1.3, 1, 0], [0, 4.2, 0.4], [4.4, 3, 1.1], [4.4, 0.2, -1.1]])("takes a boat from x %d (%d m/s) through the gap without touching a gate", (x, v, heading) => {
    const s = arrived(x, v, heading);
    const log: string[] = [];
    let through = 0;
    for (let t = 0; t < 40; t += 1 / 60) {
      sail(s, 1 / 60);
      if (Math.abs(t % 1) < 1 / 60) log.push(`${t.toFixed(0)}s z${s.z.toFixed(1)} x${s.x.toFixed(2)} g${s.out.gate.toFixed(2)} h${s.heading.toFixed(2)} v${s.v.toFixed(2)} k${lastView(s).toFixed(2)}`);
      // the corners of the hull (oars alongside), bow, beam and stern
      for (const [along, wide] of [[-2.2, 0.05], [-1.2, 0.6], [0, 0.72], [1.2, 0.66], [2, 0.52]]) {
        for (const side of [-1, 1]) {
          const px = s.x + Math.cos(s.heading) * side * wide - Math.sin(s.heading) * along;
          const pz = s.z + Math.sin(s.heading) * side * wide + Math.cos(s.heading) * along;
          const [lo, hi] = between(pz, s.out.gate);
          expect(px, `at ${t.toFixed(1)} s, z ${pz.toFixed(1)}`).toBeGreaterThan(lo + 0.05);
          expect(px, `at ${t.toFixed(1)} s, z ${pz.toFixed(1)}`).toBeLessThan(hi - 0.05);
        }
      }
      if (!through && outside(s)) through = t;
    }
    if (process.env.LOG) process.stderr.write(`${log.slice(0, 16).join("\n")}\nout ${through.toFixed(1)}\n`);
    // long enough to see it, not so long that you sit and wait
    expect(through).toBeGreaterThan(5);
    expect(through).toBeLessThan(11);
    expect(s.z).toBeLessThan(COURSE.lockZ - TUNING.canal.outro.far + 3);
    expect(lastView(s)).toBe(1);
  });

  it("does the same at any frame rate", () => {
    const run = (fps: number) => {
      const s = arrived(3, 2.5, 0.3);
      for (let i = 0; i < 12 * fps; i++) sail(s, 1 / fps);
      return s;
    };
    const [slow, fast] = [run(24), run(120)];
    expect(Math.abs(slow.z - fast.z)).toBeLessThan(0.6);
    expect(Math.abs(slow.x - fast.x)).toBeLessThan(0.15);
  });

  it("lays the oars alongside between the gates, and rows again on the river", () => {
    const s = arrived(-1, 2);
    let strokes = 0;
    let gates = 0;
    for (let i = 0; i < 60 * 20; i++) {
      const e = sail(s, 1 / 60);
      if (e === "gate") gates++;
      if (e === "stroke") {
        strokes++;
        expect(shipped(s)).toBe(false);
      }
    }
    expect(gates).toBe(1);
    expect(strokes).toBeGreaterThan(4);
  });

  it("comes round by the ditch after a detour: black, and then along the river past the shut lock", () => {
    const at = (fps: number, from: number) => {
      const s = Object.assign(arrived(1.5, 1, 0.4, "omweg"), { z: from });
      let due = 0, strokes = 0, blackest = 0;
      for (let i = 0; i < 12 * fps; i++) {
        const was = s.z;
        if (sail(s, 1 / fps) === "stroke") strokes++;
        blackest = Math.max(blackest, darkness(s));
        // in one step from the canal to the river, and that in the dark
        if (Math.abs(was - s.z) > 1) expect(darkness(s)).toBeGreaterThan(0.99);
        expect(s.z < COURSE.lockZ - 20 || !round(s)).toBe(true);
        if (round(s)) expect(onRiver(s) && lastView(s) === 1).toBe(true);
        expect(s.out.gate).toBe(0);
        if (!due && outside(s)) due = i / fps;
      }
      return { s, due, strokes, blackest };
    };
    const [slow, fast] = [at(30, -61), at(144, -128)];
    for (const { s, due, strokes, blackest } of [slow, fast]) {
      expect(blackest).toBe(1);
      expect(darkness(s)).toBe(0);
      expect(due).toBeGreaterThan(4);
      expect(due).toBeLessThan(8);
      expect(strokes).toBeGreaterThan(3);
      // from the right through the light of the moon, and still in the picture
      expect(s.x).toBeLessThan(-3);
      expect(s.x).toBeGreaterThan(-8);
      expect(sailing(s)).toBe(false);
    }
    expect(Math.abs(slow.s.x - fast.s.x)).toBeLessThan(0.3);
    const still = arrived(0, 2, 0, "omweg");
    sailed(still);
    expect(outside(still) && darkness(still) === 0).toBe(true);
    expect(still.z).toBeLessThan(COURSE.lockZ - 20);
  });

  it("jumps to the end for less motion", () => {
    const still = arrived(4, 3, 1);
    sailed(still);
    expect(lastView(still)).toBe(1);
    expect(still.out.gate).toBe(1);
    expect(Math.abs(still.x - GAP)).toBeLessThan(4);
  });
});
