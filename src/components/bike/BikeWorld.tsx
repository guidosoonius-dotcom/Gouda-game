"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Instanced, Model, place, preload, type ModelName } from "@/components/canal/Kit";
import { kitBox } from "@/components/canal/kitBox";
import { MATERIALS } from "@/components/canal/materials";
import { useMirror, type MirrorSpec } from "@/components/canal/mirror";
import { useRim } from "@/components/canal/Figure";
import { useWetStreet } from "@/components/canal/WetStreet";
import { rng } from "@/components/canal/layout";
import { TUNING } from "@/game/tuning";
import { BikeBombs } from "./BikeBombs";
import { FIRES, Fires } from "./BikeFires";
import { BikeLife } from "./BikeLife";
import { BikeSky } from "./BikeSky";
import { STREET, type BikeSim } from "./sim";

const GABLES: ModelName[] = ["gevel_trap", "gevel_klok", "gevel_tuit", "gevel_trap_schade", "gevel_klok_schade", "gevel_tuit_schade"];
preload([...GABLES, "puin", "ruine", "schuilkelder", "man", "vrouw", "fiets", "koerier", "verduisterlamp", "vliegtuig", "handkar", "vracht", "moves", "aanplakbord", "zandzakken", "zijspan"]);
/** Blocks of this many metres down the street are culled on their own (camera and shadow maps). */
const CHUNK = 48;
export const HW = STREET.halfWidth;
const SIDEWALK = 1.7;

/** The houses as the puddles mirror them, photographed once (`mirror.ts`). */
const MIRROR: MirrorSpec = { half: HW + 0.3, depth: 0.2, from: -160, to: 18, height: 15 };

