"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useRim } from "@/components/canal/Figure";
import { Post } from "@/components/canal/CanalGuards";
import { Instanced, Model, place, preload, spotOnly, type ModelName } from "@/components/canal/Kit";
import { rng } from "@/components/canal/layout";
import { setPlace } from "@/components/canal/materials";
import { useBeam } from "@/components/canal/Beam";
import { Cards } from "@/components/canal/cards";
import { TUNING } from "@/game/tuning";
import { lightX } from "./arrive";
import { CHIMNEY_Z, HOUSES, RIDGE_Z, TOWERS, TOWER_TOP, ridgeAt, roofAt, type RoofKind } from "./layout";
import { PrintShop } from "./PrintShop";
import { roofProps } from "./props";
import { ROOF, type RoofSim } from "./sim";

const GABLES: ModelName[] = ["gevel_trap", "gevel_klok", "gevel_tuit"];
const ROOFS: RoofKind[] = ["dakhuis", "dakhuis_steil", "dakhuis_plat"];
preload([...GABLES, ...ROOFS, "waag", "zalm", "schoorsteen", "koerier", "uitkijk", "soldaat", "zoeklicht", "boom", "duif", "moves", "windvaan", "dakladder", "waslijn", "ton", "dakluik", "kat", "drukkerij"]);
/** Blocks of this many metres along the roofs are culled on their own (camera and shadow maps). */
const CHUNK = 48;
/** The props are few and small: bigger blocks, fewer draw calls. */
const PROP_CHUNK = 96;
const UP = new THREE.Vector3(0, 1, 0);
const RIGHT = new THREE.Vector3(1, 0, 0);

/** Weathervanes, ladders, washing, barrels, a hatch and a cat (see props.ts): one instanced batch per model. */
function Props() {
  const batches = useMemo(() => {
    const by = new Map<ModelName, THREE.Matrix4[]>();
    const q = new THREE.Quaternion();
    const tilt = new THREE.Quaternion();
    const at = new THREE.Vector3();
    const scale = new THREE.Vector3();
    for (const p of roofProps()) {
      q.setFromAxisAngle(UP, p.yaw);
      if (p.tilt) q.premultiply(tilt.setFromAxisAngle(RIGHT, p.tilt));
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
    for (let x = -40; x < 175; ) {
      const kind = Math.floor(r() * 3);
      const w = [5.6, 6.2, 5.0][kind];
      // the Markt opens up behind the row: no houses in front of the Waag
      if (x + w > MARKT.from && x < MARKT.to) x = MARKT.to;
      back[kind].push(place(x + w / 2, -3.5 + r() * 2.5, -19, { yaw: Math.PI / 2, sy: 0.95 + r() * 0.25 }));
      x += w + 0.05;
    }
    return {
      roofs,
      back,
      // just behind the ridge, between the courier and the towers
      chimneys: ROOF.covers.map((x) => place(x, roofAt(x, RIDGE_Z - CHIMNEY_Z) - 0.05, CHIMNEY_Z, { yaw: (r() - 0.5) * 0.1 })),
      towers: TOWERS.map((t) => place(t.x, 0, t.z)),
      trees: [8, 52, 104].map((x) => place(x, 0, 9.5, { s: 1.5, yaw: x })),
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
      {GABLES.map((name, i) => (
        <Instanced key={name} name={name} placements={p.back[i]} chunk={CHUNK} axis="x" />
      ))}
      <group position={[MARKT.x, 0, MARKT.z]} rotation-y={MARKT.yaw}>
        <Model name="waag" />
        <Model name="zalm" position={[-17, 0, 1.5]} />
      </group>
      <Streets />
    </>
  );
}

/** One searchlight on its tower: the beam in the damp air, the light on the tiles, the crew. */
function Searchlight({ sim, i, halo }: { sim: React.RefObject<RoofSim>; i: number; halo: Cards }) {
  const t = TOWERS[i];
  const beam = useBeam(ROOF.beams[i].r, 0.62, "#ffe4b0");
  const foot = useMemo(() => new THREE.Vector3(t.x, TOWER_TOP, t.z + 1.2), [t]);
  const lens = useMemo(() => foot.clone().setY(TOWER_TOP + 1.35), [foot]);
  const aim = useRef(new THREE.Vector3());
  const target = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ camera }) => {
    const x = lightX(i, sim.current);
    aim.current.set(x, ridgeAt(x) + 0.2, RIDGE_Z + 0.9);
    target.position.copy(aim.current);
    target.updateMatrixWorld();
    beam.aim(lens, aim.current);
    // the lens flares when it looks our way
    const facing = Math.max(0, aim.current.clone().sub(lens).normalize().dot(camera.position.clone().sub(lens).normalize()));
    const size = 3.2 + 5 * facing * facing;
    halo.set(i, lens.x, lens.y, lens.z, size, size, 0.75 + 0.6 * facing);
  });
  return (
    <>
      <Post foot={foot} aim={aim} />
      <primitive object={target} />
      <primitive object={beam.mesh} />
      <spotLight ref={spotOnly} position={lens} target={target} color="#ffe0ab" intensity={900} angle={0.13} penumbra={0.45} distance={90} decay={1.5} castShadow={TUNING.gfx.spotShadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
    </>
  );
}

/** The searchlights on the lookout towers and the glare of their lenses. */
function Lights({ sim }: { sim: React.RefObject<RoofSim> }) {
  const halo = useMemo(() => {
    const cards = new Cards(TOWERS.length, "halo");
    TOWERS.forEach((_, i) => cards.color(i, 1, 0.78, 0.42));
    return cards;
  }, []);
  useEffect(() => () => halo.dispose(), [halo]);
  useFrame(({ clock }) => halo.commit(clock.elapsedTime));
  return (
    <>
      {TOWERS.map((_, i) => (
        <Searchlight key={i} sim={sim} i={i} halo={halo} />
      ))}
      <primitive object={halo.mesh} />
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
      <Lights sim={sim} />
    </group>
  );
}
