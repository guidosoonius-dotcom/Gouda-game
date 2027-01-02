"use client";

import { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useRim } from "@/components/canal/Figure";
import { Instanced, Model, place, preload, type ModelName } from "@/components/canal/Kit";
import { rng } from "@/components/canal/layout";
import { kitBox } from "@/components/canal/kitBox";
import { MATERIALS, setPlace } from "@/components/canal/materials";
import { CHIMNEYS, TOWER, TOWERS } from "./course";
import { CHIMNEY_Z, HOUSES, RIDGE_Z, roofAt, type RoofKind } from "./layout";
import { PrintShop } from "./PrintShop";
import { roofProps } from "./props";
import { RoofLights } from "./RoofLights";
import { RoofThings } from "./RoofThings";
import { Street } from "./Street";
import type { RoofSim } from "./sim";

const GABLES: ModelName[] = ["gevel_trap", "gevel_klok", "gevel_tuit"];
const ROOFS: RoofKind[] = ["dakhuis", "dakhuis_steil", "dakhuis_plat"];
preload([...GABLES, ...ROOFS, "waag", "zalm", "schoorsteen", "koerier", "uitkijk", "soldaat", "zoeklicht", "boom", "duif", "moves", "windvaan", "dakladder", "ton", "dakluik", "kat", "drukkerij", "pan", "overvalwagen", "verduisterlamp"]);
/** Blocks of this many metres along the roofs are culled on their own (camera and shadow maps). */
const CHUNK = 48;
/** The props are few and small: bigger blocks, fewer draw calls. */
const PROP_CHUNK = 96;
const UP = new THREE.Vector3(0, 1, 0);

/** Weathervanes, barrels, a hatch and a cat (see props.ts): one instanced batch per model. */
function Props() {
  const batches = useMemo(() => {
    const by = new Map<ModelName, THREE.Matrix4[]>();
    const q = new THREE.Quaternion();
    const at = new THREE.Vector3();
    const scale = new THREE.Vector3();
    for (const p of roofProps()) {
      q.setFromAxisAngle(UP, p.yaw);
      const m = new THREE.Matrix4().compose(at.set(p.x, p.y, p.z), q, scale.setScalar(p.s));
      by.set(p.name, [...(by.get(p.name) ?? []), m]);
    }
    return [...by.entries()];
  }, []);
  return (
    <>
      {batches.map(([name, placements]) => (
        <Instanced key={name} name={name} placements={placements} chunk={PROP_CHUNK} axis="x" />
      ))}
    </>
  );
}

/**
 * Across the Markt, ahead and to the left: the Waag with De Zalm beside it. The back row of houses
 * leaves a gap where the line of sight from the first half of the run crosses it (`from`-`to`), so
 * they show above the roofs.
 */
const MARKT = { x: 125, z: -32, yaw: 0.45, from: 66, to: 112 };

/** The street in front: between the houses of the row and those across it, and where their fronts stand (z). */
const ACROSS = 16.2;
const ROAD = { from: -40, to: 176, z0: 3.9, walk: 1.5 };
/** Setts, and a pavement of brick along either side. */
function Road() {
  const ground = useMemo(() => {
    const long = ROAD.to - ROAD.from, x = (ROAD.from + ROAD.to) / 2;
    const wide = ACROSS - ROAD.z0;
    return mergeGeometries([
      kitBox(long, 0.04, wide, "#45423e", "cobble").translate(x, 0.0, ROAD.z0 + wide / 2),
      ...[ROAD.z0 + ROAD.walk / 2, ACROSS - ROAD.walk / 2].map((z) => kitBox(long, 0.14, ROAD.walk, "#4f453f", "stone").translate(x, 0.07, z)),
    ])!;
  }, []);
  useEffect(() => () => ground.dispose(), [ground]);
  return <mesh geometry={ground} material={MATERIALS.flat} receiveShadow />;
}

/** The streets far below. Further off they dissolve, so that the painted roofs of the skyline take over from them. */
function Streets() {
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: "#1a2029", roughness: 1, transparent: true });
    m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.a *= 1.0 - smoothstep(66.0, 98.0, vFogDepth);");
    };
    m.customProgramCacheKey = () => "roof-streets";
    return m;
  }, []);
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[60, 0, 0]} receiveShadow renderOrder={-5} material={material}>
      <planeGeometry args={[400, 240]} />
    </mesh>
  );
}

