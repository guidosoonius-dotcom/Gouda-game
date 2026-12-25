"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useModel } from "@/components/canal/Kit";
import { lead } from "./arrive";
import { ROAD, type RideSim } from "./sim";

/** Axle ends of the wagon in its own frame (its front is +Z); the front wheels are the smaller ones. */
export const WHEELS = [
  { x: 0.88, z: -2.42, r: 0.52 },
  { x: -0.88, z: -2.42, r: 0.52 },
  { x: 0.88, z: 0.04, r: 0.451 },
  { x: -0.88, z: 0.04, r: 0.451 },
];
/** How deep a wheel drops into the middle of a pothole, and how far it climbs over the edge. */
const DEEP = 0.13;

/** How much lower the road is at a place: a bowl in every pothole. */
function dip(x: number, z: number) {
  for (const h of ROAD.holes) {
    const d = Math.hypot(x - h.x, (z - h.z) / 0.76) / h.r;
    if (d < 1) return DEEP * (1 - d * d);
  }
  return 0;
}

/**
 * The four wheels, apart from the bed: that rides on its springs, they stay on the road, roll by the
 * distance covered and drop into the potholes one by one.
 */
export function Wheels({ sim, cart }: { sim: React.RefObject<RideSim>; cart: React.RefObject<THREE.Group | null> }) {
  const wiel = useModel("wiel");
  const ref = useRef<THREE.InstancedMesh>(null);
  const run = useRef(0);
  const drop = useRef(WHEELS.map(() => 0));
  const mesh = useMemo(() => {
    let found: THREE.Mesh | undefined;
    wiel.traverse((o) => (o as THREE.Mesh).isMesh && !found && (found = o as THREE.Mesh));
    return found!;
  }, [wiel]);
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), t: new THREE.Quaternion(), at: new THREE.Vector3(), s: new THREE.Vector3(), x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0) }), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    run.current += sim.current.v * dt;
    const { m, q, t, at, s, x, y } = tmp;
    const turn = lead(sim.current);
    WHEELS.forEach((w, i) => {
      const low = cart.current ? dip(cart.current.localToWorld(at.set(w.x, 0, w.z)).x, at.z) : 0;
      drop.current[i] += (low - drop.current[i]) * (1 - Math.exp(-22 * dt));
      q.setFromAxisAngle(x, run.current / w.r);
      if (w.x < 0) q.multiply(t.setFromAxisAngle(y, Math.PI)); // the hub cap points outward on both sides
      at.set(w.x, w.r - drop.current[i], w.z);
      if (w.z > 0) (q.premultiply(t.setFromAxisAngle(y, turn)), at.applyAxisAngle(y, turn)); // the front axle turns with the horse
      ref.current!.setMatrixAt(i, m.compose(at, q, s.setScalar(w.r)));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[mesh.geometry, mesh.material, WHEELS.length]} castShadow receiveShadow frustumCulled={false} />;
}
