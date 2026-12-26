"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Instanced, Model, place, preload, useModel, type ModelName } from "@/components/canal/Kit";
import { kitBox } from "@/components/canal/kitBox";
import { rng } from "@/components/canal/layout";
import { MATERIALS, setPlace } from "@/components/canal/materials";
import { preloadMoves } from "@/components/canal/moves";
import { Plants, type Plant } from "@/components/canal/Plants";
import { Sky } from "@/components/canal/Sky";
import { MillYard } from "./MillYard";
import { ROAD, type RideSim } from "./sim";
import { BRIDGE, DITCHES, HW, preloadLand, TOWN, WALK } from "./land";
import { Ground, usePlanks } from "./RideGround";

const GABLES: ModelName[] = ["gevel_trap", "gevel_klok", "gevel_tuit"];
preload([...GABLES, "boom_kaal", "knotwilg", "boerderij", "wachtpost", "molen", "zak", "wagen", "lamoen", "wiel", "paard", "handkar", "lantaarn", "koerier", "soldaat", "moves", "slagboom", "schilderhuis", "zandzakken", "prikkeldraad", "zijspan", "aanplakbord", "heer", "baret", "hoofddoek", "meisje", "winterjas", "oma", "schipper", "fiets", "tjalk"]);
preloadMoves();
preloadLand();

const CHUNK = 48;
/** The top of the planks lies this much above the road (m): wheels and hooves stay at the height of the road. */
const DECK = 0.006;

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
      <mesh position={[0, DECK - 0.06, zc]} receiveShadow castShadow material={deck}>
        <boxGeometry args={[HW * 2 + 0.4, 0.12, len]} />
      </mesh>
      <mesh geometry={rails} material={MATERIALS.flat} castShadow receiveShadow />
      <Checkpoint barrier={barrier} />
    </>
  );
}

