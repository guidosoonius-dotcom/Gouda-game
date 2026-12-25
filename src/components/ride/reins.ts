import * as THREE from "three";
import { MATERIALS } from "@/components/canal/materials";

/** Pieces of a rein from the collar to the hand, and of the end that hangs down behind it. */
const RUN = 10;
const LOOSE = 4;
const RINGS = RUN + LOOSE + 1;
/** Half the width and half the thickness of the strap (m). */
const WIDE = 0.013;
const THICK = 0.004;
const LEATHER = new THREE.Color("#2a1a10");

/** Where the reins come off the collar, on the horse's own back, and which bones carry that place (`paard.glb`). */
const COLLAR = { x: 0.131, y: 1.671, z: -0.107, by: [["Spine", 0.42], ["Neck", 0.36], ["Hips", 0.22]] as const };

const P = new THREE.Vector3();
const T = new THREE.Vector3();
const POINTS = Array.from({ length: RINGS }, () => new THREE.Vector3());

/** That place in the world, on its left (1) or right (-1), wherever the horse has its neck. */
export function reinEnd(skeleton: THREE.Skeleton, side: 1 | -1, out: THREE.Vector3) {
  out.set(0, 0, 0);
  for (const [name, share] of COLLAR.by) {
    const i = skeleton.bones.findIndex((b) => b.name === name);
    out.addScaledVector(P.set(side * COLLAR.x, COLLAR.y, COLLAR.z).applyMatrix4(skeleton.boneInverses[i]).applyMatrix4(skeleton.bones[i].matrixWorld), share);
  }
  return out;
}

/** Two flat straps from the horse to the hands that hold them, sagging a little, the ends hanging down. */
export class Reins {
  readonly mesh: THREE.Mesh;
  private at = new THREE.BufferAttribute(new Float32Array(2 * RINGS * 4 * 3), 3).setUsage(THREE.DynamicDrawUsage);
  private out = new THREE.BufferAttribute(new Float32Array(2 * RINGS * 4 * 3), 3).setUsage(THREE.DynamicDrawUsage);

  constructor() {
    const g = new THREE.BufferGeometry();
    const n = 2 * RINGS * 4;
    g.setAttribute("position", this.at);
    g.setAttribute("normal", this.out);
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => LEATHER.toArray()[i % 3]), 3));
    // the kit's material, plain: no picture on it
    g.setAttribute("kind", new THREE.BufferAttribute(new Float32Array(n), 1));
    g.setAttribute("part", new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    const index: number[] = [];
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < RINGS - 1; i++)
        for (let k = 0; k < 4; k++) {
          const [a, b] = [(r * RINGS + i) * 4 + k, (r * RINGS + i) * 4 + ((k + 1) % 4)];
          index.push(a, b, b + 4, a, b + 4, a + 4);
        }
    g.setIndex(index);
    this.mesh = new THREE.Mesh(g, MATERIALS.flat);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
  }

  /** Lays one rein (0 left, 1 right) from the collar to the hand; both points in the mesh's own frame. */
  lay(rein: 0 | 1, collar: THREE.Vector3, hand: THREE.Vector3, sag: number) {
    for (let i = 0; i <= RUN; i++) {
      const k = i / RUN;
      POINTS[i].lerpVectors(collar, hand, k).y -= sag * 4 * k * (1 - k);
    }
    // through the hand, over the knee and down
    for (let i = 1; i <= LOOSE; i++) POINTS[RUN + i].set(hand.x * (1 - i * 0.05), hand.y - i * i * 0.017 - i * 0.012, hand.z - Math.sin(i * 0.8) * 0.045);
    for (let i = 0; i < RINGS; i++) {
      T.subVectors(POINTS[Math.min(RINGS - 1, i + 1)], POINTS[Math.max(0, i - 1)]).normalize();
      // the strap lies flat: its width runs across the wagon
      const [ny, nz] = [-T.z, T.y];
      for (let k = 0; k < 4; k++) {
        const across = k === 0 || k === 3 ? -1 : 1;
        const up = k < 2 ? 1 : -1;
        const v = (rein * RINGS + i) * 4 + k;
        P.set(POINTS[i].x + across * WIDE, POINTS[i].y + up * THICK * ny, POINTS[i].z + up * THICK * nz);
        this.at.setXYZ(v, P.x, P.y, P.z);
        this.out.setXYZ(v, across * 0.3, up * ny * 0.95, up * nz * 0.95);
      }
    }
    this.at.needsUpdate = this.out.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
  }
}
