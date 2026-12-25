"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SPOT_LAYER } from "./Kit";
import { MATERIALS, PLANT_SHADOW } from "./materials";

/**
 * Plants as cut-out photographs on crossed cards (`public/img/kit/plants.webp`), thousands of stems for
 * a few triangles each. The atlas has two clumps of reed on top, four tufts of grass and four bunches
 * of willow shoots below; mirrored copies double that.
 */
const CELLS: Record<PlantKind, { at: (i: number) => [number, number, number, number]; n: number; w: number; h: number; cards: number }> = {
  reed: { at: (i) => [i * 0.5, 0.5, 0.5, 0.5], n: 2, w: 1.75, h: 1.9, cards: 3 },
  grass: { at: (i) => [i * 0.25, 0.25, 0.25, 0.25], n: 4, w: 0.72, h: 0.5, cards: 2 },
  willow: { at: (i) => [i * 0.25, 0, 0.25, 0.25], n: 4, w: 1.5, h: 1.75, cards: 2 },
};
export type PlantKind = "reed" | "grass" | "willow";
export interface Plant {
  at: THREE.Matrix4;
  /** Which picture; any whole number. */
  pick: number;
  tint?: THREE.Color;
}

function cards({ w, h, cards: n }: { w: number; h: number; cards: number }) {
  const pos: number[] = [], uv: number[] = [], index: number[] = [];
  const steps = 3;
  for (let c = 0; c < n; c++) {
    const a = (c / n) * Math.PI;
    const base = pos.length / 3;
    for (let y = 0; y <= steps; y++)
      for (const x of [-0.5, 0.5]) {
        pos.push(Math.cos(a) * x * w, (y / steps) * h, Math.sin(a) * x * w);
        uv.push(x + 0.5, y / steps);
      }
    for (let y = 0; y < steps; y++) {
      const i = base + y * 2;
      index.push(i, i + 1, i + 3, i, i + 3, i + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function Bed({ kind, plants, shadow, spot }: { kind: PlantKind; plants: Plant[]; shadow?: boolean; spot?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => {
    const { at, n } = CELLS[kind];
    const g = cards(CELLS[kind]);
    const cell = new Float32Array(plants.length * 4);
    plants.forEach((p, i) => {
      const [u, v, w, h] = at(p.pick % n);
      const mirrored = Math.floor(p.pick / n) % 2 === 1;
      cell.set(mirrored ? [u + w, v, -w, h] : [u, v, w, h], i * 4);
    });
    g.setAttribute("cell", new THREE.InstancedBufferAttribute(cell, 4));
    return g;
  }, [kind, plants]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useLayoutEffect(() => {
    const m = ref.current!;
    plants.forEach((p, i) => {
      m.setMatrixAt(i, p.at);
      if (p.tint) m.setColorAt(i, p.tint);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    if (spot) m.layers.enable(SPOT_LAYER);
    m.computeBoundingSphere();
  }, [plants, spot, geometry]);
  return <instancedMesh ref={ref} args={[geometry, MATERIALS.plant, plants.length]} castShadow={shadow || spot} receiveShadow customDepthMaterial={PLANT_SHADOW} />;
}

/** `chunk`: split along Z into blocks of this many metres, each culled on its own. */
export function Plants({ kind, plants, chunk = 50, shadow, spot }: { kind: PlantKind; plants: Plant[]; chunk?: number; shadow?: boolean; spot?: boolean }) {
  const blocks = useMemo(() => {
    const map = new Map<number, Plant[]>();
    for (const p of plants) {
      const key = Math.floor(p.at.elements[14] / chunk);
      (map.get(key) ?? map.set(key, []).get(key)!).push(p);
    }
    return [...map.entries()];
  }, [plants, chunk]);
  return (
    <>
      {blocks.map(([key, list]) => (
        <Bed key={key} kind={kind} plants={list} shadow={shadow} spot={spot} />
      ))}
    </>
  );
}
