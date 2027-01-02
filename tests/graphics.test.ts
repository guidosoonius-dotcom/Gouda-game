import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { describe, expect, it } from "vitest";
import { TUNING } from "@/game/tuning";
import { CROWD } from "@/components/canal/Figure";
import { KIND } from "@/components/canal/detailShader";
import { flatten } from "@/components/canal/flatten";
import { LAYERS, pictures } from "@/components/canal/library";
import { MATERIALS, setLibrary, SURFACE } from "@/components/canal/materials";

const kb = (file: string) => statSync(join(process.cwd(), "public", file)).size / 1024;

describe("beeldkwaliteit", () => {
  it("has a size for every material of the library, and every picture is there within the image budget", () => {
    expect(TUNING.gfx.library.map((l) => l.name)).toEqual([...LAYERS]);
    for (const name of [...LAYERS, "height", ...Object.keys(pictures)]) {
      expect(existsSync(join(process.cwd(), "public/img/kit", `${name}.webp`)), name).toBe(true);
      expect(kb(`img/kit/${name}.webp`), name).toBeLessThanOrEqual(250);
    }
  });

  it("gives every kit material a known surface family", () => {
    const known = new Set<number>(Object.values(KIND));
    for (const [name, kind] of Object.entries(SURFACE)) expect(known.has(kind), name).toBe(true);
  });

  it("tells ridge tiles and loose tiles from the roof they lie on, each with a number of its own", () => {
    const clay = new THREE.MeshStandardMaterial({ name: "RoofRed" });
    const [slab, one, two] = [new THREE.BoxGeometry(9, 0.1, 5), new THREE.BoxGeometry(0.4, 0.2, 0.43).translate(0, 1, 0), new THREE.BoxGeometry(0.4, 0.2, 0.43).translate(1, 1, 0)];
    const model = new THREE.Group().add(new THREE.Mesh(mergeGeometries([slab, one, two]), clay));
    flatten(model);
    const { kind, position, normal } = (model.children[0] as THREE.Mesh).geometry.attributes;
    const each = position.count / 3; // three boxes, as many points each
    const of = (i: number) => new Set([...kind.array.slice(i * each, (i + 1) * each)]);
    expect([...of(0)]).toEqual([KIND.roof]);
    for (const i of [1, 2]) expect([...of(i)].map(Math.floor)).toEqual([KIND.clay]);
    expect([...of(1)]).not.toEqual([...of(2)]);
    expect(normal.count).toBe(position.count);
  });

  it("rounds a ridge tile, which the model makes of a few flat strips", () => {
    const half = new THREE.CylinderGeometry(0.15, 0.15, 0.4, 7, 1, true, 0, Math.PI).toNonIndexed();
    half.computeVertexNormals();
    const model = new THREE.Group().add(new THREE.Mesh(half, new THREE.MeshStandardMaterial({ name: "RoofRed" })));
    flatten(model);
    const { position, normal } = (model.children[0] as THREE.Mesh).geometry.attributes;
    // halfway round, where two strips meet, the light sees one direction: straight out
    const out = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < position.count; i++) {
      out.fromBufferAttribute(position, i).setY(0).normalize();
      if (Math.abs(out.z) < 0.9) expect(n.fromBufferAttribute(normal, i).dot(out)).toBeGreaterThan(0.99);
    }
  });

  it("switches the relief on and off with one recompile each way", () => {
    const m = MATERIALS.flat;
    const v = m.version;
    const colour = {} as never;
    const relief = {} as never;
    setLibrary({ colour, relief });
    expect(m.defines).toHaveProperty("HIFI");
    setLibrary({ colour, relief });
    expect(m.version).toBe(v + 1);
    setLibrary({ colour, relief: null });
    expect(m.defines).not.toHaveProperty("HIFI");
    expect(m.version).toBe(v + 2);
  });

  it("keeps the models of each 3D game within 1.5 MB, and each model within 250 KB", () => {
    for (const file of ["canal/CanalWorld", "bike/BikeWorld", "ride/RideWorld", "rooftop/RoofWorld"]) {
      const src = readFileSync(join(process.cwd(), "src/components", `${file}.tsx`), "utf8");
      // the preload list, with the name lists it spreads (`...GABLES`) filled in
      const list = src.match(/^preload\(\[(.*)\]\);$/m)![1];
      const names = [...list.matchAll(/\.\.\.(\w+)|"(\w+)"/g)].flatMap(([, spread, name]) => {
        if (name) return [name];
        if (spread === "CROWD") return [...CROWD];
        return [...src.match(new RegExp(`const ${spread}\\b[^=]*= \\[(.*)\\]`))![1].matchAll(/"(\w+)"/g)].map((m) => m[1]);
      });
      const sizes = [...new Set(names)].map((n) => kb(`models/${n}.glb`));
      expect(names.length, file).toBeGreaterThan(15);
      expect(Math.max(...sizes), file).toBeLessThanOrEqual(250);
      // the people of the drone game bring their motions along
      const crowd = names.some((n) => (CROWD as readonly string[]).includes(n));
      expect(src.includes("preloadMoves()"), file).toBe(crowd);
      expect(sizes.reduce((a, b) => a + b, 0) + (crowd ? kb("models/crowd.bin") : 0), file).toBeLessThanOrEqual(1536);
    }
  });
});
