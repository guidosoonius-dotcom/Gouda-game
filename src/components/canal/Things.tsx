"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SPOT_LAYER, url, type ModelName } from "./Kit";
import { rimmed } from "./Figure";

/** The boats and birds of the drone game: one mesh with a picture of its own (see assets/dronegame). */
export type ThingName = Extract<ModelName, "tjalk" | "sloep" | "zwaan" | "eend" | "eendin">;

function useThing(name: ThingName, rough: number, tint: string) {
  const { scene } = useGLTF(url(name));
  return useMemo(() => {
    const mesh = scene.getObjectByProperty("isMesh", true) as THREE.Mesh;
    const material = mesh.material as THREE.MeshStandardMaterial;
    material.roughness = rough;
    material.color.set(tint);
    material.envMapIntensity = 0.8;
    rimmed(material);
    scene.updateMatrixWorld(true);
    return { geometry: mesh.geometry, material, local: mesh.matrixWorld.clone() };
  }, [scene, rough, tint]);
}

/** Copies of one thing in a single draw call. `live` may move them every frame, as with `Instanced`. */
export function Things({ name, placements, live, spot, rough = 0.85, tint = "#ffffff" }: { name: ThingName; placements: THREE.Matrix4[]; live?: (time: number, placements: THREE.Matrix4[]) => void; spot?: boolean; rough?: number; tint?: string }) {
  const { geometry, material, local } = useThing(name, rough, tint);
  const ref = useRef<THREE.InstancedMesh>(null);
  const M = useMemo(() => new THREE.Matrix4(), []);
  const write = () => {
    placements.forEach((p, i) => ref.current!.setMatrixAt(i, M.multiplyMatrices(p, local)));
    ref.current!.instanceMatrix.needsUpdate = true;
  };
  useLayoutEffect(() => {
    write();
    if (spot) ref.current!.layers.enable(SPOT_LAYER);
  }, [placements, geometry]); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(({ clock }) => {
    if (!live) return;
    live(clock.elapsedTime, placements);
    write();
  });
  return <instancedMesh ref={ref} args={[geometry, material, placements.length]} frustumCulled={false} castShadow receiveShadow />;
}