function Street() {
  const mirror = useMirror(MIRROR);
  const ground = useWetStreet(60, HW * 2 + 0.6, "#cfc8d0", mirror);
  const walk = useWetStreet(60, SIDEWALK, "#948b84");
  // hardstone kerbs in blocks, each a hair higher or lower than the next
  const kerbs = useMemo(() => {
    const r = rng(311);
    const parts = [-1, 1].flatMap((side) =>
      Array.from({ length: 170 }, (_, i) => kitBox(0.17, 0.15 + r() * 0.012, 1.17, ["#6f6a65", "#7a756e", "#66615d"][Math.floor(r() * 3)], "stone").translate(side * (HW + 0.3 - SIDEWALK) + (r() - 0.5) * 0.014, 0.076, 18 - i * 1.2)),
    );
    return mergeGeometries(parts)!;
  }, []);
  useEffect(() => () => kerbs.dispose(), [kerbs]);
  const p = useMemo(() => {
    const r = rng(1126);
    const rows: THREE.Matrix4[][] = GABLES.map(() => []);
    for (const side of [1, -1]) {
      for (let z = 16; z > -190; ) {
        const kind = Math.floor(r() * 3);
        const w = [5.6, 6.2, 5.0][kind];
        const zc = z - w / 2;
        z -= w + 0.03;
        const taken = side < 0 ? Math.abs(zc - STREET.ruin.z) < 4.5 : Math.abs(zc - (STREET.shelterZ - 1)) < 6.5;
        if (taken) continue;
        // houses near a fire are damaged, plus now and then another one
        const hit = FIRES.some((f) => Math.abs(f.z - zc) < 16 && Math.sign(f.x) === side) || r() < 0.1;
        rows[kind + (hit ? 3 : 0)].push(place(side * (HW + 0.3), 0, zc, { yaw: side > 0 ? 0 : Math.PI, sy: 0.92 + r() * 0.22 }));
      }
    }
    const lean = (side: number, z: number, i: number) => place(side * (HW + 0.05 - 0.35), 0.14, z, { yaw: i, roll: side * -0.26 });
    return {
      rows,
      rubble: STREET.rubble.map((q) => place(q.x, 0, q.z, { yaw: r() * 6.28, s: q.r / 1.45 })),
      lamps: [-30, -90, -146].map((z, i) => place((i % 2 ? 1 : -1) * (HW - 0.3), 0.14, z)),
      bikes: [lean(1, -6, 0), lean(-1, -25, 0), lean(1, -52, 0), lean(-1, -91, 0), lean(1, -119, 0)],
      carts: [place(-(HW - 1.2), 0.14, -17, { yaw: 0.25 }), place(HW - 1.1, 0.14, -66, { yaw: Math.PI - 0.3 })],
      crates: [place(HW - 0.9, 0.14, -29, { yaw: 0.6 }), place(-(HW - 0.9), 0.14, -86, { yaw: 2.2 }), place(HW - 0.9, 0.14, -133, { yaw: 1.1 })],
      // notices on the house fronts, and sandbags either side of the shelter door
      boards: [place(-(HW + 0.05), 0.14, -44, { yaw: Math.PI / 2 }), place(HW + 0.05, 0.14, -104, { yaw: -Math.PI / 2 })],
      sandbags: [place(HW - 0.25, 0.14, STREET.shelterZ + 2.2, { yaw: Math.PI / 2 }), place(HW - 0.25, 0.14, STREET.shelterZ - 4.2, { yaw: Math.PI / 2 })],
    };
  }, []);
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -85]} receiveShadow userData={{ noMirror: true }}>
        <planeGeometry args={[HW * 2 + 0.6, 240]} />
        <primitive object={ground} attach="material" />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * (HW + 0.3 - SIDEWALK / 2), 0.07, -85]} receiveShadow castShadow>
            <boxGeometry args={[SIDEWALK, 0.14, 240]} />
            <primitive object={walk} attach="material" />
          </mesh>
        </group>
      ))}
      <mesh geometry={kerbs} material={MATERIALS.flat} receiveShadow />
      {GABLES.map((name, i) => (
        <Instanced key={name} name={name} placements={p.rows[i]} chunk={CHUNK} />
      ))}
      <Instanced name="puin" placements={p.rubble} chunk={CHUNK} />
      <Instanced name="verduisterlamp" placements={p.lamps} chunk={CHUNK} />
      <Instanced name="aanplakbord" placements={p.boards} chunk={CHUNK} />
      <Instanced name="zandzakken" placements={p.sandbags} />
      <Model name="zijspan" position={[-(HW - 0.65), 0.14, -61]} rotation-y={0.08} />
      <Instanced name="fiets" placements={p.bikes} chunk={CHUNK} />
      <Instanced name="handkar" placements={p.carts} chunk={CHUNK} />
      <Instanced name="vracht" placements={p.crates} chunk={CHUNK} />
      <Model name="ruine" position={[-(HW + 0.3), 0, STREET.ruin.z]} rotation-y={Math.PI} />
      <Model name="schuilkelder" position={[HW + 0.3, 0, STREET.shelterZ - 1]} />
      <ShelterSign />
    </>
  );
}

/** The painted board over the shelter door; a lit window below it. */
function ShelterSign() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 96;
    const g = c.getContext("2d")!;
    g.fillStyle = "#1c2a3c";
    g.fillRect(0, 0, 512, 96);
    g.strokeStyle = "#e9e2d0";
    g.lineWidth = 5;
    g.strokeRect(6, 6, 500, 84);
    g.fillStyle = "#e9e2d0";
    g.font = "bold 54px 'Archivo Narrow', 'Arial Narrow', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("SCHUILKELDER", 256, 52);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <group position={[HW + 0.3 - 0.12, 3.55, STREET.shelterZ - 1]} rotation-y={-Math.PI / 2}>
      <mesh>
        <planeGeometry args={[3.2, 0.6]} />
        <meshStandardMaterial map={tex} emissive="#e9e2d0" emissiveMap={tex} emissiveIntensity={0.35} roughness={0.8} />
      </mesh>
      <pointLight position={[0, -1.4, -1.2]} color="#ffcf8a" intensity={26} distance={9} decay={1.8} />
    </group>
  );
}

export function BikeWorld({ sim }: { sim: React.RefObject<BikeSim> }) {
  useRim("#ff9a52", 1.5, [0, 0.5, -1]);
  return (
    <group>
      <BikeSky />
      <Street />
      <Fires sim={sim} />
      <BikeBombs sim={sim} />
      {TUNING.gfx.life && <BikeLife sim={sim} />}
    </group>
  );
}
