/* eslint-disable */
// Halves the vertex data of a kit model without a decoder in the game: 16-bit positions, 8-bit normals,
// 16-bit colours and texture coordinates (KHR_mesh_quantization, which three.js reads as it is). The
// scale and the offset that belong to the numbers go on a child node of their own, marked `extras.q`, so
// named nodes keep their pivots (oars, legs, heads); `flatten.ts` works them back into the vertices.
// A model with a skeleton or motion clips keeps its positions (they belong to the bind pose); there the
// weights, joints, colours and the turns of the bones get smaller, and a bone that never moves keeps one turn.
// Corners that are the same in everything are kept once.
//   node scripts/slim-glb.cjs [--still] FILE...   (--still drops motion clips the game does not play; a file that has been done before is left alone)
const fs = require("node:fs");

const F32 = 5126, I16 = 5122, I8 = 5120, U16 = 5123, U8 = 5121;
const WIDE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };

/** The pieces of a new binary: every one starts at a multiple of four. */
function packer() {
  const chunks = [], views = [], accessors = [];
  let size = 0;
  const view = (buf, extra) => {
    const pad = Buffer.alloc((4 - (buf.length % 4)) % 4);
    views.push({ buffer: 0, byteOffset: size, byteLength: buf.length, ...extra });
    chunks.push(buf, pad);
    size += buf.length + pad.length;
    return views.length - 1;
  };
  const add = (buf, accessor, target, byteStride) => {
    accessors.push({ bufferView: view(buf, { ...(byteStride ? { byteStride } : {}), ...(target ? { target } : {}) }), ...accessor });
    return accessors.length - 1;
  };
  return { chunks, views, accessors, view, add, size: () => size };
}

function write(file, json, { chunks, views, accessors, size }) {
  json.accessors = accessors;
  json.bufferViews = views;
  json.buffers = [{ byteLength: size() }];
  for (const k of ["extensionsUsed", "extensionsRequired"]) json[k] = [...new Set([...(json[k] ?? []), "KHR_mesh_quantization"])];
  let text = Buffer.from(JSON.stringify(json), "utf8");
  text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
  const head = Buffer.alloc(20), mid = Buffer.alloc(8);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + text.length + size(), 8);
  head.writeUInt32LE(text.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  mid.writeUInt32LE(size(), 0); mid.writeUInt32LE(0x004e4942, 4);
  fs.writeFileSync(file, Buffer.concat([head, text, mid, ...chunks]));
}

/** Numbers of an accessor, normalised ones worked out. */
function numbers(json, bin, i) {
  const a = json.accessors[i], v = json.bufferViews[a.bufferView], w = WIDE[a.type], one = BYTES[a.componentType];
  const step = v.byteStride ?? w * one, at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const get = { 5120: "readInt8", 5121: "readUInt8", 5122: "readInt16LE", 5123: "readUInt16LE", 5125: "readUInt32LE", 5126: "readFloatLE" }[a.componentType];
  const by = a.normalized ? { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType] : 1;
  const out = new Float64Array(a.count * w);
  for (let k = 0; k < a.count; k++) for (let c = 0; c < w; c++) out[k * w + c] = bin[get](at + k * step + c * one) / by;
  return out;
}

