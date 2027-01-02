"use client";

import { preloadWear } from "./cloth";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { asset } from "@/lib/asset";
import { FEET, goesOn, standsAt } from "./contact";
import { flatten } from "./flatten";
import { LOOKS } from "./looks";
import { glow, MATERIALS } from "./materials";

export { glow, sway } from "./materials";

/** GLBs built by `npm run assets` from assets/blender/build_*.py. */
const NAMES = [
  "kade", "schouw", "ophaalbrug", "sluisdeur", "soldaat", "zoeklicht", "lantaarn", "boom", "fiets",
  "meerpaal", "wachtpost", "vracht", "gevel_trap", "gevel_klok", "gevel_tuit",
  "dakhuis", "schoorsteen", "koerier", "sintjan", "uitkijk", "man", "vrouw", "puin", "ruine", "schuilkelder",
  "gevel_trap_schade", "gevel_klok_schade", "gevel_tuit_schade", "vliegtuig", "handkar", "eend", "duif", "moves", "dakhuis_steil", "dakhuis_plat", "pan", "overvalwagen", "boom_kaal", "knotwilg", "waag", "zalm", "zak", "molen", "zandzakken", "wiel", "boerderij", "lamoen", "drukkerij",
  // from Polyfork (assets/polyfork.json), imported with scripts/polyfork.cjs
  "windvaan", "dakladder", "ton", "dakluik", "kat", "wagen", "paard",
  "slagboom", "schilderhuis", "zijspan", "verduisterlamp", "aanplakbord", "prikkeldraad",
  // from the drone game (assets/dronegame.json): people (`usePerson`), boats and birds (`Things.tsx`)
  "heer", "ambtenaar", "winterjas", "schipper", "oma", "baret", "hoofddoek", "meisje", "jongen", "tjalk", "sloep", "zwaan", "eendin",
] as const;
export type ModelName = (typeof NAMES)[number];

export const url = (name: ModelName) => asset(`/models/${name}.glb`);
/** Fetch the models of one minigame before its scene mounts. */
export const preload = (names: ModelName[]) => {
  names.forEach((n) => useGLTF.preload(url(n)));
  preloadWear(names);
};

/**
 * Searchlight shadows only render the objects on this layer (people, boats, reeds, chimneys): the
 * moon's shadow map already draws the whole set, and drawing it again per searchlight doubled the
 * triangles of a frame.
 */
export const SPOT_LAYER = 1;
export const spotCaster = (o: THREE.Object3D | null) => void o?.traverse((c) => c.layers.enable(SPOT_LAYER));
export const spotOnly = (l: THREE.SpotLight | null) => void l?.shadow.camera.layers.set(SPOT_LAYER);

/** Light behind some of the blackout curtains while a scene is mounted (0: all windows dark). */
export function useWindowGlow(value: number) {
  useEffect(() => {
    glow.uWindowGlow.value = value;
    return () => void (glow.uWindowGlow.value = 0);
  }, [value]);
}

/** A private copy of a kit model (for unique, animated things: boat, soldiers, searchlights). */
export function useModel(name: ModelName) {
  const { scene } = useGLTF(url(name));
  return useMemo(() => flatten(scene, LOOKS[name]).clone(true), [scene, name]);
}

export function Model({ name, ...props }: { name: ModelName } & React.ComponentProps<"group">) {
  const object = useModel(name);
  const ref = useRef<THREE.Group>(null);
  useEffect(() => (FEET[name] ? goesOn(ref.current!, FEET[name]) : undefined), [name]);
  return (
    <group {...props} ref={ref}>
      <primitive object={object} />
    </group>
  );
}

type Live = (time: number, placements: THREE.Matrix4[]) => void;

