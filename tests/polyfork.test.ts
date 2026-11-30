import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const register = JSON.parse(readFileSync(join(ROOT, "assets", "polyfork.json"), "utf8")) as {
  models: { id: string; name: string; file: string; credit: string; date: string }[];
};
const models = readdirSync(join(ROOT, "public", "models")).filter((f) => f.endsWith(".glb"));

/** CLAUDE.md rule 3: a model is either built by one of our Blender scripts or listed from Polyfork. */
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

  it("every GLB in public/models has a Blender script or a Polyfork entry", () => {
    const listed = new Set(register.models.map((m) => m.file));
    for (const file of models) {
      const script = join(ROOT, "assets", "blender", `build_${file.replace(/\.glb$/, "")}.py`);
      expect(existsSync(script) || listed.has(file), `${file}: no build_*.py and not in assets/polyfork.json`).toBe(true);
    }
  });
});
