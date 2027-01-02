import { readFileSync } from "node:fs";
import { Matrix4, Quaternion, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { bend, level, patter, roar, shot } from "@/lib/knocks";
import { CRACKLE, RATTLE } from "@/lib/streetSound";
import { BANG, CASEMENT, CLATTER, CURTAIN, OAR, PRESS, TAP, TILE } from "@/lib/nightSound";
import { BOOT, BREAK, CREAK, MOTOR, WINGS, ZINC } from "@/lib/roofSound";
import { HOOF, TYRE } from "@/lib/wagonSound";
import { fireHeard, FIRES } from "@/components/bike/street";

const RATE = 44100;
const KINDS = ["zand", "keien", "brug"] as const;
const energy = (d: ArrayLike<number>, from = 0, to = d.length) => {
  let sum = 0;
  for (let i = Math.floor(from); i < Math.floor(to); i++) sum += d[i] * d[i];
  return sum;
};
/** What is left on the speaker of a phone, which gives next to nothing under 450 Hz (two soft filters in a row). */
function onAPhone(d: Float32Array) {
  const k = 1 / (1 + (2 * Math.PI * 450) / RATE);
  let out = Float32Array.from(d);
  for (let pass = 0; pass < 2; pass++) {
    let y = 0;
    out = out.map((x, i) => (y = k * (y + x - (i ? out[i - 1] : 0))));
  }
  return out;
}

describe("sounds made of knocks", () => {
  it("a hoof is a short knock: it starts at once and is gone before the next one", () => {
    for (const kind of KINDS) {
      const d = level(shot(RATE, 0.4, HOOF[kind]()));
      expect(d.every(Number.isFinite), kind).toBe(true);
      expect(Math.max(...d.map(Math.abs)), kind).toBeCloseTo(1, 5);
      expect(energy(d, 0, RATE * 0.12) / energy(d), kind).toBeGreaterThan(0.9);
      expect(energy(d, RATE * 0.35) / energy(d), kind).toBeLessThan(1e-4);
    }
  });

  it("alles samen gaat nooit over de grens van een luidspreker, en wat zacht is blijft precies gelijk", () => {
    expect(bend(0)).toBe(0);
    for (const x of [0.1, 0.45, 0.7]) expect([bend(x), bend(-x)]).toEqual([x, -x]);
    let last = 0;
    for (let x = 0; x <= 3; x += 0.01) {
      const y = bend(x);
      expect(y).toBeGreaterThanOrEqual(last);
      // no corner where it starts to bend: that would be heard
      if (x) expect(y - last).toBeLessThan(0.0101);
      expect(y).toBeLessThanOrEqual(1);
      last = y;
    }
  });

  it("an oar and a shoe on the tiles can be heard on a phone as well", () => {
    for (const [name, make, seconds] of [["oar", OAR, 1.1], ["tile", TILE, 0.2], ["clatter", CLATTER, 0.6], ["tap", TAP, 0.2], ["press", PRESS, 0.9], ["curtain", CURTAIN, 0.8], ["casement", CASEMENT, 0.5], ["bang", BANG, 0.4], ["boot", BOOT, 0.3], ["zinc", ZINC, 0.4], ["creak", CREAK, 0.4], ["break", BREAK, 1.5], ["wings", WINGS, 1.2], ["motor", () => Array.from({ length: 12 }, MOTOR), 0.3]] as const) {
      let part = 0;
      for (let i = 0; i < 20; i++) {
        const d = level(shot(RATE, seconds, make()));
        expect(d.every(Number.isFinite), name).toBe(true);
        expect(energy(d, RATE * (seconds - 0.05)) / energy(d), `${name} has died away`).toBeLessThan(2e-3);
        part += energy(onAPhone(d)) / energy(d) / 20;
      }
      // a third of what sounds lies where the speaker of a phone can give it
      expect(part, name).toBeGreaterThan(0.33);
    }
  });

  it("a phone lets you hear what you ride on: planks and setts loud, sand soft", () => {
    const heard = (kind: (typeof KINDS)[number]) => {
      let sum = 0;
      for (let i = 0; i < 20; i++) sum += energy(onAPhone(level(shot(RATE, 0.4, HOOF[kind]()))));
      return sum / 20;
    };
    const [zand, keien, brug] = KINDS.map(heard);
    expect(keien).toBeGreaterThan(zand * 1.5);
    expect(brug).toBeGreaterThan(zand * 1.5);
  });

  it("what goes on sounding has no seam and no hole", () => {
    const loops = { zand: patter(RATE, 2, TYRE.zand.many, TYRE.zand.knock), keien: patter(RATE, 2, TYRE.keien.many, TYRE.keien.knock), brug: patter(RATE, 2, TYRE.brug.many, TYRE.brug.knock), vuur: patter(RATE, 2, 26, CRACKLE), fiets: patter(RATE, 2, 22, RATTLE), gloed: roar(RATE, 2, 240, 5) };
    for (const [name, d] of Object.entries(loops)) {
      expect(d.every(Number.isFinite), name).toBe(true);
      let step = 0;
      for (let i = 1; i < d.length; i++) step = Math.max(step, Math.abs(d[i] - d[i - 1]));
      expect(Math.abs(d[0] - d[d.length - 1]), name).toBeLessThanOrEqual(step);
    }
    // the roar never falls silent for a tenth of a second
    const parts = Array.from({ length: 20 }, (_, i) => energy(loops.gloed, i * RATE * 0.1, (i + 1) * RATE * 0.1));
    expect(Math.min(...parts)).toBeGreaterThan(Math.max(...parts) * 0.02);
  });
});

describe("the sound fits the picture", () => {
  it("a fire is loudest beside you and comes from its own side", () => {
    for (const f of FIRES) {
      const beside = fireHeard(0, f.z);
      expect(beside.near, `fire at ${f.z}`).toBeGreaterThan(0.45);
      expect(Math.sign(beside.from)).toBe(Math.sign(f.x));
    }
    const start = fireHeard(0, 12);
    expect(start.near).toBeLessThan(0.5);
    expect(start.near).toBeGreaterThan(0);
  });
});
