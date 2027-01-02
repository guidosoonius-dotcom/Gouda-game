import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { Figure, rimmed } from "@/components/canal/Figure";
import { FLAT, repack, WEAR, WORN } from "@/components/canal/cloth";

/** Width and height in the header of a lossy WebP. */
function size(file: string) {
  const b = readFileSync(file);
  expect(b.toString("latin1", 12, 16)).toBe("VP8 ");
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
const person = () => {
  const bones = ["Hips", "Spine"].map((name) => Object.assign(new THREE.Bone(), { name }));
  bones[0].add(bones[1]);
  const mesh = new THREE.SkinnedMesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
  mesh.add(bones[0]);
  mesh.bind(new THREE.Skeleton(bones));
  return new THREE.Group().add(mesh);
};
const skin = (f: Figure) => f.root.getObjectByProperty("isSkinnedMesh", true) as THREE.SkinnedMesh;
const compile = (m: THREE.Material) => {
  const shader = { uniforms: {} as Record<string, THREE.IUniform>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
  m.onBeforeCompile(shader as never, null as never);
  return shader;
};

describe("the clothes of the people", () => {
  it("has a sheet of folds for each of them, small enough for a phone", () => {
    for (const name of WORN) {
      const file = `public/img/people/${name}.webp`;
      expect(size(file)).toEqual([3072, 1024]);
      expect(statSync(file).size, name).toBeLessThanOrEqual(250 * 1024);
    }
  });

  it("was made for the figures as they are now", () => {
    // a figure that is exported again has its texture laid out anew: then run assets/blender/cloth.py for it
    const made = JSON.parse(readFileSync("assets/cloth.json", "utf8"));
    for (const name of WORN) expect(made[name], name).toBe(createHash("sha256").update(readFileSync(`public/models/${name}.glb`)).digest("hex"));
  });

  it("puts the three squares of a sheet on top of each other", () => {
    // two pixels high and wide: slope right 10.., slope down 20.., shade 30..
    const grey = [10, 11, 20, 21, 30, 31, 12, 13, 22, 23, 32, 33];
    const sheet = Uint8ClampedArray.from(grey.flatMap((v) => [v, v, v, 255]));
    expect([...repack(sheet, 2)]).toEqual([10, 20, 30, 255, 11, 21, 31, 255, 12, 22, 32, 255, 13, 23, 33, 255]);
  });

  it("lets a person wear its own sheet, and the folds of an arm or a chimney fall on it", () => {
    const f = new Figure(person(), [], 1, undefined, WEAR.koerier);
    expect(skin(f).receiveShadow).toBe(true);
    expect(compile(skin(f).material as THREE.Material).uniforms.uWear).toBe(WEAR.koerier);
  });

  it("leaves boats, birds and the horse smooth, in the same shader", () => {
    const [boat, coat] = [rimmed(new THREE.MeshStandardMaterial()), rimmed(new THREE.MeshStandardMaterial(), WEAR.man)];
    expect(compile(boat).uniforms.uWear.value).toBe(FLAT);
    expect(compile(boat).fragmentShader).toBe(compile(coat).fragmentShader);
    expect(boat.customProgramCacheKey()).toBe(coat.customProgramCacheKey());
    // declared twice it does not compile, and whoever wears it is invisible
    const names = [...compile(coat).fragmentShader.matchAll(/^uniform (?:highp )?\w+ (\w+)/gm)].map((m) => m[1]);
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });
});
