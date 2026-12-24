import * as THREE from "three";
import { KIND } from "./detailShader";

/** A box that wears the kit material (`MATERIALS.flat`): a colour plus a surface kind per vertex. */
export function kitBox(w: number, h: number, d: number, color: string, kind: keyof typeof KIND) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.deleteAttribute("uv");
  const n = g.attributes.position.count;
  const c = new THREE.Color(color);
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [c.r, c.g, c.b][i % 3]), 3));
  g.setAttribute("kind", new THREE.BufferAttribute(new Float32Array(n).fill(KIND[kind]), 1));
  return g;
}
