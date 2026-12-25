/* eslint-disable */
// Brings one free Polyfork model into the game (CLAUDE.md rule 3):
//   node scripts/polyfork.cjs <polyfork-id> <our-name> [--static | --clips=Walk,Run]
// Downloads `/cdn/<id>.glb`, tidies it with gltf-transform (weld, dedup, prune; no compression, so the game
// needs no decoder) and writes `public/models/<our-name>.glb`. `--static` first strips the skeleton and the
// animations and the normals (an animal is kept in its rest pose; the game recomputes smooth normals) and simplifies it to about a third of the triangles (it stays small on screen).
// `--clips=Walk` keeps the skeleton and only the named clips (the ones inside the GLB, never the .mjs),
// strips the normals, simplifies to about half and resamples the clips. `--clips=` alone keeps just the skeleton
// (the draft horse of chapter 6, `--clips= --full`: the game works out how it walks).
// `--variant={"boomLength":4.8}` takes the GLB of a geometry remix (`/cdn/<id>-remix.glb`) instead of the default.
// `--paint=#5e6b48>#5d6159,...` repaints a colour zone: the vertices whose COLOR_0 is exactly that albedo
// (the zones listed in the asset's -params.json). `--lamp=#e4dcc6` moves the faces of a zone into a
// primitive with the material "Lamp", so the kit draws it emissive (the blackout lamp's slot).
// `--quantize` stores positions, normals and colours as small integers (KHR_mesh_quantization, read by three
// without a decoder): about half the size, for the flat-shaded props whose normals keep every face apart.
// `--join` merges all parts into one mesh per material (for props that never move: one draw call each).
// `--drop=wheel-` empties the meshes under every node whose name starts so (the nodes stay, to hang our own on).
// `--trim=steer-front:0.3` takes away the loose pieces of a node that reach further forward (+Z) than that many
// metres from its pivot (the pole of the wagon: our horse walks between shafts of our own).
// `--full`, with `--clips`, keeps every triangle: a harness that hugs the body goes under the skin when both are simplified.
// Then add the model to `assets/polyfork.json`; `tests/polyfork.test.ts` checks that.
const { spawnSync } = require("node:child_process");
const { createRequire } = require("node:module");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { slim } = require("./slim-glb.cjs");

const ROOT = path.join(__dirname, "..");
const [id, name, ...flags] = process.argv.slice(2);
const opt = (key) => flags.find((f) => f.startsWith(`--${key}=`))?.slice(key.length + 3);
const flag = flags.find((f) => f === "--static" || f.startsWith("--clips="));
if (!id || !name || !/^[a-z0-9_]+$/.test(name)) {
  console.error("usage: node scripts/polyfork.cjs <polyfork-id> <our-name> [--static]");
  process.exit(1);
}
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: ROOT, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")}\n${r.stdout}${r.stderr}`);
};

/** sRGB hex to the linear floats glTF keeps in COLOR_0. */
const linear = (hex) => [1, 3, 5].map((i) => {
  const c = parseInt(hex.slice(i, i + 2), 16) / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
});
const near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 0.004;

async function paint(input, output, paints, lamps) {
  const root = spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim();
  const req = createRequire(path.join(root, "@gltf-transform", "cli", "package.json"));
  const { NodeIO } = req("@gltf-transform/core");
  const io = new NodeIO();
  const doc = await io.read(input);
  const swaps = (paints || "").split(",").filter(Boolean).map((p) => p.split(">").map(linear));
  const lit = (lamps || "").split(",").filter(Boolean).map(linear);
  const lampMat = lit.length ? doc.createMaterial("Lamp") : null;
  let painted = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of [...mesh.listPrimitives()]) {
      const color = prim.getAttribute("COLOR_0");
      if (!color) continue;
      const v = [0, 0, 0];
      const isLamp = new Uint8Array(color.getCount());
      for (let i = 0; i < color.getCount(); i++) {
        color.getElement(i, v);
        isLamp[i] = lit.some((l) => near(v, l)) ? 1 : 0;
        const swap = swaps.find(([from]) => near(v, from));
        if (swap) (color.setElement(i, swap[1]), painted++);
      }
      const index = prim.getIndices();
      if (!lampMat || !index) continue;
      const keep = [], glow = [];
      for (let t = 0; t < index.getCount(); t += 3) {
        const tri = [index.getScalar(t), index.getScalar(t + 1), index.getScalar(t + 2)];
        (tri.every((k) => isLamp[k]) ? glow : keep).push(...tri);
      }
      if (!glow.length) continue;
      const Arr = index.getArray().constructor;
      index.setArray(new Arr(keep));
      const lampPrim = prim.clone().setMaterial(lampMat);
      lampPrim.setIndices(doc.createAccessor().setType("SCALAR").setArray(new Arr(glow)).setBuffer(index.getBuffer()));
      mesh.addPrimitive(lampPrim);
    }
  }
  console.log(`painted ${painted} vertices${lampMat ? ", lamp zone split off" : ""}`);
  await io.write(output, doc);
  return output;
}

