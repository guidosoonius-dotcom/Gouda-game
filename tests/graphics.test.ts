import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TUNING } from "@/game/tuning";
import { DETAIL_MAPS, MATERIALS, setDetailMaps, SURFACE } from "@/components/canal/materials";
import { KIND } from "@/components/canal/detailShader";

describe("beeldkwaliteit", () => {
  it("has one scale per detail map, and every map is in public/ within the image budget", () => {
    expect(TUNING.gfx.hifi.scale).toHaveLength(DETAIL_MAPS.length);
    for (const url of DETAIL_MAPS) {
      const file = join(process.cwd(), "public", url);
      expect(existsSync(file), url).toBe(true);
      expect(statSync(file).size, url).toBeLessThanOrEqual(250 * 1024);
    }
  });

  it("gives every kit material a known surface family", () => {
    const known = new Set<number>(Object.values(KIND));
    for (const [name, kind] of Object.entries(SURFACE)) expect(known.has(kind), name).toBe(true);
  });

  it("switches the kit to the detail maps and back with one recompile each way", () => {
    const m = MATERIALS.flat;
    const v = m.version;
    const fake = {} as never;
    setDetailMaps(fake);
    expect(m.defines).toHaveProperty("HIFI");
    setDetailMaps(fake);
    expect(m.version).toBe(v + 1);
    setDetailMaps(null);
    expect(m.defines).not.toHaveProperty("HIFI");
    expect(m.version).toBe(v + 2);
  });

  it("keeps the models of each 3D game within 1.5 MB, and each model within 250 KB", () => {
    for (const file of ["canal/CanalWorld", "bike/BikeWorld", "ride/RideWorld", "rooftop/RoofWorld"]) {
      const src = readFileSync(join(process.cwd(), "src/components", `${file}.tsx`), "utf8");
      // the preload list, with the name lists it spreads (`...GABLES`) filled in
      const list = src.match(/^preload\(\[(.*)\]\);$/m)![1];
      const names = [...list.matchAll(/\.\.\.(\w+)|"(\w+)"/g)].flatMap(([, spread, name]) =>
        name ? [name] : [...src.match(new RegExp(`const ${spread}\\b[^=]*= \\[(.*)\\]`))![1].matchAll(/"(\w+)"/g)].map((m) => m[1]),
      );
      const sizes = [...new Set(names)].map((n) => statSync(join(process.cwd(), "public/models", `${n}.glb`)).size / 1024);
      expect(names.length, file).toBeGreaterThan(15);
      expect(Math.max(...sizes), file).toBeLessThanOrEqual(250);
      expect(sizes.reduce((a, b) => a + b, 0), file).toBeLessThanOrEqual(1536);
    }
  });
});
