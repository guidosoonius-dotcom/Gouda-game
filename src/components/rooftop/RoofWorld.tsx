"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useRim } from "@/components/canal/Figure";
import { Post } from "@/components/canal/CanalGuards";
import { Instanced, Model, place, preload, spotOnly, type ModelName } from "@/components/canal/Kit";
import { rng } from "@/components/canal/layout";
import { beamTexture, radialTexture } from "@/components/canal/textures";
import { TUNING } from "@/game/tuning";
import { CHIMNEY_Z, HOUSES, RIDGE_Z, TOWERS, TOWER_TOP, ridgeAt, roofAt, type RoofKind } from "./layout";
import { roofProps } from "./props";
import { ROOF, beamX, type RoofSim } from "./sim";

const GABLES: ModelName[] = ["gevel_trap", "gevel_klok", "gevel_tuit"];
const ROOFS: RoofKind[] = ["dakhuis", "dakhuis_steil", "dakhuis_plat"];
preload([...GABLES, ...ROOFS, "waag", "zalm", "schoorsteen", "koerier", "uitkijk", "soldaat", "zoeklicht", "boom", "duif", "moves", "windvaan", "dakladder", "waslijn", "ton", "dakluik", "kat"]);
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
      <mesh rotation-x={-Math.PI / 2} position={[60, 0, 0]} receiveShadow>
        <planeGeometry args={[400, 240]} />
        <meshStandardMaterial color="#1a2029" roughness={1} />
      </mesh>
    </>
  );
}

/** Searchlights on the lookout towers: cone, pool of light on the tiles, and their crews. */
function Lights({ sim }: { sim: React.RefObject<RoofSim> }) {
  const beam = useMemo(beamTexture, []);
  const pool = useMemo(radialTexture, []);
  const feet = useMemo(() => TOWERS.map((t) => new THREE.Vector3(t.x, TOWER_TOP, t.z + 1.2)), []);
  const aims = useRef(TOWERS.map(() => new THREE.Vector3()));
  const aimRefs = useMemo(() => aims.current.map((v) => ({ current: v })), []);
  const targets = useMemo(() => TOWERS.map(() => new THREE.Object3D()), []);
  const cones = useRef<(THREE.Mesh | null)[]>([]);
  const pools = useRef<(THREE.Sprite | null)[]>([]);

  useFrame(() => {
    TOWERS.forEach((_, i) => {
      const x = beamX(i, sim.current.t);
      const to = aims.current[i].set(x, ridgeAt(x) + 0.2, RIDGE_Z + 0.9);
      const from = feet[i].clone().setY(TOWER_TOP + 1.35);
      targets[i].position.copy(to);
      targets[i].updateMatrixWorld();
      pools.current[i]?.position.copy(to);
      const cone = cones.current[i];
      if (cone) {
        const dir = to.clone().sub(from);
        const len = dir.length();
        cone.position.copy(from).addScaledVector(dir, 0.5);
        cone.quaternion.setFromUnitVectors(UP, dir.normalize().negate());
        cone.scale.set(ROOF.beams[i].r, len, ROOF.beams[i].r);
      }
    });
  });

  const glow = { color: "#ffd98a", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;
  return (
    <>
      {TOWERS.map((_, i) => (
        <group key={i}>
          <Post foot={feet[i]} aim={aimRefs[i]} />
          <primitive object={targets[i]} />
          <spotLight ref={spotOnly} position={[feet[i].x, TOWER_TOP + 1.35, feet[i].z]} target={targets[i]} color="#ffd27a" intensity={900} angle={0.13} penumbra={0.5} distance={90} decay={1.5} castShadow={TUNING.gfx.spotShadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
          <sprite position={[feet[i].x, TOWER_TOP + 1.35, feet[i].z]} scale={1.6}>
            <spriteMaterial map={pool} {...glow} opacity={0.7} />
          </sprite>
          <mesh ref={(m) => void (cones.current[i] = m)}>
            <cylinderGeometry args={[0.05, 1, 1, 20, 1, true]} />
            <meshBasicMaterial {...glow} alphaMap={beam} opacity={0.16} side={THREE.DoubleSide} />
          </mesh>
          <sprite ref={(m) => void (pools.current[i] = m)} scale={[ROOF.beams[i].r * 3.2, ROOF.beams[i].r * 3.2, 1]}>
            <spriteMaterial map={pool} {...glow} opacity={0.42} />
          </sprite>
        </group>
      ))}
    </>
  );
}

export function RoofWorld({ sim }: { sim: React.RefObject<RoofSim> }) {
  useRim("#a9c6f2", 1.4, [0.5, 0.8, -0.6]);
  return (
    <group>
      <Town />
      <Props />
      <Lights sim={sim} />
    </group>
  );
}
