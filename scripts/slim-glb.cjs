/* eslint-disable */
// Halves the vertex data of a kit model without a decoder in the game: 16-bit positions, 8-bit normals,
// 16-bit colours and texture coordinates (KHR_mesh_quantization, which three.js reads as it is). The
// scale and the offset that belong to the numbers go on a child node of their own, marked `extras.q`, so
// named nodes keep their pivots (oars, legs, heads); `flatten.ts` works them back into the vertices.
//   node scripts/slim-glb.cjs FILE...   (a file that has been done before, or has a skeleton, is left alone)
const fs = require("node:fs");

const F32 = 5126, I16 = 5122, I8 = 5120, U16 = 5123;
const WIDE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };

function read(file) {
  const b = fs.readFileSync(file);
  const n = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + n).toString("utf8"));
  const bin = b.length > 28 + n ? b.subarray(28 + n, 28 + n + b.readUInt32LE(20 + n)) : Buffer.alloc(0);
  return { json, bin };
}

function slim(file) {
  const { json, bin } = read(file);
  if (!json.meshes?.length || json.skins?.length || json.animations?.length || (json.extensionsUsed ?? []).includes("KHR_mesh_quantization") || (json.images ?? []).length) return false;
  const floats = (i) => {
    const a = json.accessors[i], v = json.bufferViews[a.bufferView], w = WIDE[a.type];
    const step = v.byteStride ?? w * 4, at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const out = new Float64Array(a.count * w);
    for (let k = 0; k < a.count; k++) for (let c = 0; c < w; c++) out[k * w + c] = bin.readFloatLE(at + k * step + c * 4);
    return out;
  };
  const chunks = [], views = [], accessors = [];
  let size = 0;
  const add = (buf, accessor, target, byteStride) => {
    const pad = Buffer.alloc((4 - (buf.length % 4)) % 4);
    views.push({ buffer: 0, byteOffset: size, byteLength: buf.length, ...(byteStride ? { byteStride } : {}), ...(target ? { target } : {}) });
    chunks.push(buf, pad);
    size += buf.length + pad.length;
    accessors.push({ bufferView: views.length - 1, ...accessor });
    return accessors.length - 1;
  };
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
  json.accessors = accessors;
  json.bufferViews = views;
  json.buffers = [{ byteLength: size }];
  for (const k of ["extensionsUsed", "extensionsRequired"]) json[k] = [...new Set([...(json[k] ?? []), "KHR_mesh_quantization"])];
  let text = Buffer.from(JSON.stringify(json), "utf8");
  text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
  const head = Buffer.alloc(20), mid = Buffer.alloc(8);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + text.length + size, 8);
  head.writeUInt32LE(text.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  mid.writeUInt32LE(size, 0); mid.writeUInt32LE(0x004e4942, 4);
  fs.writeFileSync(file, Buffer.concat([head, text, mid, ...chunks]));
  return true;
}
module.exports = { slim };

if (require.main === module)
  for (const file of process.argv.slice(2)) {
    const before = fs.statSync(file).size;
    if (slim(file)) console.log(file, `${(before / 1024).toFixed(0)} -> ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
  }
