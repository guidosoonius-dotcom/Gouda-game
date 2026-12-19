"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { useModel, url } from "@/components/canal/Kit";
import { useFigure } from "@/components/canal/Figure";
import { sit } from "@/components/canal/poses";
import { prefersStill } from "@/lib/still";
import { TUNING } from "@/game/tuning";
import { ROAD, type RideSim } from "./sim";

/** Where the horse stands in front of the wagon, in the wagon's own frame (its front is +Z). */
const HORSE_Z = 2.0;
/** Metres the horse travels in one loop of its walk clip. */
const STRIDE = 2.6;
const WHEEL_R = 0.5;
/** The load: rows across the box, layers on top, and where the box floor is. */
const ROWS = { x: [-0.42, 0.42], z: [-2.55, -2.05, -1.55, -1.05, -0.55, -0.05], y: 1.0, layer: 0.27 };
const SLOTS = (() => {
  const out: THREE.Vector3[] = [];
  for (let layer = 0; layer < 4; layer++)
    for (const z of ROWS.z) for (const x of ROWS.x) out.push(new THREE.Vector3(x + (layer % 2 ? 0.06 : -0.06), ROWS.y + layer * ROWS.layer, z));
  return out;
})();
const FALLEN_MAX = 24;

/** The draft horse with its own walk clip, played by distance so the hooves do not slide. */
function Horse({ sim }: { sim: React.RefObject<RideSim> }) {
  const gltf = useGLTF(url("paard"));
  const { root, mixer, action } = useMemo(() => {
    const root = clone(gltf.scene);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 });
    root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh) return;
      m.material = mat;
      m.castShadow = true;
      m.frustumCulled = false;
    });
    const mixer = new THREE.AnimationMixer(root);
    const action = mixer.clipAction(gltf.animations[0]);
    action.play();
    return { root, mixer, action };
  }, [gltf]);
  useEffect(() => () => void mixer.stopAllAction(), [mixer]);
  const walked = useRef(0);
  useFrame((_, delta) => {
    const s = sim.current;
    walked.current += s.v * Math.min(delta, 0.05);
    const d = action.getClip().duration;
    // standing: the clip waits on its first frame; walking: one loop per stride
    mixer.setTime(((walked.current / STRIDE) % 1) * d);
  });
  return <primitive object={root} position={[0, 0, HORSE_Z]} />;
}

