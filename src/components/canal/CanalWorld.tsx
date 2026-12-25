"use client";

import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { Instanced, Model, place, preload, type ModelName } from "./Kit";
import { useRim } from "./Figure";
import { setPlace } from "./materials";
import { Plants, type Plant } from "./Plants";
import { HW, LAYOUT, LEN, QUAY, rng } from "./layout";
import { COURSE } from "./sim";
import { LANTERNS, Water } from "./Water";
import { useWetStreet } from "./WetStreet";

/** Beyond the lock the canal meets another one: a quay across, with houses that close the view. */
const CROSS = -LEN + 14;
const FAR_HOUSES = [
  { kind: 1, x: -14.6, sy: 0.96 }, { kind: 0, x: -8.6, sy: 1.08 }, { kind: 2, x: -3.2, sy: 1.0 }, { kind: 0, x: 2.2, sy: 0.93 }, { kind: 1, x: 8.2, sy: 1.1 }, { kind: 2, x: 13.9, sy: 0.98 },
];

/** Cobbled streets behind the quay strips, under the houses: the same wet clinkers as the bicycle street. */
function Quays() {
  const street = useWetStreet({ color: "#3d3936", rain: 0.5, scale: 1.55, wall: HW + 3.05 });
  return (
    <>
      {[-1, 1].map((side) => (
        <mesh key={side} rotation-x={-Math.PI / 2} position={[side * (HW + 9), QUAY - 0.02, -LEN / 2 + 20]} receiveShadow>
          <planeGeometry args={[12.2, LEN]} />
          <primitive object={street} attach="material" />
        </mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0, QUAY - 0.02, CROSS - 3]} receiveShadow>
        <planeGeometry args={[36, 6]} />
        <primitive object={street} attach="material" />
      </mesh>
    </>
  );
}

const HOUSES: ModelName[] = ["gevel_trap", "gevel_klok", "gevel_tuit"];
/** Metres per culled block of the long rows along the canal. */
const CHUNK = 26;
preload([...HOUSES, "kade", "schouw", "ophaalbrug", "sluisdeur", "soldaat", "zoeklicht", "lantaarn", "boom", "fiets", "meerpaal", "wachtpost", "vracht", "eend", "eendin", "zwaan", "tjalk", "sloep", "koerier", "man", "moves", "zandzakken", "prikkeldraad", "schilderhuis", "aanplakbord"]);

/** Three gable types, stretched and tinted per house so the street never repeats. */
function Houses() {
  const sets = useMemo(
    () =>
      HOUSES.map((_, kind) => {
        const list = LAYOUT.houses.filter((h) => h.kind === kind);
        const far = FAR_HOUSES.filter((h) => h.kind === kind);
        return {
          placements: [
            ...list.map((h) => place(h.side * (HW + 3.05), QUAY, h.z, { yaw: h.side > 0 ? 0 : Math.PI, sy: h.sy })),
            ...far.map((h) => place(h.x, QUAY, CROSS - 3.05, { yaw: Math.PI / 2, sy: h.sy })),
          ],
          tints: [...list.map((h) => new THREE.Color(...h.tint)), ...far.map((h) => new THREE.Color(1.1, 1.3, 1.36).multiplyScalar(h.sy))],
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
    for (const x of [-15, -5, 5, 15]) quays.push(place(x, 0, CROSS, { yaw: Math.PI / 2 }));
    const reeds: Plant[] = [];
    const reed = (x: number, z: number, s: number) => {
      // October: half of it has turned to straw, no two clumps alike
      const tone = 0.62 + r() * 0.4;
      reeds.push({ at: place(x, -0.08, z, { yaw: r() * 6.28, s, sy: 0.9 + r() * 0.25 }), pick: Math.floor(r() * 4), tint: new THREE.Color(tone, tone * (0.92 + r() * 0.1), tone * 0.86) });
    };
    for (const bed of COURSE.reeds) {
      for (let i = 0; i < 15; i++) {
        const a = i * 2.4 + r() * 0.6;
        const d = bed.r * 0.86 * Math.sqrt((i + 0.3) / 15);
        reed(Math.max(-HW + 0.4, Math.min(HW - 0.4, bed.x + Math.cos(a) * d)), bed.z + Math.sin(a) * d, 0.8 + r() * 0.4);
      }
    }
    // a few loose tufts along the walls, so the reed beds do not look planted
    for (let i = 0; i < 22; i++) {
      const side = r() < 0.5 ? -1 : 1;
      reed(side * (HW - 0.35 - r() * 0.3), 8 - r() * (LEN - 30), 0.45 + r() * 0.35);
    }
    return {
      quays,
      reeds,
      trees: [...LAYOUT.trees.map((t) => place(t.x, QUAY, t.z, { yaw: t.yaw, s: t.s })), place(-5.6, QUAY, CROSS - 1.8, { yaw: 2, s: 0.9 }), place(5.4, QUAY, CROSS - 1.7, { yaw: 4, s: 0.8 })],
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
      <Plants kind="reed" plants={p.reeds} spot chunk={CHUNK} />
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
  useLayoutEffect(() => {
    setPlace({ water: 0, floor: QUAY });
    return () => setPlace();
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
