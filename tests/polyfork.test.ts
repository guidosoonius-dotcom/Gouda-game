import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const register = JSON.parse(readFileSync(join(ROOT, "assets", "polyfork.json"), "utf8")) as {
  models: { id: string; name: string; file: string; credit: string; date: string }[];
};
const drone = JSON.parse(readFileSync(join(ROOT, "assets", "dronegame.json"), "utf8")) as {
  models: { file: string; name: string; from: string; change: string; date: string }[];
};
const models = readdirSync(join(ROOT, "public", "models"));

/** CLAUDE.md rule 3: a model is built by one of our Blender scripts, or listed from Polyfork or from our own drone game. */
describe("3D model sources", () => {
  it("every Polyfork entry says what it is, where it came from and when, and its file exists", () => {
    for (const m of register.models) {
      expect(m.id, "id").toMatch(/^[a-z0-9-]+$/);
      expect(m.name.length, m.id).toBeGreaterThan(2);
      expect(m.credit.length, m.id).toBeGreaterThan(5);
      expect(m.date, m.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(m.file, m.id).toMatch(/^[a-z0-9_-]+\.glb$/);
      expect(existsSync(join(ROOT, "public", "models", m.file)), `${m.file} is listed but missing`).toBe(true);
    }
    const ids = register.models.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every model from the drone game says what it was, what was changed and when, and its file exists", () => {
    for (const m of drone.models) {
      expect(m.name.length, m.file).toBeGreaterThan(2);
      expect(m.from.length, m.file).toBeGreaterThan(2);
      expect(m.change.length, m.file).toBeGreaterThan(5);
      expect(m.date, m.file).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(existsSync(join(ROOT, "public", "models", m.file)), `${m.file} is listed but missing`).toBe(true);
    }
  });

  it("every file in public/models has exactly one source: a Blender script, Polyfork or the drone game", () => {
    const polyfork = new Set(register.models.map((m) => m.file));
    const ours = new Set(drone.models.map((m) => m.file));
    for (const file of models) {
      const script = existsSync(join(ROOT, "assets", "blender", `build_${file.replace(/\.glb$/, "")}.py`));
      expect([script, polyfork.has(file), ours.has(file)].filter(Boolean).length, `${file}: needs one source`).toBe(1);
    }
  });
});