function Part({ mesh, placements, tints, live, spot, cull }: { mesh: THREE.Mesh; placements: THREE.Matrix4[]; tints?: THREE.Color[]; live?: Live; spot?: boolean; cull?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const write = () => {
    const m = new THREE.Matrix4();
    placements.forEach((p, i) => ref.current!.setMatrixAt(i, m.multiplyMatrices(p, mesh.matrixWorld)));
    ref.current!.instanceMatrix.needsUpdate = true;
  };
  useLayoutEffect(() => {
    write();
    if (spot) ref.current!.layers.enable(SPOT_LAYER);
    if (cull) ref.current!.computeBoundingSphere();
    tints?.forEach((c, i) => ref.current!.setColorAt(i, c));
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, [mesh, placements, tints, spot, cull]); // eslint-disable-line react-hooks/exhaustive-deps
  // `live` may move the instances every frame (bobbing boats, drifting leaves).
  useFrame(({ clock }) => {
    if (!live) return;
    live(clock.elapsedTime, placements);
    write();
  });
  return <instancedMesh ref={ref} args={[mesh.geometry, mesh.material, placements.length]} frustumCulled={!!cull} castShadow={mesh.castShadow} receiveShadow={mesh.receiveShadow} />;
}

interface InstancedProps {
  name: ModelName;
  placements: THREE.Matrix4[];
  tints?: THREE.Color[];
  /** Keep a single named node of the model. */
  only?: string;
  live?: Live;
  /** Also casts searchlight shadows. */
  spot?: boolean;
  /**
   * Split a long row into blocks of this many metres along `axis` (Z unless told otherwise), each
   * culled on its own, so the camera and the shadow maps only draw the blocks they see. Not with `live`.
   */
  chunk?: number;
  axis?: "x" | "z";
}

/** Many copies of one kit model: one draw call per material kind (per block when chunked). */
export function Instanced({ name, placements, tints, only, live, spot, chunk, axis = "z" }: InstancedProps) {
  const { scene } = useGLTF(url(name));
  const parts = useMemo(() => {
    const root = flatten(scene, LOOKS[name]);
    root.updateMatrixWorld(true);
    const out: THREE.Mesh[] = [];
    (only ? root.getObjectByName(only)! : root).traverse((o) => (o as THREE.Mesh).isMesh && out.push(o as THREE.Mesh));
    return out;
  }, [scene, only, name]);
  const blocks = useMemo(() => {
    if (!chunk) return [{ placements, tints }];
    const map = new Map<number, { placements: THREE.Matrix4[]; tints?: THREE.Color[] }>();
    placements.forEach((p, i) => {
      const key = Math.floor(p.elements[axis === "x" ? 12 : 14] / chunk);
      const b = map.get(key) ?? { placements: [], tints: tints ? [] : undefined };
      b.placements.push(p);
      if (tints) b.tints!.push(tints[i]);
      map.set(key, b);
    });
    return [...map.values()];
  }, [placements, tints, chunk, axis]);
  useEffect(() => (FEET[name] && !live && !only ? standsAt(placements, FEET[name]) : undefined), [name, placements, live, only]);
  if (placements.length === 0) return null;
  return (
    <>
      {blocks.map((b, bi) =>
        parts.map((mesh) => (
          <Part key={`${bi}-${mesh.uuid}`} mesh={mesh} placements={b.placements} tints={mesh.material === MATERIALS.flat ? b.tints : undefined} live={live} spot={spot} cull={!!chunk} />
        )),
      )}
    </>
  );
}

const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
// Scratch objects for `place`: it runs for every animated instance every frame, so it must not allocate.
const PQ = new THREE.Quaternion();
const PR = new THREE.Quaternion();
const PP = new THREE.Vector3();
const PS = new THREE.Vector3();
export function place(x: number, y: number, z: number, o: { yaw?: number; roll?: number; s?: number; sy?: number } = {}, into = new THREE.Matrix4()) {
  PQ.setFromAxisAngle(Y, o.yaw ?? 0);
  if (o.roll) PQ.multiply(PR.setFromAxisAngle(Z, o.roll));
  const s = o.s ?? 1;
  return into.compose(PP.set(x, y, z), PQ, PS.set(s, s * (o.sy ?? 1), s));
}