/** Takes away the loose pieces (triangles that share corners) of a node that reach further than `far` along +Z. */
async function trim(input, output, name, far) {
  const root = spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim();
  const { NodeIO } = createRequire(path.join(root, "@gltf-transform", "cli", "package.json"))("@gltf-transform/core");
  const io = new NodeIO();
  const doc = await io.read(input);
  const top = doc.getRoot().listNodes().find((n) => n.getName() === name);
  const pivot = top.getWorldTranslation()[2];
  let gone = 0;
  const visit = (node) => {
    for (const prim of node.getMesh()?.listPrimitives() ?? []) {
      const pos = prim.getAttribute("POSITION"), n = pos.getCount(), v = [0, 0, 0];
      const index = prim.getIndices() ? Array.from(prim.getIndices().getArray()) : [...Array(n).keys()];
      // corners at the same place belong together
      const at = new Map(), spot = [...Array(n).keys()].map((i) => {
        const key = pos.getElement(i, v).map((c) => c.toFixed(3)).join();
        return at.get(key) ?? (at.set(key, at.size), at.size - 1);
      });
      const parent = [...Array(at.size).keys()];
      const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
      for (let t = 0; t < index.length; t += 3) for (const k of [1, 2]) parent[find(spot[index[t + k]])] = find(spot[index[t]]);
      const reach = new Map(), z = node.getWorldTranslation()[2] - pivot;
      for (let i = 0; i < n; i++) reach.set(find(spot[i]), Math.max(reach.get(find(spot[i])) ?? -Infinity, pos.getElement(i, v)[2] + z));
      const keep = index.filter((_, i) => reach.get(find(spot[index[i - (i % 3)]])) <= far);
      gone += (index.length - keep.length) / 3;
      // only the corners still in use go along
      const used = [...new Set(keep)], slot = new Map(used.map((i, k) => [i, k]));
      for (const a of prim.listAttributes()) {
        const w = a.getElementSize(), from = a.getArray(), to = new from.constructor(used.length * w);
        used.forEach((i, k) => to.set(from.subarray(i * w, i * w + w), k * w));
        a.setArray(to);
      }
      prim.setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint16Array(keep.map((i) => slot.get(i)))).setBuffer(pos.getBuffer()));
    }
    node.listChildren().forEach(visit);
  };
  visit(top);
  console.log(`trimmed ${gone} triangles off ${name}`);
  await io.write(output, doc);
  return output;
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "polyfork-"));
  const raw = path.join(tmp, "raw.glb");
  const variant = opt("variant");
  const src = variant ? `https://polyfork.dev/cdn/${id}-remix.glb?p=${encodeURIComponent(variant)}` : `https://polyfork.dev/cdn/${id}.glb`;
  run("curl", ["-sSf", "-m", "120", "-o", raw, src]);
  let current = raw;
  if (opt("paint") || opt("lamp")) current = await paint(raw, path.join(tmp, "painted.glb"), opt("paint"), opt("lamp"));
  if (opt("drop")) {
    const root = spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim();
    const { NodeIO } = createRequire(path.join(root, "@gltf-transform", "cli", "package.json"))("@gltf-transform/core");
    const io = new NodeIO();
    const doc = await io.read(current);
    const bare = (n) => (n.setMesh(null), n.listChildren().forEach(bare));
    for (const n of doc.getRoot().listNodes()) if (n.getName().startsWith(opt("drop"))) bare(n);
    current = path.join(tmp, "dropped.glb");
    await io.write(current, doc);
  }
  if (opt("trim")) current = await trim(current, path.join(tmp, "trimmed.glb"), ...opt("trim").split(":"));
  const clips = flag && flag.startsWith("--clips=") ? flag.slice(8).split(",") : null;
  if (clips) {
    const root = spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim();
    const req = createRequire(path.join(root, "@gltf-transform", "cli", "package.json"));
    const { NodeIO } = req("@gltf-transform/core");
    const io = new NodeIO();
    const doc = await io.read(raw);
    const gl = doc.getRoot();
    gl.listAnimations().forEach((a) => !clips.includes(a.getName()) && a.dispose());
    for (const mesh of gl.listMeshes()) for (const prim of mesh.listPrimitives()) prim.setAttribute("NORMAL", null);
    current = path.join(tmp, "rigged.glb");
    await io.write(current, doc);
    const simple = path.join(tmp, "simple.glb");
    run("gltf-transform", ["weld", current, simple]);
    const slim = path.join(tmp, "slim.glb");
    if (flags.includes("--full")) fs.copyFileSync(simple, slim);
    else run("gltf-transform", ["simplify", simple, slim, "--ratio", "0.5", "--error", "0.02"]);
    const sampled = path.join(tmp, "sampled.glb");
    run("gltf-transform", ["resample", slim, sampled]);
    current = sampled;
  }
  if (flag === "--static") {
    // the CLI ships the library; resolve it from there instead of adding a dependency to the project
    const root = spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim();
    const req = createRequire(path.join(root, "@gltf-transform", "cli", "package.json"));
    const { NodeIO } = req("@gltf-transform/core");
    const io = new NodeIO();
    const doc = await io.read(raw);
    const gl = doc.getRoot();
    gl.listAnimations().forEach((a) => a.dispose());
    gl.listNodes().forEach((n) => n.getSkin() && n.setSkin(null));
    gl.listSkins().forEach((s) => s.dispose());
    for (const mesh of gl.listMeshes()) for (const prim of mesh.listPrimitives()) for (const sem of ["JOINTS_0", "WEIGHTS_0", "NORMAL"]) prim.setAttribute(sem, null);
    current = path.join(tmp, "static.glb");
    await io.write(current, doc);
    const simple = path.join(tmp, "simple.glb");
    run("gltf-transform", ["weld", current, simple]);
    const slim = path.join(tmp, "slim.glb");
    run("gltf-transform", ["simplify", simple, slim, "--ratio", "0.35", "--error", "0.1"]);
    current = slim;
  }
  const out = path.join(ROOT, "public", "models", `${name}.glb`);
  if (flags.includes("--join")) {
    // clips (the notice board's fluttering bills) pin their nodes apart: a still prop does not need them
    const root = spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim();
    const { NodeIO } = createRequire(path.join(root, "@gltf-transform", "cli", "package.json"))("@gltf-transform/core");
    const io = new NodeIO();
    const doc = await io.read(current);
    doc.getRoot().listAnimations().forEach((anim) => anim.dispose());
    const still = path.join(tmp, "still.glb");
    await io.write(still, doc);
    const flat = path.join(tmp, "flat.glb");
    run("gltf-transform", ["flatten", still, flat]);
    current = path.join(tmp, "joined.glb");
    run("gltf-transform", ["join", flat, current]);
  }
  const a = path.join(tmp, "a.glb");
  run("gltf-transform", ["dedup", current, a]);
  run("gltf-transform", ["prune", a, out]);
  if (flags.includes("--quantize")) run("gltf-transform", ["quantize", out, out, "--quantize-position", "12", "--quantize-normal", "8", "--quantize-color", "8"]);
  slim(out, !clips); // smaller numbers, and no motion clips on a still prop
  const kb = Math.round(fs.statSync(out).size / 1024);
  console.log(`${id} -> public/models/${name}.glb  ${kb} KB${kb > 250 ? "  OVER the 250 KB budget!" : ""}`);
  fs.rmSync(tmp, { recursive: true, force: true });
})();