function slimRig(file, json, bin) {
  const pack = packer(), done = new Map();
  const small = (d, w, type, max, target) => {
    const n = d.length / w, stride = Math.ceil((w * (type === U8 ? 1 : 2)) / 4) * 4, out = Buffer.alloc(n * stride);
    const put = type === U8 ? "writeUInt8" : type === I16 ? "writeInt16LE" : "writeUInt16LE", b = type === U8 ? 1 : 2;
    for (let k = 0; k < n; k++) for (let c = 0; c < w; c++) out[put](Math.round(d[k * w + c] * max), k * stride + c * b);
    return pack.add(out, { componentType: type, normalized: max > 1, count: n, type: w === 4 ? "VEC4" : "VEC3" }, target, target ? stride : undefined);
  };
  const same = (i, target) => {
    if (done.has(i)) return done.get(i);
    const { bufferView, byteOffset, ...rest } = json.accessors[i], v = json.bufferViews[bufferView], one = WIDE[rest.type] * BYTES[rest.componentType];
    const step = v.byteStride ?? one, at = (v.byteOffset ?? 0) + (byteOffset ?? 0), out = Buffer.alloc(rest.count * one);
    for (let k = 0; k < rest.count; k++) bin.copy(out, k * one, at + k * step, at + k * step + one);
    done.set(i, pack.add(out, rest, target));
    return done.get(i);
  };
  const F = (i) => json.accessors[i].componentType === F32;
  for (const mesh of json.meshes ?? [])
    for (const p of mesh.primitives) {
      for (const [name, i] of Object.entries(p.attributes)) {
        const w = WIDE[json.accessors[i].type], d = () => numbers(json, bin, i);
        if (name === "JOINTS_0" && Math.max(...d()) < 256) p.attributes[name] = small(d(), 4, U8, 1, 34962);
        else if (name === "WEIGHTS_0" && F(i)) {
          // whole numbers that still add up: the heaviest bone takes the rest
          const o = d();
          for (let k = 0; k < o.length; k += 4) {
            const q = [0, 1, 2, 3].map((c) => Math.round(o[k + c] * 255)), top = q.indexOf(Math.max(...q));
            q[top] += 255 - q.reduce((a, b) => a + b, 0);
            q.forEach((v, c) => (o[k + c] = v / 255));
          }
          p.attributes[name] = small(o, 4, U8, 255, 34962);
        } else if (name === "COLOR_0" && F(i)) p.attributes[name] = small(d(), w, U16, 65535, 34962);
        else p.attributes[name] = same(i, 34962);
      }
      if (p.indices !== undefined) p.indices = same(p.indices, 34963);
    }
  for (const s of json.skins ?? []) if (s.inverseBindMatrices !== undefined) s.inverseBindMatrices = same(s.inverseBindMatrices);
  for (const an of json.animations ?? []) {
    for (const s of an.samplers) {
      const turns = an.channels.some((c) => an.samplers[c.sampler] === s && c.target.path === "rotation");
      const w = WIDE[json.accessors[s.output].type], d = numbers(json, bin, s.output), t = numbers(json, bin, s.input);
      const still = t.length > 2 && s.interpolation !== "CUBICSPLINE" && d.every((v, k) => Math.abs(v - d[k % w]) < 1e-4);
      if (still) {
        const ends = Buffer.alloc(8);
        ends.writeFloatLE(t[0], 0); ends.writeFloatLE(t[t.length - 1], 4);
        const key = `ends${t[0]},${t[t.length - 1]}`;
        if (!done.has(key)) done.set(key, pack.add(ends, { componentType: F32, count: 2, type: "SCALAR", min: [t[0]], max: [t[t.length - 1]] }));
        s.input = done.get(key);
      } else s.input = same(s.input);
      const values = still ? Float64Array.from([...d.slice(0, w), ...d.slice(0, w)]) : d;
      if (turns) s.output = small(values, 4, I16, 32767);
      else if (still) {
        const out = Buffer.alloc(values.length * 4);
        values.forEach((v, k) => out.writeFloatLE(v, k * 4));
        s.output = pack.add(out, { componentType: F32, count: 2, type: json.accessors[s.output].type });
      } else s.output = same(s.output);
    }
  }
  for (const im of json.images ?? []) {
    const v = json.bufferViews[im.bufferView], at = v.byteOffset ?? 0;
    im.bufferView = pack.view(Buffer.from(bin.subarray(at, at + v.byteLength)));
  }
  write(file, json, pack);
  return true;
}

function read(file) {
  const b = fs.readFileSync(file);
  const n = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + n).toString("utf8"));
  const bin = b.length > 28 + n ? b.subarray(28 + n, 28 + n + b.readUInt32LE(20 + n)) : Buffer.alloc(0);
  return { json, bin };
}