/** Horse, wagon, the sacks on it (leaning with the load), the courier on the box, and the camera. */
export function RideCart({ sim }: { sim: React.RefObject<RideSim> }) {
  const wagon = useModel("wagen");
  const zak = useModel("zak");
  const fig = useFigure("koerier");
  const { camera } = useThree();
  const group = useRef<THREE.Group>(null);
  const load = useRef<THREE.Group>(null);
  const onCart = useRef<THREE.InstancedMesh>(null);
  const fallen = useRef<THREE.InstancedMesh>(null);
  const look = useRef(new THREE.Vector3());
  const lean = useRef(0);
  const turned = useRef(0);
  const sack = useMemo(() => {
    let mesh: THREE.Mesh | undefined;
    zak.traverse((o) => (o as THREE.Mesh).isMesh && !mesh && (mesh = o as THREE.Mesh));
    return mesh!;
  }, [zak]);
  const wheels = useMemo(() => ["wheel-rl", "wheel-rr", "wheel-fl", "wheel-fr"].map((n) => wagon.getObjectByName(n)).filter(Boolean) as THREE.Object3D[], [wagon]);
  const seat = useMemo(() => ({ hip: new THREE.Vector3(), feet: [new THREE.Vector3(), new THREE.Vector3()] as [THREE.Vector3, THREE.Vector3], hand: new THREE.Vector3(), pole: new THREE.Vector3() }), []);

  useLayoutEffect(() => {
    if (fallen.current) fallen.current.count = 0;
  }, []);

  useFrame((_, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    const g = group.current;
    if (!g) return;
    g.position.set(s.x, 0, s.z);
    g.rotation.y = Math.PI + s.yaw;
    turned.current += (s.v * dt) / WHEEL_R;
    for (const w of wheels) w.rotation.x = turned.current;

    // the load leans with the sim's tilt (a little exaggerated so it reads from above)
    lean.current += (s.tilt - lean.current) * (1 - Math.exp(-10 * dt));
    if (load.current) {
      load.current.rotation.z = -lean.current * 0.32;
      load.current.position.x = -lean.current * 0.18;
    }
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const one = new THREE.Vector3(1, 1, 1);
    if (onCart.current) {
      const n = Math.min(SLOTS.length, Math.round((s.onCart / TUNING.ride.sacks) * SLOTS.length));
      onCart.current.count = n;
      for (let i = 0; i < n; i++) {
        q.setFromEuler(new THREE.Euler(0, ((i * 7) % 5) * 0.04 - 0.08, 0));
        onCart.current.setMatrixAt(i, m.compose(SLOTS[i], q, one));
      }
      onCart.current.instanceMatrix.needsUpdate = true;
    }
    if (fallen.current) {
      const list = s.fallen.slice(-FALLEN_MAX);
      fallen.current.count = list.length;
      list.forEach((f, i) => {
        q.setFromEuler(new THREE.Euler(0, i * 1.7, 0.2));
        fallen.current!.setMatrixAt(i, m.compose(new THREE.Vector3(f.x, 0, f.z), q, one));
      });
      fallen.current.instanceMatrix.needsUpdate = true;
    }

    // the courier on the box, reins in both hands toward the horse
    g.updateMatrixWorld(true);
    fig.begin();
    g.localToWorld(seat.hip.set(0, 1.55, 0.25));
    g.localToWorld(seat.feet[0].set(0.2, 1.0, 0.75));
    g.localToWorld(seat.feet[1].set(-0.2, 1.0, 0.75));
    sit(fig, seat.hip, seat.feet, 0.35);
    for (const side of ["Left", "Right"] as const) {
      const out = side === "Left" ? 1 : -1;
      fig.reach("Arm", side, g.localToWorld(seat.hand.set(out * 0.18, 1.6, 0.75)), fig.dir(out, -1, 0, seat.pole));
    }

    // camera: high three-quarter view from behind and to the right, a little ahead of the cart
    const ease = 1 - Math.exp(-2.6 * dt);
    const sway = prefersStill() ? 0 : Math.sin(performance.now() / 900) * 0.04;
    // near the guard post, frame a little to the right so the soldier and the barrier's post are in view
    // ...and at the end turn toward the mill on the left
    const mill = Math.max(0, 1 - Math.abs(s.z - ROAD.millZ) / 30);
    const post = Math.max(0, 1 - Math.abs(s.z - ROAD.barrierZ) / 30) * 2.6 - mill * 2.5;
    camera.position.x += (s.x * 0.5 + 4.5 + post - camera.position.x) * ease;
    camera.position.y = 15 + mill * 7 + sway;
    camera.position.z += (s.z + 15 + mill * 3 - camera.position.z) * ease;
    look.current.x += (s.x * 0.6 + post - look.current.x) * ease;
    look.current.z += (s.z - 2.5 - mill * 3 - look.current.z) * ease;
    camera.lookAt(look.current);
  });

  return (
    <>
      <group ref={group}>
        <primitive object={wagon} />
        <Horse sim={sim} />
        <group ref={load}>
          <instancedMesh ref={onCart} args={[sack.geometry, sack.material, SLOTS.length]} castShadow frustumCulled={false} />
        </group>
        <primitive object={fig.root} />
      </group>
      <instancedMesh ref={fallen} args={[sack.geometry, sack.material, FALLEN_MAX]} castShadow frustumCulled={false} />
    </>
  );
}
