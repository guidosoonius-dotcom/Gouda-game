import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { asset } from "@/lib/asset";

/**
 * The motions that came with the people of the drone game: one small file for all of them (`crowd.bin`,
 * packed by assets/dronegame/dress.py). Per frame the rotation of every bone in its parent, and where
 * the hips are as a part of the height of the hips, so a child takes the steps of a child.
 */
export type CrowdClip = "walk" | "stroll" | "run" | "cycle" | "push" | "pull" | "talk" | "look" | "bag" | "steer" | "sit";
interface Head {
  name: CrowdClip;
  frames: number;
  duration: number;
  /** How far one cycle goes, as a part of the height of the hips. */
  stride: number;
  at: number;
}

const URL = asset("/models/crowd.bin");
const ROW = 91; // 22 rotations and one place
const A = new THREE.Quaternion();
const B = new THREE.Quaternion();

export class Moves {
  readonly bones: string[];
  readonly clips = new Map<string, Head>();
  private readonly rows: Int16Array;

  constructor(file: ArrayBuffer) {
    const size = new DataView(file).getUint32(0, true);
    const head = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, size))) as { bones: string[]; clips: Head[] };
    this.bones = head.bones;
    for (const c of head.clips) this.clips.set(c.name, c);
    this.rows = new Int16Array(file, 4 + size);
  }

  /** Mixes the pose of a clip at `t` seconds into the bones, and the place of the hips into `hips`. */
  apply(clip: Head, t: number, weight: number, bones: THREE.Bone[], hips: THREE.Bone, height: number, rest: THREE.Vector3) {
    const f = (((t / clip.duration) % 1) + 1) % 1 * clip.frames;
    const i = Math.min(Math.floor(f), clip.frames - 1);
    const k = f - i;
    const a = (clip.at + i) * ROW;
    const b = (clip.at + ((i + 1) % clip.frames)) * ROW;
    const r = this.rows;
    for (let n = 0; n < bones.length; n++) {
      A.fromArray(r, a + n * 4);
      B.fromArray(r, b + n * 4);
      const s = (A.dot(B) < 0 ? -k : k);
      A.set(A.x * (1 - k) + B.x * s, A.y * (1 - k) + B.y * s, A.z * (1 - k) + B.z * s, A.w * (1 - k) + B.w * s).normalize();
      if (weight >= 1) bones[n].quaternion.copy(A);
      else bones[n].quaternion.slerp(A, weight);
    }
    const at = (axis: number) => ((r[a + 88 + axis] * (1 - k) + r[b + 88 + axis] * k) / 8192) * height;
    hips.position.x += (rest.x + at(0) - hips.position.x) * weight;
    hips.position.y += (rest.y + at(1) - hips.position.y) * weight;
    hips.position.z += (rest.z + at(2) - hips.position.z) * weight;
  }
}

const files = new WeakMap<ArrayBuffer, Moves>();
const binary = (l: unknown) => void (l as THREE.FileLoader).setResponseType("arraybuffer");
export function useMoves() {
  const file = useLoader(THREE.FileLoader, URL, binary) as ArrayBuffer;
  let m = files.get(file);
  if (!m) files.set(file, (m = new Moves(file)));
  return m;
}
export const preloadMoves = () => useLoader.preload(THREE.FileLoader, URL, binary);
