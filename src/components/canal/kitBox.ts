import * as THREE from "three";
import { KIND, SEED } from "./detailShader";
import { addParts } from "./parts";

/** A box that wears the kit material (`MATERIALS.flat`): a colour plus a surface kind per vertex. */
export function kitBox(w: number, h: number, d: number, color: string, kind: keyof typeof KIND) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.deleteAttribute("uv");
  const n = g.attributes.position.count;
  const c = new THREE.Color(color);
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [c.r, c.g, c.b][i % 3]), 3));
  const seed = addParts(g, false);
  g.setAttribute("kind", new THREE.BufferAttribute(seed.map((s) => KIND[kind] + s * SEED), 1));
  return g;
}
