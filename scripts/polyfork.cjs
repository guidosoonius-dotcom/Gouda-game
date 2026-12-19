/* eslint-disable */
// Brings one free Polyfork model into the game (CLAUDE.md rule 3):
//   node scripts/polyfork.cjs <polyfork-id> <our-name> [--static | --clips=Walk,Run]
// Downloads `/cdn/<id>.glb`, tidies it with gltf-transform (weld, dedup, prune; no compression, so the game
// needs no decoder) and writes `public/models/<our-name>.glb`. `--static` first strips the skeleton and the
// animations and the normals (an animal is kept in its rest pose; the game recomputes smooth normals) and simplifies it to about a third of the triangles (it stays small on screen).
// `--clips=Walk` keeps the skeleton and only the named clips (the ones inside the GLB, never the .mjs),
// strips the normals, simplifies to about half and resamples the clips (the draft horse of chapter 6).
// Then add the model to `assets/polyfork.json`; `tests/polyfork.test.ts` checks that.
const { spawnSync } = require("node:child_process");
const { createRequire } = require("node:module");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const [id, name, flag] = process.argv.slice(2);
if (!id || !name || !/^[a-z0-9_]+$/.test(name)) {
  console.error("usage: node scripts/polyfork.cjs <polyfork-id> <our-name> [--static]");
  process.exit(1);
}
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: ROOT, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")}\n${r.stdout}${r.stderr}`);
};

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "polyfork-"));
  const raw = path.join(tmp, "raw.glb");
  run("curl", ["-sSf", "-m", "60", "-o", raw, `https://polyfork.dev/cdn/${id}.glb`]);
  let current = raw;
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
    run("gltf-transform", ["simplify", simple, slim, "--ratio", "0.5", "--error", "0.02"]);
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
  const a = path.join(tmp, "a.glb");
  run("gltf-transform", ["dedup", current, a]);
  run("gltf-transform", ["prune", a, out]);
  const kb = Math.round(fs.statSync(out).size / 1024);
  console.log(`${id} -> public/models/${name}.glb  ${kb} KB${kb > 250 ? "  OVER the 250 KB budget!" : ""}`);
  fs.rmSync(tmp, { recursive: true, force: true });
})();