/** The row of roofs the courier crosses, the street behind it and the skyline. */
function Town() {
  const p = useMemo(() => {
    const r = rng(42);
    const scale = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const roofs = ROOFS.map((kind) => {
      const list = HOUSES.filter((h) => h.kind === kind);
      return {
        placements: list.map((h) => new THREE.Matrix4().compose(new THREE.Vector3((h.x0 + h.x1) / 2, 0, RIDGE_Z), q, scale.set(h.sx, h.sy, 1.05))),
        tints: list.map((h) => new THREE.Color(...h.tint)),
      };
    });
    const back: THREE.Matrix4[][] = [[], [], []];
    const across: THREE.Matrix4[][] = [[], [], []];
    for (let x = -40; x < 175; ) {
      const kind = Math.floor(r() * 3);
      const w = [5.6, 6.2, 5.0][kind];
      // the Markt opens up behind the row: no houses in front of the Waag
      if (x + w > MARKT.from && x < MARKT.to) x = MARKT.to;
      back[kind].push(place(x + w / 2, -3.5 + r() * 2.5, -19, { yaw: Math.PI / 2, sy: 0.95 + r() * 0.25 }));
      x += w + 0.05;
    }
    // across the street, and on this side beyond the last roof
    for (let x = -38; x < ROAD.to; ) {
      const kind = Math.floor(r() * 3);
      const w = [5.6, 6.2, 5.0][kind];
      across[kind].push(place(x + w / 2, 0, ACROSS, { yaw: -Math.PI / 2, sy: 0.86 + r() * 0.16 }));
      if (x > HOUSES[HOUSES.length - 1].x1) across[kind].push(place(x + w / 2, 0, ROAD.z0, { yaw: Math.PI / 2, sy: 0.8 + r() * 0.16 }));
      x += w + 0.05;
    }
    return {
      roofs,
      back: back.map((list, i) => [...list, ...across[i]]),
      // just behind the ridge, between the courier and the towers
      chimneys: CHIMNEYS.map((x) => place(x, roofAt(x, RIDGE_Z - CHIMNEY_Z) - 0.05, CHIMNEY_Z, { yaw: (r() - 0.5) * 0.1 })),
      towers: TOWERS.map((t) => place(t.x, 0, TOWER.z - 1.2)),
      trees: [8, 52, 104].map((x) => place(x, 0, 12.6, { s: 1.25, yaw: x })),
      lamps: [-6, 24, 54, 84, 114, 144].map((x) => place(x, 0.14, ACROSS - 1.2, { yaw: Math.PI / 2 })),
    };
  }, []);
  return (
    <>
      {ROOFS.map((name, i) => (
        <Instanced key={name} name={name} placements={p.roofs[i].placements} tints={p.roofs[i].tints} chunk={CHUNK} axis="x" />
      ))}
      <Instanced name="schoorsteen" placements={p.chimneys} spot chunk={CHUNK} axis="x" />
      <Instanced name="uitkijk" placements={p.towers} chunk={CHUNK} axis="x" />
      <Instanced name="boom" placements={p.trees} chunk={CHUNK} axis="x" />
      <Instanced name="verduisterlamp" placements={p.lamps} chunk={CHUNK} axis="x" />
      {GABLES.map((name, i) => (
        <Instanced key={name} name={name} placements={p.back[i]} chunk={CHUNK} axis="x" />
      ))}
      <group position={[MARKT.x, 0, MARKT.z]} rotation-y={MARKT.yaw}>
        <Model name="waag" />
        <Model name="zalm" position={[-17, 0, 1.5]} />
      </group>
      <Streets />
      <Road />
    </>
  );
}

export function RoofWorld({ sim }: { sim: React.RefObject<RoofSim> }) {
  useRim("#a9c6f2", 1.4, [0.5, 0.8, -0.6]);
  useLayoutEffect(() => {
    setPlace({ wet: 1 });
    return () => setPlace();
  }, []);
  return (
    <group>
      <Town />
      <Props />
      <PrintShop sim={sim} />
      <RoofThings sim={sim} />
      <Street sim={sim} />
      <RoofLights sim={sim} />
    </group>
  );
}
