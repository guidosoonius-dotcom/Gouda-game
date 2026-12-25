"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { useContact } from "@/components/canal/Contact";
import { url } from "@/components/canal/Kit";
import { TUNING } from "@/game/tuning";
import { prefersStill } from "@/lib/still";
import { wagonSound } from "@/lib/wagonSound";
import { coatMaterial, smoothed } from "./coat";
import { lead } from "./arrive";
import { Gait } from "./gait";
import { reinEnd } from "./reins";
import { surfaceAt, type RideSim } from "./sim";
import { HORSE_Z } from "./team";

/** What the wagon behind it needs to know of the horse. */
export interface HorseState {
  /** 0..1: how hard the reins are pulled. */
  rein: number;
  /** Where the reins come off its collar, in the world: on its left (1) or right (-1). */
  end: (side: 1 | -1, out: THREE.Vector3) => THREE.Vector3;
}

/** The draft horse between its shafts: every hoof stays on its spot of the road, and it trots when it is let go (`gait.ts`). */
export function Horse({ sim, shafts, state }: { sim: React.RefObject<RideSim>; shafts: THREE.Object3D; state: React.RefObject<HorseState | null> }) {
  const gltf = useGLTF(url("paard"));
  const { root, gait, skeleton } = useMemo(() => {
    const root = clone(gltf.scene);
    const mat = coatMaterial();
    let skeleton: THREE.Skeleton | undefined;
    root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh) return;
      m.material = mat;
      m.geometry = smoothed(m.geometry);
      m.castShadow = true;
      m.frustumCulled = false;
      skeleton = m.skeleton;
    });
    return { root, gait: new Gait(root), skeleton: skeleton! };
  }, [gltf]);
  const st = useRef({ trot: 0, go: 0, rein: 0, v: 0 });
  useContact(root, gait.shade);

  useFrame(({ clock }, delta) => {
    const s = sim.current;
    const h = st.current;
    const dt = Math.min(delta, 0.05);
    const T = TUNING.ride;
    const ease = (from: number, to: number, rate: number) => from + (to - from) * (1 - Math.exp(-rate * dt));
    h.trot = ease(h.trot, Math.max(0, Math.min(1, (s.v - T.walk - 0.2) / (T.trot - T.walk - 0.8))), 3);
    h.go = ease(h.go, s.v > 0.06 ? 1 : 0, 5);
    // whoever slows down is being held back
    h.rein = ease(h.rein, dt > 0 && (s.v - h.v) / dt < -0.2 ? 1 : 0, 5);
    h.v = s.v;
    // where it is on the road: ahead of the front axle, which it turns
    const yaw = Math.PI + s.yaw + lead(s);
    gait.move({ x: s.x + HORSE_Z * Math.sin(yaw), z: s.z + HORSE_Z * Math.cos(yaw), yaw }, dt, { ...h, t: clock.elapsedTime, life: prefersStill() ? 0.35 : 1 });
    // the shafts hang on its back at one end and turn on the axle at the other
    shafts.rotation.x = -gait.rise / HORSE_Z;
    // every hoof is heard as it lands, on whatever lies under it: the front ones reach the planks first
    for (const leg of gait.landed) wagonSound.step(leg, surfaceAt(s.z - HORSE_Z + (leg % 2 ? -0.4 : 0.8)), s.v);
    state.current = { rein: h.rein, end: (side, out) => reinEnd(skeleton, side, out) };
  });
  return (
    <>
      <primitive object={shafts} />
      <primitive object={root} position={[0, 0, HORSE_Z]} />
    </>
  );
}
