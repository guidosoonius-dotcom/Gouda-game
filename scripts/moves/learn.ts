import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { Figure, type Clip } from "@/components/canal/Figure";
import { Moves } from "@/components/canal/moves";

/**
 * Reads one stride of our own recorded walk and run into a handful of waves (`src/components/rooftop/moves/stride.ts`):
 * where a foot, a hand and an elbow are, how the hips and the chest turn. Left and right are averaged, half a stride apart.
 *   open http://127.0.0.1:3150/learn.html, or: node scripts/moves/learn.cjs
 */
const N = 48;
const HARMONICS = 4;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

function measure(f: Figure, clip: Clip, strides = 1, from = 0) {
  f.root.updateWorldMatrix(true, true);
  const world = (n: string) => f.bone[n].getWorldQuaternion(new THREE.Quaternion());
  const rest = Object.fromEntries(Object.keys(f.bone).map((n) => [n, world(n).invert()]));
  const turn = (n: string) => new THREE.Euler().setFromQuaternion(world(n).multiply(rest[n]), "YXZ");
  const ankle = f.at("LeftFoot").y;
  const long = (a: string, b: string, c: string) => f.at(a).distanceTo(f.at(b)) + f.at(b).distanceTo(f.at(c));
  const leg = long("LeftUpLeg", "LeftLeg", "LeftFoot");
  const arm = long("LeftArm", "LeftForeArm", "LeftHand");
  const stand = f.at("Hips").y;
  const rows: number[][] = [];
  for (let i = 0; i < N; i++) {
    f.begin();
    f.clip(clip, ((i / N + from) * f.duration(clip)) / strides);
    f.root.updateWorldMatrix(true, true);
    const hips = turn("Hips"), chest = turn("Spine"), head = turn("Head");
    // arms as seen from the chest, without its forward bend and its turn
    const flat = new THREE.Quaternion().setFromEuler(chest).invert();
    const row = [f.at("Hips").y - stand, hips.y, hips.z, chest.y, chest.z, hips.x, chest.x, head.x];
    for (const side of ["Left", "Right"] as const) {
      const s = side === "Left" ? 1 : -1;
      const foot = f.at(`${side}Foot`), toe = f.at(`${side}ToeBase`);
      const shoulder = f.at(`${side}Arm`);
      const hand = f.at(`${side}Hand`).sub(shoulder).applyQuaternion(flat), elbow = f.at(`${side}ForeArm`).sub(shoulder).applyQuaternion(flat);
      const down = Math.atan2(foot.y - toe.y, Math.hypot(toe.x - foot.x, toe.z - foot.z));
      row.push(s * foot.x, (foot.y - ankle) / leg, foot.z / leg, down, (s * hand.x) / arm, hand.y / arm, hand.z / arm, (s * elbow.x) / arm, elbow.y / arm, elbow.z / arm);
    }
    rows.push(row);
  }
  return rows;
}

const wave = (values: number[]) => {
  const c = [values.reduce((a, b) => a + b, 0) / N];
  for (let h = 1; h <= HARMONICS; h++) {
    let a = 0, b = 0;
    values.forEach((v, i) => ((a += v * Math.cos((2 * Math.PI * h * i) / N)), (b += v * Math.sin((2 * Math.PI * h * i) / N))));
    c.push((2 * a) / N, (2 * b) / N);
  }
  return c.map((v) => +v.toFixed(4));
};

function fold(rows: number[][]) {
  const half = (i: number) => rows[(i + N / 2) % N];
  const both = (k: number, sign: number) => rows.map((r, i) => (r[k] + sign * half(i)[k]) / 2);
  const side = (k: number) => rows.map((r, i) => (r[8 + k] + half(i)[18 + k]) / 2);
  const names = ["footX", "footY", "footZ", "tip", "handX", "handY", "handZ", "elbowX", "elbowY", "elbowZ"];
  const mean = (k: number) => +(rows.reduce((a, r) => a + r[k], 0) / N).toFixed(3);
  return {
    bounce: wave(both(0, 1)), hipYaw: wave(both(1, -1)), hipRoll: wave(both(2, -1)), chestYaw: wave(both(3, -1)), chestRoll: wave(both(4, -1)),
    ...Object.fromEntries(names.map((n, k) => [n, wave(side(k))])), lean: [mean(5), mean(6), mean(7)],
  };
}

(async () => {
  const k = await loader.loadAsync("/models/koerier.glb"), h = await loader.loadAsync("/models/heer.glb");
  const moves = new Moves(await (await fetch("/models/crowd.bin")).arrayBuffer());
  const run = fold(measure(new Figure(k.scene, k.animations), "run"));
  const walk = fold(measure(new Figure(h.scene, moves), "walk"));
  Object.assign(window, { learned: { run, walk }, ready: true });
})();
