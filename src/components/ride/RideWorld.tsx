"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Instanced, Model, place, preload, useModel, type ModelName } from "@/components/canal/Kit";
import { kitBox } from "@/components/canal/kitBox";
import { rng } from "@/components/canal/layout";
import { MATERIALS, setPlace } from "@/components/canal/materials";
import { Plants, type Plant } from "@/components/canal/Plants";
import { ROAD } from "./sim";
import { BRIDGE, DITCHES, HW, TOWN } from "./groundMaterial";
import { Ground, usePlanks } from "./RideGround";

const GABLES: ModelName[] = ["gevel_trap", "gevel_klok", "gevel_tuit"];
preload([...GABLES, "boom_kaal", "knotwilg", "dakhuis", "wachtpost", "molen", "zak", "wagen", "paard", "handkar", "lantaarn", "koerier", "man", "vrouw", "soldaat", "moves", "slagboom", "schilderhuis", "zandzakken", "prikkeldraad", "zijspan", "aanplakbord"]);

const CHUNK = 48;

/**
 * The sky of a grey February noon: a generated painting of a polder under low cloud, hung far behind
 * the road (it follows the camera), and the same picture as the environment map.
 */
function RideSky() {
  const { gl, scene, camera } = useThree();
  const sky = useTexture("/img/rit/sky.webp");
  const follow = useRef<THREE.Group>(null);
  useMemo(() => void (sky.colorSpace = THREE.SRGBColorSpace), [sky]);
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const equirect = sky.clone();
    equirect.mapping = THREE.EquirectangularReflectionMapping;
    equirect.needsUpdate = true;
    const env = pmrem.fromEquirectangular(equirect);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.9;
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __gl: gl, __scene: scene });
    return () => {
      scene.environment = null;
      env.dispose();
      equirect.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, sky]);
  useFrame(() => follow.current?.position.set(camera.position.x * 0.9, 0, camera.position.z));
  return (
    <group ref={follow}>
      <mesh position={[0, 52, -230]} renderOrder={-10}>
        <planeGeometry args={[620, 266]} />
        <meshBasicMaterial map={sky} fog={false} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** The plank bridge over the ditch, with rails, and the guard post and barrier just past it. */
function Bridge({ barrier }: { barrier: React.RefObject<THREE.Group | null> }) {
  const len = BRIDGE.from - BRIDGE.to;
  const zc = (BRIDGE.from + BRIDGE.to) / 2;
  const deck = usePlanks(HW * 2 + 0.4, len);
  // handrail, knee rail and posts of both sides in one mesh
  const rails = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    for (const side of [-1, 1]) {
      const x = side * (HW + 0.15);
      parts.push(kitBox(0.13, 0.1, len + 0.3, "#5a4734", "wood").translate(x, 1.02, zc), kitBox(0.06, 0.09, len, "#4a3a2c", "wood").translate(x, 0.56, zc));
      for (let i = 0; i < 7; i++) parts.push(kitBox(0.14, 1.0, 0.14, "#4a3a2c", "wood").translate(x, 0.5, BRIDGE.from - (i * len) / 6));
    }
    return mergeGeometries(parts);
  }, [len, zc]);
  return (
    <>
      <mesh position={[0, 0.06, zc]} receiveShadow castShadow material={deck}>
        <boxGeometry args={[HW * 2 + 0.4, 0.12, len]} />
      </mesh>
      <mesh geometry={rails} material={MATERIALS.flat} castShadow receiveShadow />
      <Model name="wachtpost" position={[HW + 2.4, 0, ROAD.barrierZ - 4.2]} rotation-y={Math.PI / 2} />
      <Checkpoint barrier={barrier} />
    </>
  );
}

/**
 * The check at the edge of town: the barrier (its boom is the `barrier` group the soldier lifts), a
 * sentry box with sandbags and wire on the other side of the road, a parked sidecar and a notice board.
 */
function Checkpoint({ barrier }: { barrier: React.RefObject<THREE.Group | null> }) {
  const pole = useModel("slagboom");
  useLayoutEffect(() => {
    barrier.current = pole.getObjectByName("boom") as THREE.Group;
    return () => void (barrier.current = null);
  }, [pole, barrier]);
  const z = ROAD.barrierZ;
  return (
    <>
      <primitive object={pole} position={[HW + 0.6, 0, z - 3.6]} rotation-y={Math.PI} />
      <Model name="schilderhuis" position={[-(HW + 0.9), 0, z - 2.2]} rotation-y={Math.PI / 2} />
      <Model name="zandzakken" position={[-(HW + 2.2), 0, z - 0.6]} rotation-y={0.15} />
      <Model name="prikkeldraad" position={[-(HW + 3.6), 0, z - 3.8]} />
      <Model name="zijspan" position={[HW + 1.8, 0, z + 7]} rotation-y={0.3} />
      <Model name="aanplakbord" position={[HW + 1.0, 0, z + 2.5]} rotation-y={-Math.PI / 2 + 0.6} />
    </>
  );
}

