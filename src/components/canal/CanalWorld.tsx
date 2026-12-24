"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { Instanced, Model, place, preload, type ModelName } from "./Kit";
import { useRim } from "./Figure";
import { setReedSeason, setWaterLine } from "./materials";
import { HW, LAYOUT, LEN, QUAY, rng } from "./layout";
import { COURSE } from "./sim";
import { LANTERNS, Water } from "./Water";
import { useWetStreet } from "./WetStreet";

/** Cobbled streets behind the quay strips, under the houses: the same wet clinkers as the bicycle street. */
function Quays() {
  const street = useWetStreet(LEN / 4.4, 12.2, "#8c8a90");
  return (
    <>
      {[-1, 1].map((side) => (
        <mesh key={side} rotation-x={-Math.PI / 2} position={[side * (HW + 9), QUAY - 0.02, -LEN / 2 + 20]} receiveShadow>
          <planeGeometry args={[12.2, LEN]} />
          <primitive object={street} attach="material" />
        </mesh>
      ))}
    </>
  );
}

const HOUSES: ModelName[] = ["gevel_trap", "gevel_klok", "gevel_tuit"];
/** Metres per culled block of the long rows along the canal. */
const CHUNK = 50;
preload([...HOUSES, "kade", "riet", "schouw", "ophaalbrug", "sluisdeur", "soldaat", "zoeklicht", "lantaarn", "boom", "fiets", "meerpaal", "wachtpost", "vracht", "eend", "koerier", "man", "moves", "zandzakken", "prikkeldraad", "schilderhuis", "aanplakbord"]);

/** Three gable types, stretched and tinted per house so the street never repeats. */
function Houses() {
  const sets = useMemo(
    () =>
      HOUSES.map((_, kind) => {
        const list = LAYOUT.houses.filter((h) => h.kind === kind);
        return {
          placements: list.map((h) => place(h.side * (HW + 3.05), QUAY, h.z, { yaw: h.side > 0 ? 0 : Math.PI, sy: h.sy })),
          tints: list.map((h) => new THREE.Color(...h.tint)),
        };
      }),
    [],
  );
  return (
    <>
      {HOUSES.map((name, i) => (
        <Instanced key={name} name={name} placements={sets[i].placements} tints={sets[i].tints} chunk={CHUNK} />
      ))}
    </>
  );
}

function Props() {
  const p = useMemo(() => {
    const r = rng(5);
    const quays: THREE.Matrix4[] = [];
    for (let z = 15; z > -LEN + 20; z -= 10) quays.push(place(HW, 0, z), place(-HW, 0, z, { yaw: Math.PI }));
    const reeds: THREE.Matrix4[] = [];
    for (const reed of COURSE.reeds) {
      for (let i = 0; i < 10; i++) {
        const a = (i / 9) * Math.PI * 2 + r();
        const d = i === 0 ? 0 : reed.r * (0.3 + r() * 0.5);
        const x = Math.max(-HW + 0.5, Math.min(HW - 0.5, reed.x + Math.cos(a) * d));
        reeds.push(place(x, 0, reed.z + Math.sin(a) * d, { yaw: r() * 6.28, s: 0.85 + r() * 0.5 }));
      }
    }
    // a few loose tufts along the walls, so the reed beds do not look planted
    for (let i = 0; i < 16; i++) {
      const side = r() < 0.5 ? -1 : 1;
      reeds.push(place(side * (HW - 0.35 - r() * 0.3), 0, 8 - r() * (LEN - 30), { yaw: r() * 6.28, s: 0.5 + r() * 0.35 }));
    }
    return {
      quays,
      reeds,
      trees: LAYOUT.trees.map((t) => place(t.x, QUAY, t.z, { yaw: t.yaw, s: t.s })),
      posts: LAYOUT.posts.map((q) => place(q.x, 0, q.z, { yaw: r() * 6.28, roll: (r() - 0.5) * 0.08 })),
      lanterns: LANTERNS.map((l) => place(l.x, QUAY, l.z)),
      bikes: [
        place(HW + 0.62, QUAY, -36.6, { yaw: 0.1, roll: -0.24 }),
        place(-(HW + 2.75), QUAY, -17, { yaw: 3.2, roll: 0.22 }),
        place(HW + 2.7, QUAY, -96, { yaw: 0.05, roll: -0.2 }),
      ],
      cargo: [place(-(HW + 1.5), QUAY, -27, { yaw: 0.4 }), place(HW + 1.4, QUAY, -78.5, { yaw: 2.1 }), place(-(HW + 1.6), QUAY, -118, { yaw: 1.2 })],
    };
  }, []);
  return (
    <>
      <Instanced name="kade" placements={p.quays} chunk={CHUNK} />
      <Instanced name="riet" placements={p.reeds} spot chunk={CHUNK} />
      <Instanced name="boom" placements={p.trees} chunk={CHUNK} />
      <Instanced name="meerpaal" placements={p.posts} chunk={CHUNK} />
      <Instanced name="lantaarn" placements={p.lanterns} chunk={CHUNK} />
      <Instanced name="fiets" placements={p.bikes} />
      <Instanced name="vracht" placements={p.cargo} />
    </>
  );
}

/** Everything that does not move: water, quays, houses, trees, bridge, lock and street furniture. */
export function CanalWorld({ moon }: { moon: [number, number, number] }) {
  useRim("#a9c6f2", 1.3, moon);
  useEffect(() => {
    setWaterLine(0);
    setReedSeason(0.62);
    return () => setWaterLine(null);
  }, []);
  return (
    <group>
      <Water moon={moon} />
      <Quays />
      <Houses />
      <Props />
      <Model name="ophaalbrug" position={[0, 0, COURSE.bridgeZ]} />
      <Model name="wachtpost" position={[-(HW + 2.1), QUAY, COURSE.bridgeZ + 4.6]} rotation-y={Math.PI} />
      {/* the guarded bridge: sandbags and wire by the post, a sentry box across the water */}
      <Model name="zandzakken" position={[-(HW + 0.6), QUAY, COURSE.bridgeZ + 4.8]} rotation-y={Math.PI / 2} />
      <Model name="prikkeldraad" position={[-(HW + 1.5), QUAY, COURSE.bridgeZ - 4.5]} rotation-y={Math.PI / 2} />
      <Model name="schilderhuis" position={[HW + 1.1, QUAY, COURSE.bridgeZ + 3.4]} rotation-y={-Math.PI / 2} />
      <Model name="aanplakbord" position={[HW + 2.55, QUAY, -31]} rotation-y={-Math.PI / 2} />
      <Model name="sluisdeur" position={[0, 0, COURSE.lockZ]} />
    </group>
  );
}