/** `still`: the game does not play the clips of this model (a Polyfork prop), so they go. */
function slim(file, still = false) {
  const { json, bin } = read(file);
  if (still && !json.skins?.length) delete json.animations;
  if ((json.extensionsUsed ?? []).includes("KHR_mesh_quantization")) return false;
  if (json.skins?.length || json.animations?.length) return slimRig(file, json, bin);
  if (!json.meshes?.length || (json.images ?? []).length) return false;
  const floats = (i) => {
    const a = json.accessors[i], v = json.bufferViews[a.bufferView], w = WIDE[a.type];
    const step = v.byteStride ?? w * 4, at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const out = new Float64Array(a.count * w);
    for (let k = 0; k < a.count; k++) for (let c = 0; c < w; c++) out[k * w + c] = bin.readFloatLE(at + k * step + c * 4);
    return out;
  };
  const pack = packer(), { add } = pack;
  /** Any accessor as it is, tightly packed. */
  const copied = new Map();
  const copy = (i, target) => {
    if (copied.has(i)) return copied.get(i);
    const a = json.accessors[i], v = json.bufferViews[a.bufferView], one = WIDE[a.type] * BYTES[a.componentType], step = v.byteStride ?? one;
    const at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), out = Buffer.alloc(a.count * one);
    for (let k = 0; k < a.count; k++) bin.copy(out, k * one, at + k * step, at + k * step + one);
    const { bufferView, byteOffset, ...rest } = a;
    copied.set(i, add(out, rest, target));
    return copied.get(i);
  };
  const place = [];
  json.meshes.forEach((mesh, mi) => {
    let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    const data = mesh.primitives.map((p) => floats(p.attributes.POSITION));
    for (const d of data) for (let i = 0; i < d.length; i++) (lo[i % 3] = Math.min(lo[i % 3], d[i])), (hi[i % 3] = Math.max(hi[i % 3], d[i]));
    const c = lo.map((v, i) => (v + hi[i]) / 2), h = Math.max(...lo.map((v, i) => (hi[i] - v) / 2), 1e-6);
    place[mi] = { c, h };
    mesh.primitives.forEach((p, pi) => {
      for (const [name, i] of Object.entries(p.attributes)) {
        const a = json.accessors[i], w = WIDE[a.type];
        if (a.componentType !== F32) { p.attributes[name] = copy(i, 34962); continue; }
        const d = name === "POSITION" ? data[pi] : floats(i);
        if (name === "NORMAL") {
          const out = Buffer.alloc(a.count * 4);
          for (let k = 0; k < a.count; k++) for (let x = 0; x < 3; x++) out.writeInt8(Math.round(Math.max(-1, Math.min(1, d[k * 3 + x])) * 127), k * 4 + x);
          p.attributes[name] = add(out, { componentType: I8, normalized: true, count: a.count, type: "VEC3" }, 34962, 4);
          continue;
        }
        const pos = name === "POSITION", stride = w === 2 ? 4 : 8, out = Buffer.alloc(a.count * stride);
        if (!pos && d.some((v) => v < 0 || v > 1)) { p.attributes[name] = copy(i, 34962); continue; }
        const min = Array(w).fill(Infinity), max = Array(w).fill(-Infinity);
        for (let k = 0; k < a.count; k++)
          for (let x = 0; x < w; x++) {
            const q = pos ? Math.round(((d[k * 3 + x] - c[x]) / h) * 32767) : Math.round(d[k * w + x] * 65535);
            pos ? out.writeInt16LE(q, k * stride + x * 2) : out.writeUInt16LE(q, k * stride + x * 2);
            min[x] = Math.min(min[x], q); max[x] = Math.max(max[x], q);
          }
        p.attributes[name] = add(out, { componentType: pos ? I16 : U16, normalized: true, count: a.count, type: a.type, ...(pos ? { min, max } : {}) }, 34962, stride);
      }
      if (p.indices !== undefined) p.indices = copy(p.indices, 34963);
    });
  });
  for (const node of [...json.nodes]) {
    if (node.mesh === undefined) continue;
    const { c, h } = place[node.mesh];
    json.nodes.push({ mesh: node.mesh, translation: c, scale: [h, h, h], extras: { q: 1 } });
    node.children = [...(node.children ?? []), json.nodes.length - 1];
    delete node.mesh;
  }
  write(file, json, pack);
  return true;
}
/** Corners that are the same in everything (place, normal, colour) are kept once: a model from a kit has a set of its own for every triangle. */
function weld(file) {
  const { json, bin } = read(file);
  if (json.skins?.length || json.animations?.length || (json.images ?? []).length) return false;
  const pack = packer(), done = new Map();
  let gone = 0;
  for (const p of (json.meshes ?? []).flatMap((m) => m.primitives)) {
    if (p.indices === undefined) return false;
    const key = JSON.stringify(p.attributes);
    if (!done.has(key)) {
      const parts = Object.entries(p.attributes).map(([name, i]) => {
        const { bufferView, byteOffset, ...rest } = json.accessors[i], v = json.bufferViews[bufferView], one = WIDE[rest.type] * BYTES[rest.componentType];
        return { name, rest, one, at: (v.byteOffset ?? 0) + (byteOffset ?? 0), step: v.byteStride ?? one };
      });
      const first = new Map(), kept = [], to = [];
      for (let k = 0; k < parts[0].rest.count; k++) {
        const same = parts.map((a) => bin.toString("latin1", a.at + k * a.step, a.at + k * a.step + a.one)).join("|");
        if (!first.has(same)) first.set(same, kept.push(k) - 1);
        to.push(first.get(same));
      }
      gone += to.length - kept.length;
      const attributes = {};
      for (const a of parts) {
        const stride = Math.ceil(a.one / 4) * 4, out = Buffer.alloc(kept.length * stride);
        kept.forEach((k, i) => bin.copy(out, i * stride, a.at + k * a.step, a.at + k * a.step + a.one));
        attributes[a.name] = pack.add(out, { ...a.rest, count: kept.length }, 34962, stride);
      }
      done.set(key, { attributes, to, wide: kept.length > 65535 });
    }
    const { attributes, to, wide } = done.get(key), ix = numbers(json, bin, p.indices), out = Buffer.alloc(ix.length * (wide ? 4 : 2));
    ix.forEach((v, i) => (wide ? out.writeUInt32LE(to[v], i * 4) : out.writeUInt16LE(to[v], i * 2)));
    p.attributes = attributes;
    p.indices = pack.add(out, { componentType: wide ? 5125 : U16, count: ix.length, type: "SCALAR" }, 34963);
  }
  // a handful of corners is not worth a new file: every phone would have to fetch it again
  const smaller = gone > 0 && pack.size() < bin.length * 0.95;
  if (smaller) write(file, json, pack);
  return smaller;
}
module.exports = { slim: (file, still) => [slim(file, still), weld(file)].some(Boolean) };

if (require.main === module)
  for (const file of process.argv.slice(2).filter((a) => a !== "--still")) {
    const before = fs.statSync(file).size;
    if (module.exports.slim(file, process.argv.includes("--still"))) console.log(file, `${(before / 1024).toFixed(0)} -> ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
  }
