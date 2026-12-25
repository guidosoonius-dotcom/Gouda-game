import { readFileSync } from "node:fs";
import { Matrix4, Quaternion, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { level, patter, roar, shot } from "@/lib/knocks";
import { CRACKLE, RATTLE } from "@/lib/streetSound";
import { CLATTER, OAR, TILE } from "@/lib/nightSound";
import { HOOF, HOOVES, TYRE } from "@/lib/wagonSound";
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

  it("an oar and a shoe on the tiles can be heard on a phone as well", () => {
    for (const [name, make, seconds] of [["oar", OAR, 1.1], ["tile", TILE, 0.2], ["clatter", CLATTER, 0.6]] as const) {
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
  it("a hoof sounds when it lands in the walk of the model", () => {
    const file = readFileSync("public/models/paard.glb");
    const json = file.readUInt32LE(12);
    const gltf = JSON.parse(file.subarray(20, 20 + json).toString());
    const bin = file.subarray(28 + json);
    const read = (i: number): number[][] => {
      const a = gltf.accessors[i];
      const v = gltf.bufferViews[a.bufferView];
      const n = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type as "SCALAR"]!;
      const size = a.componentType === 5126 ? 4 : 2;
      const at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
      return Array.from({ length: a.count }, (_, k) => Array.from({ length: n }, (_, c) => {
        const o = at + k * (v.byteStride ?? size * n) + c * size;
        return size === 4 ? bin.readFloatLE(o) : Math.max(-1, bin.readInt16LE(o) / 32767);
      }));
    };
    type Node = { name: string; children?: number[]; translation?: number[]; rotation?: number[]; scale?: number[] };
    const nodes: Node[] = gltf.nodes;
    const clip = gltf.animations[0];
    const moves = clip.channels.map((c: { sampler: number; target: { node: number; path: "translation" | "rotation" | "scale" } }) => ({ ...c.target, t: read(clip.samplers[c.sampler].input).map((e) => e[0]), v: read(clip.samplers[c.sampler].output) }));
    const end = Math.max(...moves.map((m: { t: number[] }) => m.t[m.t.length - 1]));
    const height = (foot: string, phase: number) => {
      const local = nodes.map((n) => ({ translation: n.translation ?? [0, 0, 0], rotation: n.rotation ?? [0, 0, 0, 1], scale: n.scale ?? [1, 1, 1] }));
      for (const m of moves) {
        const j = Math.max(1, m.t.findIndex((t: number) => t >= phase * end));
        const k = (phase * end - m.t[j - 1]) / (m.t[j] - m.t[j - 1] || 1);
        const [a, b] = [m.v[j - 1], m.v[j]];
        local[m.node][m.path as "rotation"] = m.path === "rotation" ? new Quaternion(...(a as [number, number, number, number])).slerp(new Quaternion(...(b as [number, number, number, number])), k).toArray() : a.map((x: number, c: number) => x + (b[c] - x) * k);
      }
      const world = new Matrix4();
      for (let i = nodes.findIndex((n) => n.name === foot); i >= 0; i = nodes.findIndex((n) => n.children?.includes(i)))
        world.premultiply(new Matrix4().compose(new Vector3(...(local[i].translation as [number, number, number])), new Quaternion(...(local[i].rotation as [number, number, number, number])), new Vector3(...(local[i].scale as [number, number, number]))));
      return new Vector3().setFromMatrixPosition(world).y;
    };
    ["LeftHindFoot", "LeftFrontFoot", "RightHindFoot", "RightFrontFoot"].forEach((foot, leg) => {
      const y = Array.from({ length: 100 }, (_, i) => height(foot, i / 100));
      const low = Math.min(...y);
      const lands = y.findIndex((h, i) => h - low < 0.014 && y[(i + 99) % 100] - low >= 0.014);
      const off = Math.abs(lands / 100 - HOOVES[leg]);
      expect(Math.min(off, 1 - off), `${foot} lands at ${lands / 100}`).toBeLessThan(0.04);
    });
  });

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