/** A fence of leaning posts between the road and the fields, open where a ditch or the bridge comes. */
function Fence() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => kitBox(0.11, 1.15, 0.11, "#6a5a48", "wood"), []);
  const at = useMemo(() => {
    const r = rng(73);
    const out: THREE.Matrix4[] = [];
    for (let z = 24; z > BRIDGE.from + 5; z -= 3.1) {
      if (DITCHES.some((d) => Math.abs(d - z) < 2.4)) continue;
      out.push(place(HW + 5.9 + r() * 0.25, 0.5, z, { yaw: r() * 0.6, roll: (r() - 0.5) * 0.22, s: 0.9 + r() * 0.2 }));
    }
    return out;
  }, []);
  useLayoutEffect(() => {
    at.forEach((m, i) => ref.current!.setMatrixAt(i, m));
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [at]);
  return <instancedMesh ref={ref} args={[geometry, MATERIALS.flat, at.length]} frustumCulled={false} castShadow receiveShadow />;
}

/** Pollard willows along the road and bare trees beyond, last year's reeds on the bank and in the ditches, a few farms; gables in town; the mill at the end. */
function Scenery() {
  const p = useMemo(() => {
    const r = rng(1945);
    const trees: THREE.Matrix4[] = [];
    const willows: THREE.Matrix4[] = [];
    const reeds: Plant[] = [];
    // last year's reed, bleached by the winter
    const reed = (x: number, y: number, z: number, s: number) => {
      const tone = 0.85 + r() * 0.35;
      reeds.push({ at: place(x, y, z, { yaw: r() * 6.28, s, sy: 0.85 + r() * 0.3 }), pick: Math.floor(r() * 4), tint: new THREE.Color(tone, tone * 0.95, tone * 0.86) });
    };
    const farms: THREE.Matrix4[] = [];
    const rows: THREE.Matrix4[][] = GABLES.map(() => []);
    for (let z = 10; z > TOWN; z -= 11 + r() * 6) {
      if (z < BRIDGE.from + 6 && z > BRIDGE.to - 6) continue;
      if (DITCHES.every((d) => Math.abs(d - z) > 1.8)) willows.push(place(HW + 3.7 + r() * 1.1, 0, z, { yaw: r() * 6.28, s: 0.8 + r() * 0.35 }));
      if (r() < 0.55 && DITCHES.every((d) => Math.abs(d - z + 4) > 2.5)) trees.push(place(HW + 11 + r() * 18, 0, z - 4, { yaw: r() * 6.28, s: 0.8 + r() * 0.45 }));
    }
    // a willow now and then between the road and the water
    for (let z = 2; z > BRIDGE.from + 6; z -= 19 + r() * 9) willows.push(place(-HW - 1.5, -0.05, z, { yaw: r() * 6.28, s: 0.72 + r() * 0.25 }));
    for (let z = 20; z > BRIDGE.from - 2; z -= 2.6 + r() * 2) reed(-HW - 1.6 - r() * 0.8, -0.1, z, 0.75 + r() * 0.45);
    // tufts along the ditches between the fields
    for (const d of DITCHES) for (let x = HW + 4.5; x < HW + 34; x += 1.6 + r() * 3.4) reed(x, -0.25, d + (r() < 0.5 ? 1 : -1) * 0.7, 0.4 + r() * 0.35);
    for (const z of [-30, -95, -150]) farms.push(place(HW + 26 + r() * 10, 0, z, { yaw: Math.PI / 2 + (r() - 0.5) * 0.3 }));
    for (const side of [1, -1]) {
      for (let z = TOWN; z > ROAD.millZ - 40; ) {
        const kind = Math.floor(r() * 3);
        const w = [5.6, 6.2, 5.0][kind];
        const zc = z - w / 2;
        z -= w + 0.03;
        if (side < 0 && zc < ROAD.millZ + 10) continue;
        // the right row stands back: from the camera's side its gables would hide the road
        rows[kind].push(place(side > 0 ? HW + 3.4 : -(HW + 2.4), 0, zc, { yaw: side > 0 ? 0 : Math.PI, sy: 0.92 + r() * 0.2 }));
      }
    }
    return { trees, willows, reeds, farms, rows, lamps: [TOWN - 8, TOWN - 34].map((z, i) => place((i % 2 ? 1 : -1) * (HW + 0.4), 0, z)) };
  }, []);
  return (
    <>
      <Instanced name="boom_kaal" placements={p.trees} chunk={CHUNK} />
      <Instanced name="knotwilg" placements={p.willows} chunk={CHUNK} />
      <Fence />
      <Plants kind="reed" plants={p.reeds} chunk={CHUNK} />
      <Instanced name="dakhuis" placements={p.farms} />
      {GABLES.map((name, i) => (
        <Instanced key={name} name={name} placements={p.rows[i]} chunk={CHUNK} />
      ))}
      <Instanced name="lantaarn" placements={p.lamps} />
      <Model name="molen" position={[-HW - 9, 0, ROAD.millZ - 8]} rotation-y={Math.PI / 2} />
    </>
  );
}

export function RideWorld({ barrier }: { barrier: React.RefObject<THREE.Group | null> }) {
  useLayoutEffect(() => {
    setPlace({ floor: 0, rooms: [0.5, 0.5, 0.5], frost: 0.6 });
    return () => setPlace();
  }, []);
  return (
    <group>
      <RideSky />
      <Ground />
      <Bridge barrier={barrier} />
      <Scenery />
    </group>
  );
}
