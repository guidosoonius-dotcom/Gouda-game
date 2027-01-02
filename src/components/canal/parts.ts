/**
 * Loose parts of a model. Every box, beam or pane of a kit model gets its own coordinates, so the
 * detail shader can lay wood grain along a beam, keep block joints off a lintel, and draw what is
 * behind a pane of glass. Per vertex: `part` = place on the part (across, along) and half its size,
 * in metres from the centre; along is the length of a beam, and up for a window. A size of 0 means
 * "no part" (round and crooked shapes): the shader falls back to a pattern in the world.
 */
import * as THREE from "three";

const V = THREE.Vector3;

/** Vertices that belong together: they share a corner of some triangle, by position. */
function components(pos: THREE.BufferAttribute, index: ArrayLike<number>) {
  const ids = new Map<string, number>();
  const at = new Int32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const key = `${Math.round(pos.getX(i) * 2000)},${Math.round(pos.getY(i) * 2000)},${Math.round(pos.getZ(i) * 2000)}`;
    let id = ids.get(key);
    if (id === undefined) ids.set(key, (id = ids.size));
    at[i] = id;
  }
  const up = Int32Array.from({ length: ids.size }, (_, i) => i);
  const root = (i: number) => {
    while (up[i] !== i) i = up[i] = up[up[i]];
    return i;
  };
  for (let t = 0; t < index.length; t += 3) {
    const a = root(at[index[t]]);
    up[root(at[index[t + 1]])] = a;
    up[root(at[index[t + 2]])] = a;
  }
  const out = new Map<number, number[]>();
  for (let i = 0; i < pos.count; i++) {
    const r = root(at[i]);
    (out.get(r) ?? out.set(r, []).get(r)!).push(i);
  }
  return [...out.values()];
}

/** The axis along which the points reach farthest (a few steps of the power method). */
function longest(points: THREE.Vector3[], c: THREE.Vector3) {
  let far = new V(0, 1, 0);
  let best = 0;
  for (const p of points) {
    const d = p.distanceToSquared(c);
    if (d > best) [best, far] = [d, p.clone().sub(c)];
  }
  const v = far.normalize();
  for (let k = 0; k < 12; k++) {
    const n = new V();
    for (const p of points) {
      const d = new V().subVectors(p, c);
      n.addScaledVector(d, d.dot(v));
    }
    v.copy(n).normalize();
  }
  return v;
}

/** How far the points reach along an axis: half the length, and where its middle lies. */
function reachOf(points: THREE.Vector3[], c: THREE.Vector3, axis: THREE.Vector3) {
  let lo = Infinity, hi = -Infinity;
  for (const q of points) {
    const d = (q.x - c.x) * axis.x + (q.y - c.y) * axis.y + (q.z - c.z) * axis.z;
    lo = Math.min(lo, d);
    hi = Math.max(hi, d);
  }
  return [(hi - lo) / 2, (hi + lo) / 2];
}

/** A number of its own for every thing of clay that is no bigger than a ridge tile; -1 for the roof itself. */
export function looseTiles(g: THREE.BufferGeometry, most = 0.6) {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const seed = new Float32Array(pos.count).fill(-1);
  const p = new V();
  for (const list of components(pos, g.index ? g.index.array : Uint32Array.from({ length: pos.count }, (_, i) => i))) {
    const box = new THREE.Box3().setFromPoints(list.map((i) => p.fromBufferAttribute(pos, i).clone()));
    const [size, c] = [box.getSize(new V()), box.getCenter(new V())];
    if (Math.max(size.x, size.y, size.z) > most) continue;
    const s = Math.abs(Math.sin(c.x * 12.9898 + c.y * 78.233 + c.z * 37.719) * 43758.5453) % 1;
    for (const i of list) seed[i] = s;
  }
  return seed;
}

/**
 * Adds `part` to a geometry and returns a random number per vertex, the same for all of one part.
 * `upright`: the parts are panes, their length is always measured up.
 */
export function addParts(g: THREE.BufferGeometry, upright: boolean) {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nor = g.attributes.normal as THREE.BufferAttribute;
  const index = g.index ? g.index.array : Uint32Array.from({ length: pos.count }, (_, i) => i);
  const part = new Float32Array(pos.count * 4);
  const seed = new Float32Array(pos.count);
  const n = new V(), p = new V();
  for (const list of components(pos, index)) {
    const points = list.map((i) => new V().fromBufferAttribute(pos, i));
    const box = new THREE.Box3().setFromPoints(points);
    const c = box.getCenter(new V());
    const s = Math.abs(Math.sin(c.x * 12.9898 + c.y * 78.233 + c.z * 37.719) * 43758.5453) % 1;
    for (const i of list) seed[i] = s;
    if (upright) {
      // a pane: x to the right along the wall and y up it, just as the shader measures them
      const faces = new Map<string, { t: THREE.Vector3; b: THREE.Vector3; r: number[][] }>();
      list.forEach((i, k) => {
        n.fromBufferAttribute(nor, i);
        const key = `${n.x.toFixed(2)},${n.y.toFixed(2)},${n.z.toFixed(2)}`;
        let f = faces.get(key);
        if (!f) {
          const t = Math.abs(n.y) > 0.99 ? new V(1, 0, 0) : new V(n.z, 0, -n.x).normalize();
          const b = new V().crossVectors(n, t);
          faces.set(key, (f = { t, b, r: [t, b].map((a) => reachOf(points, c, a)) }));
        }
        p.subVectors(points[k], c);
        part.set([p.dot(f.t) - f.r[0][1], p.dot(f.b) - f.r[1][1], f.r[0][0], f.r[1][0]], i * 4);
      });
      continue;
    }
    const a0 = longest(points, c);
    // the widest face that runs along that axis gives the second one
    let a1 = new V();
    let most = 0;
    const tally = new Map<string, number>();
    for (const i of list) {
      n.fromBufferAttribute(nor, i);
      if (Math.abs(n.dot(a0)) > 0.2) continue;
      const key = [n.x, n.y, n.z].map((v) => Math.round(Math.abs(v) * 20)).join();
      const k = (tally.get(key) ?? 0) + 1;
      tally.set(key, k);
      if (k > most) [most, a1] = [k, n.clone()];
    }
    if (most === 0) a1.set(Math.abs(a0.y) > 0.9 ? 1 : 0, Math.abs(a0.y) > 0.9 ? 0 : 1, 0);
    a1.addScaledVector(a0, -a1.dot(a0)).normalize();
    const a2 = new V().crossVectors(a0, a1);
    const reach = [a0, a1, a2].map((a) => reachOf(points, c, a));
    list.forEach((i, k) => {
      n.fromBufferAttribute(nor, i);
      p.subVectors(points[k], c);
      const [d0, d1, d2] = [n.dot(a0), n.dot(a1), n.dot(a2)].map(Math.abs);
      const on = (a: THREE.Vector3, r: number[]) => p.dot(a) - r[1];
      if (d0 > d1 && d0 > d2) part.set([on(a1, reach[1]), on(a2, reach[2]), reach[1][0], reach[2][0]], i * 4);
      else if (d1 >= d2) part.set([on(a2, reach[2]), on(a0, reach[0]), reach[2][0], reach[0][0]], i * 4);
      else part.set([on(a1, reach[1]), on(a0, reach[0]), reach[1][0], reach[0][0]], i * 4);
    });
  }
  g.setAttribute("part", new THREE.BufferAttribute(part, 4));
  return seed;
}
