/**
 * Prepares a kit model for drawing: bakes each material's colour into vertex colours, says per vertex
 * what it is made of (`kind`) and where it lies on its part (`part`), and merges the primitives of a
 * node, so a whole model draws in one call. Node names and hierarchy (oars, legs, heads) stay intact.
 */
import * as THREE from "three";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { KIND, SEED } from "./detailShader";
import { OWN, type Look } from "./looks";
import { kindOf, MATERIALS, SURFACE, type Kind } from "./materials";
import { addParts, looseTiles } from "./parts";

/** Surfaces that are laid out on the part they belong to (a beam, a lintel, a pane), not in the world. */
const ON_PART = new Set<number>([KIND.wood, KIND.stone, KIND.soot, KIND.paint, KIND.window, KIND.broken]);

/** The scale and offset of the 16-bit positions of a file (`scripts/slim-glb.cjs`): on the mesh itself, or on the group its primitives are in. */
const holder = (mesh: THREE.Mesh) => (mesh.userData.q ? mesh : mesh.parent?.userData.q ? mesh.parent : null);

function bake(mesh: THREE.Mesh, look: Look) {
  // Rebuild as plain float attributes: the loader's accessor types differ per primitive,
  // and geometries can only be merged when their attributes are of the same kind.
  const src = mesh.geometry;
  const material = mesh.material as THREE.MeshStandardMaterial;
  const { sat = 1, gain = 1, under = 0 } = { ...look, ...look.tone?.[material.name] };
  const leaf = kindOf(material.name) === "leaf";
  const count = src.attributes.position.count;
  let g = new THREE.BufferGeometry();
  for (const name of ["position", "normal"] as const) {
    const from = src.attributes[name];
    if (!from) continue; // normals are recomputed below
    const data = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) data.set([from.getX(i), from.getY(i), from.getZ(i)], i * 3);
    g.setAttribute(name, new THREE.BufferAttribute(data, 3));
  }
  // our own models carry their colour in the material, Polyfork's in COLOR_0 (times the material, white)
  const c = material.color;
  const vc = src.attributes.color;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const rgb = [c.r * (vc ? vc.getX(i) : 1), c.g * (vc ? vc.getY(i) : 1), c.b * (vc ? vc.getZ(i) : 1)];
    const l = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
    colors.set(rgb.map((v) => (l + (v - l) * sat) * gain), i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  if (leaf) {
    // leaf cards carry their place in the leaf atlas
    const uv = src.attributes.uv;
    const data = new Float32Array(count * 2);
    if (uv) for (let i = 0; i < count; i++) data.set([uv.getX(i), uv.getY(i)], i * 2);
    g.setAttribute("uv", new THREE.BufferAttribute(data, 2));
  }
  const real = holder(mesh);
  if (real) g.applyMatrix4(real.matrix); // a move and one scale for all axes: the normals stay as they are
  if (src.index) g.setIndex(Array.from(src.index.array));
  if (!src.attributes.normal) g.computeVertexNormals();
  if (look.smooth) g = toCreasedNormals(g, look.smooth);
  const surface = look.made?.[material.name] ? KIND[look.made[material.name]] : (SURFACE[material.name] ?? (look.kind ? KIND[look.kind] : 0));
  let clay = surface === KIND.roof ? looseTiles(g) : null;
  if (clay?.some((v) => v >= 0) && !look.smooth) {
    // a ridge tile is round; the model has a few flat strips for it
    g = toCreasedNormals(g, 0.7);
    clay = looseTiles(g);
  }
  if (under) {
    const [col, nor] = [g.attributes.color, g.attributes.normal];
    for (let i = 0; i < col.count; i++) {
      const k = 1 - under * (0.5 - 0.5 * nor.getY(i));
      col.setXYZ(i, col.getX(i) * k, col.getY(i) * k, col.getZ(i) * k);
    }
  }
  if (leaf) return g;
  const n = g.attributes.position.count;
  const seed = ON_PART.has(surface) ? addParts(g, surface === KIND.window || surface === KIND.broken) : null;
  if (!seed) g.setAttribute("part", new THREE.BufferAttribute(new Float32Array(n * 4), 4));
  const kinds = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const own = clay && clay[i] >= 0 ? KIND.clay + clay[i] * SEED : surface + (seed ? seed[i] * SEED : 0);
    kinds[i] = own + (look.own ? OWN : 0);
  }
  g.setAttribute("kind", new THREE.BufferAttribute(kinds, 1));
  return g;
}

export function flatten(root: THREE.Object3D, look: Look = {}) {
  if (root.userData.flat) return root;
  root.userData.flat = true;
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => (o as THREE.Mesh).isMesh && meshes.push(o as THREE.Mesh));
  const baked = new Map(meshes.map((m) => [m, bake(m, look)]));
  // the numbers are metres now: take the scale and the offset off again
  root.traverse((o) => void (o.userData.q && (o.position.set(0, 0, 0), o.scale.set(1, 1, 1), o.updateMatrix())));
  const merged = new Map<THREE.Object3D, Partial<Record<Kind, THREE.BufferGeometry[]>>>();
  const dress = (mesh: THREE.Mesh, kind: Kind) => {
    mesh.material = MATERIALS[kind];
    mesh.castShadow = kind !== "lamp" && !look.thin;
    mesh.receiveShadow = kind === "flat";
    return mesh;
  };
  for (const mesh of meshes) {
    const kind = kindOf((mesh.material as THREE.Material).name);
    const parent = mesh.parent!;
    // The loader turns a multi-material node into a group of anonymous primitives: merge those.
    const primitive =
      parent !== root && mesh.children.length === 0 && mesh.position.lengthSq() === 0 && Math.abs(mesh.quaternion.w) > 0.9999 && mesh.scale.x === 1;
    if (primitive) {
      const groups = merged.get(parent) ?? merged.set(parent, {}).get(parent)!;
      (groups[kind] ??= []).push(baked.get(mesh)!);
      parent.remove(mesh);
    } else {
      mesh.geometry = baked.get(mesh)!;
      dress(mesh, kind);
    }
  }
  for (const [parent, groups] of merged) {
    for (const [kind, geoms] of Object.entries(groups) as [Kind, THREE.BufferGeometry[]][]) {
      // indexed and unindexed geometries cannot be merged
      const same = geoms.every((g) => !!g.index === !!geoms[0].index) ? geoms : geoms.map((g) => (g.index ? g.toNonIndexed() : g));
      parent.add(dress(new THREE.Mesh(mergeGeometries(same, false)), kind));
    }
  }
  return root;
}