/**
 * The check at the edge of town. The barrier turns on a post beside the kerb (its boom is the `barrier` group
 * that goes up), with the hut of the guard next to it; on the other side of the road a sentry box behind
 * sandbags, with wire along the verge. A sidecar is parked before it, by a notice board.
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
      <primitive object={pole} position={[HW - 1.05, WALK.high, z - 4.15]} rotation-y={Math.PI} />
      <Model name="wachtpost" position={[HW + 2.95, WALK.high, z - 4.2]} rotation-y={Math.PI / 2} />
      <Model name="schilderhuis" position={[-(HW + 0.95), WALK.high, z - 3.05]} rotation-y={Math.PI / 2} />
      <Model name="zandzakken" position={[-(HW + 2.2), 0, z - 0.8]} rotation-y={0.15} />
      <Model name="prikkeldraad" position={[-(HW + 3.5), 0, z + 3.4]} rotation-y={0.12} />
      <Model name="zijspan" position={[HW + 1.8, 0, z + 7]} rotation-y={0.3} />
      <Model name="aanplakbord" position={[HW + 1.9, 0, z + 2.5]} rotation-y={-Math.PI / 2 + 0.6} />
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

/** Pollard willows along the road and bare trees beyond, last year's reeds on the bank and in the ditches, a few farms; gables in town. */
function Scenery() {
  const p = useMemo(() => {
    const r = rng(1945);
    const trees: THREE.Matrix4[] = [];
    const willows: THREE.Matrix4[] = [];
    const reeds: Plant[] = [];
    // last year's reed, bleached by the winter
    const reed = (x: number, y: number, z: number, s: number) => {
      const tone = 0.66 + r() * 0.3;
      reeds.push({ at: place(x, y, z, { yaw: r() * 6.28, s, sy: 0.85 + r() * 0.3 }), pick: Math.floor(r() * 4), tint: new THREE.Color(tone, tone * 0.95, tone * 0.86) });
    };
    // clumps of rush where nobody treads: round the willows, under the fence, on the bank
    const rush = (x: number, z: number, s: number) => {
      const tone = 0.42 + r() * 0.25;
      reeds.push({ at: place(x, -0.08, z, { yaw: r() * 6.28, s, sy: 0.8 + r() * 0.4 }), pick: Math.floor(r() * 4), tint: new THREE.Color(tone, tone * (1.0 + r() * 0.12), tone * 0.72) });
    };
    const farms: THREE.Matrix4[] = [];
    const rows: THREE.Matrix4[][] = GABLES.map(() => []);
    for (let z = 10; z > TOWN; z -= 11 + r() * 6) {
      if (z < BRIDGE.from + 6 && z > BRIDGE.to - 6) continue;
      if (DITCHES.every((d) => Math.abs(d - z) > 1.8)) willows.push(place(HW + 3.7 + r() * 1.1, 0, z, { yaw: r() * 6.28, s: 0.8 + r() * 0.35 }));
      if (r() < 0.55 && DITCHES.every((d) => Math.abs(d - z + 4) > 2.5)) trees.push(place(HW + 11 + r() * 18, 0, z - 4, { yaw: r() * 6.28, s: 0.8 + r() * 0.45 }));
    }
    // a willow now and then between the road and the water
    for (let z = -13; z > BRIDGE.from + 6; z -= 19 + r() * 9) willows.push(place(-HW - 1.5, -0.05, z, { yaw: r() * 6.28, s: 0.72 + r() * 0.25 }));
    for (let z = 20; z > BRIDGE.from - 2; z -= 2.6 + r() * 2) reed(-HW - 1.6 - r() * 0.8, -0.1, z, 0.75 + r() * 0.45);
    // tufts along the ditches between the fields
    for (const d of DITCHES) for (let x = HW + 4.5; x < HW + 34; x += 1.6 + r() * 3.4) reed(x, -0.25, d + (r() < 0.5 ? 1 : -1) * 0.7, 0.4 + r() * 0.35);
    for (const m of willows) for (let k = 0; k < 3; k++) rush(m.elements[12] + (r() - 0.5) * 1.6, m.elements[14] + (r() - 0.5) * 1.6, 0.26 + r() * 0.16);
    for (let z = 22; z > BRIDGE.from + 3; z -= 1.3 + r() * 1.8) {
      if (DITCHES.some((d) => Math.abs(d - z) < 1.9)) continue;
      rush(HW + 5.9 + (r() - 0.5) * 0.9, z, 0.28 + r() * 0.2);
      if (r() < 0.3) rush(HW + 1.3 + r() * 3, z, 0.22 + r() * 0.16);
      if (r() < 0.3) rush(-HW - 1.7 - r() * 0.5, z, 0.22 + r() * 0.14);
    }
    // farms in the polder, with their trees; the living end looks toward the road
    for (const [x, z, yaw] of [[36, -118, -0.55], [27, -176, -0.8]]) {
      farms.push(place(HW + x, 0, z, { yaw }));
      for (let k = 0; k < 5; k++) trees.push(place(HW + x - 13 + k * 7 + r() * 3, 0, z - 12 - r() * 7, { yaw: r() * 6.28, s: 1.1 + r() * 0.5 }));
    }
    for (const side of [1, -1]) {
      for (let z = TOWN; z > ROAD.millZ - 40; ) {
        const kind = Math.floor(r() * 3);
        const w = [5.6, 6.2, 5.0][kind];
        const zc = z - w / 2;
        z -= w + 0.03;
        if (side < 0 && zc < ROAD.millZ + 10) continue;
        // the right row stands back and is low: its gables draw their shadows on half of the street
        rows[kind].push(place(side > 0 ? HW + WALK.right : -(HW + WALK.left), WALK.high - 0.02, zc, { yaw: side > 0 ? 0 : Math.PI, sy: side > 0 ? 0.6 + r() * 0.2 : 0.92 + r() * 0.2 }));
      }
    }
    return { trees, willows, reeds, farms, rows, lamps: [TOWN - 6, TOWN - 25].map((z, i) => place((i % 2 ? 1 : -1) * (HW + 0.5), WALK.high - 0.02, z)) };
  }, []);
  return (
    <>
      <Instanced name="boom_kaal" placements={p.trees} chunk={CHUNK} />
      <Instanced name="knotwilg" placements={p.willows} chunk={CHUNK} />
      <Fence />
      <Plants kind="reed" plants={p.reeds} chunk={CHUNK} shadow />
      <Instanced name="boerderij" placements={p.farms} />
      {GABLES.map((name, i) => (
        <Instanced key={name} name={name} placements={p.rows[i]} chunk={CHUNK} />
      ))}
      <Instanced name="lantaarn" placements={p.lamps} />
    </>
  );
}

/** The painted sky: in the opening its sun hangs on the side the light comes from, behind the mill its clouds. */
const SKY = { opening: -0.32, mill: 0.1 };

export function RideWorld({ sim, barrier }: { sim: React.RefObject<RideSim>; barrier: React.RefObject<THREE.Group | null> }) {
  useLayoutEffect(() => {
    setPlace({ floor: 0, rooms: [0.5, 0.5, 0.5], frost: 0.6 });
    return () => setPlace();
  }, []);
  return (
    <group>
      {/* it turns halfway, where the camera only sees the road */}
      <Sky from="rit" turn={() => (sim.current.z > BRIDGE.from ? SKY.opening : SKY.mill)} dist={300} width={300} height={240} y={104} env={0.95} haze="#c6c2b4" hazeTop={0.16} />
      <Ground />
      <Bridge barrier={barrier} />
      <Scenery />
      <MillYard sim={sim} />
    </group>
  );
}
