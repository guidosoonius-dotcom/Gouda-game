"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { Instanced, Model, place, preload, useModel, type ModelName } from "@/components/canal/Kit";
import { rng } from "@/components/canal/layout";
import { ROAD } from "./sim";
import { Ground, usePlanks } from "./RideGround";

const GABLES: ModelName[] = ["gevel_trap", "gevel_klok", "gevel_tuit"];
preload([...GABLES, "boom", "riet", "dakhuis", "wachtpost", "molen", "zak", "wagen", "paard", "handkar", "lantaarn", "koerier", "man", "vrouw", "soldaat", "moves", "slagboom", "schilderhuis", "zandzakken", "prikkeldraad", "zijspan", "aanplakbord"]);

const HW = ROAD.halfWidth;
const CHUNK = 48;
/** The Gouwe runs along the left of the road until the bridge; the town starts after it. */
const BRIDGE = ROAD.stretches.find((s) => s.kind === "brug")!;
const TOWN = BRIDGE.to - 10;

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
  return (
    <>
      <mesh position={[0, 0.06, zc]} receiveShadow castShadow material={deck}>
        <boxGeometry args={[HW * 2 + 0.4, 0.12, len]} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * (HW + 0.15), 1.0, zc]} castShadow>
            <boxGeometry args={[0.12, 0.12, len]} />
            <meshStandardMaterial color="#4a3a2c" roughness={0.9} />
          </mesh>
          {Array.from({ length: 7 }, (_, i) => (
            <mesh key={i} position={[side * (HW + 0.15), 0.5, BRIDGE.from - (i * len) / 6]} castShadow>
              <boxGeometry args={[0.14, 1.0, 0.14]} />
              <meshStandardMaterial color="#4a3a2c" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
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

/** Willows along the road, reeds on the bank, a few farms; gables in town; the mill at the end. */
function Scenery() {
  const p = useMemo(() => {
    const r = rng(1945);
    const trees: THREE.Matrix4[] = [];
    const reeds: THREE.Matrix4[] = [];
    const farms: THREE.Matrix4[] = [];
    const rows: THREE.Matrix4[][] = GABLES.map(() => []);
    for (let z = 10; z > TOWN; z -= 11 + r() * 6) {
      if (z < BRIDGE.from + 6 && z > BRIDGE.to - 6) continue;
      trees.push(place(HW + 2.2 + r() * 1.5, 0, z, { yaw: r() * 6.28, s: 0.7 + r() * 0.3 }));
      if (r() < 0.5) trees.push(place(HW + 9 + r() * 18, 0, z - 4, { yaw: r() * 6.28, s: 0.8 + r() * 0.4 }));
    }
    for (let z = 20; z > BRIDGE.from - 2; z -= 2.6 + r() * 2) reeds.push(place(-HW - 1.6 - r() * 0.8, 0, z, { yaw: r() * 6.28, s: 0.8 + r() * 0.5 }));
    for (const z of [-30, -95, -150]) farms.push(place(HW + 26 + r() * 10, 0, z, { yaw: Math.PI / 2 + (r() - 0.5) * 0.3 }));
    for (const side of [1, -1]) {
      for (let z = TOWN; z > ROAD.millZ - 40; ) {
        const kind = Math.floor(r() * 3);
        const w = [5.6, 6.2, 5.0][kind];
        const zc = z - w / 2;
        z -= w + 0.03;
        if (side < 0 && zc < ROAD.millZ + 10) continue;
        rows[kind].push(place(side * (HW + 1.6), 0, zc, { yaw: side > 0 ? 0 : Math.PI, sy: 0.92 + r() * 0.2 }));
      }
    }
    return { trees, reeds, farms, rows, lamps: [TOWN - 8, TOWN - 34].map((z, i) => place((i % 2 ? 1 : -1) * (HW + 0.4), 0, z)) };
  }, []);
  return (
    <>
      <Instanced name="boom" placements={p.trees} chunk={CHUNK} />
      <Instanced name="riet" placements={p.reeds} chunk={CHUNK} />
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
  return (
    <group>
      <RideSky />
      <Ground />
      <Bridge barrier={barrier} />
      <Scenery />
    </group>
  );
}
