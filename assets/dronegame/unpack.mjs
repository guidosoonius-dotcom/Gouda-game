// Unpacks the chosen models of the drone game (dronegame, same owner; made there with Higgsfield) into
// plain GLB files, which `dress.py` turns into the ones this game uses.
//   node assets/dronegame/unpack.mjs PATH_TO_DRONEGAME OUT
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";
import { MeshoptSimplifier } from "meshoptimizer"; // comes along with @types/three
const R = `${process.argv[2]}/src/`;
const OUT = process.argv[3];
mkdirSync(OUT, { recursive: true });
const FIJN = 4095;

class Pack {
  constructor(file) {
    this.a = inflateRawSync(Buffer.from(readFileSync(file, "utf8"), "base64"));
    const n = this.a.readUInt32LE(0);
    this.kop = JSON.parse(this.a.subarray(4, 4 + n).toString("utf8"));
    this.o = 4 + n;
  }
  een(n, out, from, step) { let v = 0; for (let i = 0; i < n; i++) out[from + i * step] = v = (v + this.a[this.o + i]) & 255; this.o += n; }
  bytes(n, k) { const out = new Uint8Array(n * 4); for (let j = 0; j < k; j++) this.een(n, out, j, 4); return out; }
  paar(n, i) { return this.a[this.o + i] | (this.a[this.o + n + i] << 8); }
  twee(n) { const out = new Int32Array(n); let v = 0; for (let i = 0; i < n; i++) { const z = this.paar(n, i); v += z & 1 ? -((z + 1) >> 1) : z >> 1; out[i] = v; } this.o += 2 * n; return out; }
  hoeken(n, k) {
    const ix = new Uint16Array(k), voor = new Int32Array(n * 4), rand = new Map(), key = (p, q) => (p < q ? p * 65536 + q : q * 65536 + p);
    let top = 0;
    for (let i = 0; i < k; i++) { const d = this.paar(k, i); ix[i] = top - d; if (!d) top++; }
    this.o += 2 * k; top = 0;
    for (let i = 0; i < k; i += 3) {
      for (let j = 0; j < 3; j++) {
        if (ix[i + j] !== top) continue;
        const p = ix[i + ((j + 1) % 3)], q = ix[i + ((j + 2) % 3)], pw = p < top, qw = q < top;
        if (pw && qw) { const c = rand.get(key(p, q)); voor.set(c === undefined ? [p, q, 0, 1] : [p, q, c, 0], top * 4); }
        else { const v = pw ? p : qw ? q : Math.max(top - 1, 0); voor.set([v, v, v, top ? 0 : 2], top * 4); }
        top++;
      }
      for (let j = 0; j < 3; j++) rand.set(key(ix[i + ((j + 1) % 3)], ix[i + ((j + 2) % 3)]), ix[i + j]);
    }
    return [ix, voor];
  }
  rest(n, voor) {
    const q = new Int32Array(n);
    for (let i = 0; i < n; i++) { const z = this.paar(n, i), a = q[voor[i * 4]], b = q[voor[i * 4 + 1]], m = voor[i * 4 + 3]; q[i] = (m === 0 ? a + b - q[voor[i * 4 + 2]] : m === 1 ? (a + b) >> 1 : 0) + (z & 1 ? -((z + 1) >> 1) : z >> 1); }
    this.o += 2 * n; return q;
  }
  vorm(m, bones) {
    const [n, k, ...r] = m, s = r[3] / FIJN, [ix, voor] = this.hoeken(n, k), pos = new Float32Array(n * 3);
    const q = [0, 1, 2].map(() => this.rest(n, voor)), uv = new Float32Array(n * 2), norm = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) pos[i * 3 + j] = r[j] + q[j][i] * s;
    for (let j = 0; j < 2; j++) { const u = this.rest(n, voor); for (let i = 0; i < n; i++) uv[i * 2 + j] = u[i] / FIJN; }
    let bot = null;
    if (!bones) {
      const a = new Uint8Array(n * 2); this.een(n, a, 0, 2); this.een(n, a, 1, 2);
      for (let i = 0; i < n; i++) { const u = a[i * 2] / 127.5 - 1, v = a[i * 2 + 1] / 127.5 - 1, z = 1 - Math.abs(u) - Math.abs(v), x = z < 0 ? (1 - Math.abs(v)) * (u < 0 ? -1 : 1) : u, y = z < 0 ? (1 - Math.abs(u)) * (v < 0 ? -1 : 1) : v, l = 1 / Math.hypot(x, y, z); norm.set([x * l, y * l, z * l], i * 3); }
    } else {
      bot = new Uint8Array(n * 4); for (let j = 0; j < 3; j++) this.een(n, bot, j, 4);
      const same = new Map(), who = new Uint16Array(n), N = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const c = q[0][i] * 16777216 + q[1][i] * 4096 + q[2][i], v = same.get(c); if (v === undefined) same.set(c, i); who[i] = v ?? i; }
      for (let i = 0; i < k; i += 3) {
        const [A, B, D] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3], a = pos[B] - pos[A], b = pos[B + 1] - pos[A + 1], c = pos[B + 2] - pos[A + 2], d = pos[D] - pos[A], e = pos[D + 1] - pos[A + 1], f = pos[D + 2] - pos[A + 2], x = b * f - c * e, y = c * d - a * f, z = a * e - b * d;
        for (let j = 0; j < 3; j++) { const o = who[ix[i + j]] * 3; N[o] += x; N[o + 1] += y; N[o + 2] += z; }
      }
      for (let i = 0; i < n; i++) { const o = who[i] * 3, l = 1 / Math.max(Math.hypot(N[o], N[o + 1], N[o + 2]), 1e-12); norm.set([N[o] * l, N[o + 1] * l, N[o + 2] * l], i * 3); }
    }
    return { n, ix, pos, norm, uv, bot };
  }
}
function mirror(v) {
  const n = v.n, k = v.ix.length, pos = new Float32Array(n * 6), norm = new Float32Array(n * 6), uv = new Float32Array(n * 4), ix = new Uint16Array(k * 2);
  pos.set(v.pos); pos.set(v.pos, n * 3); norm.set(v.norm); norm.set(v.norm, n * 3); uv.set(v.uv); uv.set(v.uv, n * 2); ix.set(v.ix);
  for (let i = 0; i < n; i++) { pos[(n + i) * 3] *= -1; norm[(n + i) * 3] *= -1; }
  for (let i = 0; i < k; i += 3) { ix[k + i] = v.ix[i] + n; ix[k + i + 1] = v.ix[i + 2] + n; ix[k + i + 2] = v.ix[i + 1] + n; }
  return { n: n * 2, pos, norm, uv, ix, bot: null };
}
/** Bones as in the drone game: 22 of them, named as our own figures have them. */
export const BONES = ["Hips", "Spine02", "Spine01", "Spine", "neck", "Head", "LeftShoulder", "LeftArm", "LeftForeArm", "LeftHand", "RightShoulder", "RightArm", "RightForeArm", "RightHand", "LeftUpLeg", "LeftLeg", "LeftFoot", "LeftToeBase", "RightUpLeg", "RightLeg", "RightFoot", "RightToeBase"];
const PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20];
function glb(file, v, rest) {
  const parts = [], views = [], acc = [];
  let len = 0;
  const add = (buf, target) => { const b = Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength), pad = (4 - (b.length % 4)) % 4; views.push({ buffer: 0, byteOffset: len, byteLength: b.length, ...(target ? { target } : {}) }); parts.push(b, Buffer.alloc(pad)); len += b.length + pad; return views.length - 1; };
  const min = [9, 9, 9], max = [-9, -9, -9];
  for (let i = 0; i < v.n; i++) for (let j = 0; j < 3; j++) { min[j] = Math.min(min[j], v.pos[i * 3 + j]); max[j] = Math.max(max[j], v.pos[i * 3 + j]); }
  acc.push({ bufferView: add(v.pos, 34962), componentType: 5126, count: v.n, type: "VEC3", min, max });
  acc.push({ bufferView: add(v.norm, 34962), componentType: 5126, count: v.n, type: "VEC3" });
  acc.push({ bufferView: add(v.uv, 34962), componentType: 5126, count: v.n, type: "VEC2" });
  acc.push({ bufferView: add(v.ix, 34963), componentType: 5123, count: v.ix.length, type: "SCALAR" });
  const attributes = { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 }, nodes = [{ mesh: 0, name: "body" }];
  let skins;
  if (v.bot && rest) {
    const j = new Uint8Array(v.n * 4), w = new Float32Array(v.n * 4);
    for (let i = 0; i < v.n; i++) { j[i * 4] = v.bot[i * 4]; j[i * 4 + 1] = v.bot[i * 4 + 1]; w[i * 4] = v.bot[i * 4 + 2] / 255; w[i * 4 + 1] = 1 - w[i * 4]; if (j[i * 4] === j[i * 4 + 1]) { w[i * 4] = 1; w[i * 4 + 1] = 0; } }
    acc.push({ bufferView: add(j, 34962), componentType: 5121, count: v.n, type: "VEC4" }); attributes.JOINTS_0 = 4;
    acc.push({ bufferView: add(w, 34962), componentType: 5126, count: v.n, type: "VEC4" }); attributes.WEIGHTS_0 = 5;
    const ibm = new Float32Array(22 * 16);
    rest.forEach((p, i) => { ibm.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -p[0], -p[1], -p[2], 1], i * 16); });
    acc.push({ bufferView: add(ibm), componentType: 5126, count: 22, type: "MAT4" });
    rest.forEach((p, i) => { const o = PARENT[i], q = o < 0 ? [0, 0, 0] : rest[o]; nodes.push({ name: BONES[i], translation: p.map((x, a) => x - q[a]) }); });
    PARENT.forEach((o, i) => { if (o >= 0) (nodes[1 + o].children ??= []).push(1 + i); });
    nodes[0].skin = 0; skins = [{ joints: rest.map((_, i) => 1 + i), inverseBindMatrices: 6, skeleton: 1 }];
  }
  const json = { asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: skins ? [0, 1] : [0] }], nodes, ...(skins ? { skins } : {}), meshes: [{ primitives: [{ attributes, indices: 3, material: 0 }] }], materials: [{ name: "Body" }], accessors: acc, bufferViews: views, buffers: [{ byteLength: len }] };
  let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 32)]);
  const bin = Buffer.concat(parts), head = Buffer.alloc(12), a = Buffer.alloc(8), b = Buffer.alloc(8);
  head.write("glTF"); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + js.length + bin.length, 8); a.writeUInt32LE(js.length, 0); a.write("JSON", 4); b.writeUInt32LE(bin.length, 0); b.write("BIN\0", 4);
  writeFileSync(file, Buffer.concat([head, a, js, b, bin]));
}
/** The detailed version with fewer triangles, for who comes close now and then: they go from the coat and the legs, face and hands stay as they are. */
function lighter(v, triangles) {
  const HEAD_AND_HANDS = [4, 5, 9, 13], lock = new Uint8Array(v.n), look = new Float32Array(v.n * 5);
  for (let i = 0; i < v.n; i++) {
    const [a, b, w] = v.bot.subarray(i * 4);
    lock[i] = HEAD_AND_HANDS.includes(w > 127 ? a : b) ? 1 : 0;
    look.set([...v.norm.subarray(i * 3, i * 3 + 3), ...v.uv.subarray(i * 2, i * 2 + 2)], i * 5);
  }
  const [ix] = MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(v.ix), v.pos, 3, look, 5, [0.4, 0.4, 0.4, 1, 1], lock, triangles * 3, 0.05);
  const kept = [...new Set(ix)], to = new Map(kept.map((k, i) => [k, i])), n = kept.length;
  const pick = (from, w) => { const out = new from.constructor(n * w); kept.forEach((k, i) => out.set(from.subarray(k * w, k * w + w), i * w)); return out; };
  return { n, ix: Uint16Array.from(ix, (k) => to.get(k)), pos: pick(v.pos, 3), norm: pick(v.norm, 3), uv: pick(v.uv, 2), bot: pick(v.bot, 4) };
}
/** pack, picture, and the models taken from it */
const THINGS = ["tjalk", "sloep", "zwaan", "eend", "eendin"];
const NEAR = { grijs: 1600, wol: 1600 };
await MeshoptSimplifier.ready;
const PEOPLE = { "beeld/later/mensen": ["grijs", "jas", "kaasboer", "oma", "wol", "hijab", "meisje", "jongen"], "amstelveen/beeld/data/mensen": ["pak"] };
for (const pack of ["beide", "goud", "pijpaarde"]) {
  const P = new Pack(`${R}beeld/later/spullen-${pack}.txt`);
  copyFileSync(`${R}beeld/later/spullen-${pack}.webp`, `${OUT}/spullen-${pack}.webp`);
  for (const k of P.kop) k.lod.forEach((m, l) => {
    const v = P.vorm(m);
    P.bytes(m[0], 3);
    if (THINGS.includes(k.naam)) glb(`${OUT}/${k.naam}_${l}@spullen-${pack}.glb`, k.half ? mirror(v) : v);
  });
}
for (const [pack, names] of Object.entries(PEOPLE)) {
  const P = new Pack(`${R}${pack}.txt`), tag = pack.startsWith("beeld") ? "mensen" : "mensen-a";
  copyFileSync(`${R}${pack}.webp`, `${OUT}/${tag}.webp`);
  for (const w of P.kop.wie) w.lod.forEach(([laag, ...m], l) => {
    const v = P.vorm(m, true);
    if (!names.includes(w.naam)) return;
    glb(`${OUT}/${w.naam}_${l}@${tag}@${laag}.glb`, v, w.rust);
    if (!l && NEAR[w.naam]) glb(`${OUT}/${w.naam}_near@${tag}@${laag}.glb`, lighter(v, NEAR[w.naam]), w.rust);
  });
  // the motions: per frame and per bone a rotation in the world, and the place of the hips
  const clips = P.kop.klips.map((k) => {
    const q = new Float32Array(k.n * 88), h = new Float32Array(k.n * 3);
    for (let j = 0; j < 88; j++) P.twee(k.n).forEach((v, f) => (q[f * 88 + j] = v / 4000));
    for (let j = 0; j < 3; j++) P.twee(k.n).forEach((v, f) => (h[f * 3 + j] = v / 4000));
    return { ...k, q: Array.from(q), h: Array.from(h) };
  });
  writeFileSync(`${OUT}/clips-${tag}.json`, JSON.stringify(clips));
}
