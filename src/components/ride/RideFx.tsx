"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TUNING } from "@/game/tuning";
import { prefersStill } from "@/lib/still";
import type { RideSim } from "./sim";

const PUFFS = 3;
/** The horse's muzzle in the wagon's frame (horse 2 m ahead of the wagon, its nose 1.35 m further). */
const MUZZLE = new THREE.Vector3(0, 1.72, 3.32);

/** A soft round blot, drawn once, for breath in the cold. */
function softDot() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,0.9)");
  grad.addColorStop(0.45, "rgba(255,255,255,0.35)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * February: the horse breathes out small clouds that hang in the air behind it, a little more often
 * at a trot. Three billboards, recycled; none with "minder beweging".
 */
export function Breath({ sim, cart }: { sim: React.RefObject<RideSim>; cart: React.RefObject<THREE.Group | null> }) {
  const tex = useMemo(softDot, []);
  const puffs = useMemo(
    () =>
      Array.from({ length: PUFFS }, () => {
        const mat = new THREE.MeshBasicMaterial({ map: tex, color: "#eef1f2", transparent: true, opacity: 0, depthWrite: false });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        mesh.visible = false;
        return { mesh, mat, age: Infinity, drift: new THREE.Vector3() };
      }),
    [tex],
  );
  useEffect(
    () => () => {
      tex.dispose();
      for (const p of puffs) (p.mesh.geometry.dispose(), p.mat.dispose());
    },
    [tex, puffs],
  );
  const next = useRef(0.6);
  const slot = useRef(0);
  useFrame(({ camera }, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    const L = TUNING.ride.look;
    const still = prefersStill();
    next.current -= dt;
    if (next.current <= 0 && cart.current && s.status !== "done" && !still) {
      const fast = Math.min(1, s.v / TUNING.ride.trot);
      next.current = L.breathWalk + (L.breathTrot - L.breathWalk) * fast;
      const p = puffs[slot.current++ % PUFFS];
      cart.current.localToWorld(p.mesh.position.copy(MUZZLE));
      // out and down from the nostrils, in the direction the horse looks
      p.drift.set(0, -0.05, 0.55).applyQuaternion(cart.current.quaternion);
      p.age = 0;
    }
    for (const p of puffs) {
      p.age += dt;
      const k = p.age / L.breathLife;
      p.mesh.visible = k < 1;
      if (k >= 1) continue;
      p.mesh.position.addScaledVector(p.drift, dt);
      p.drift.multiplyScalar(Math.exp(-1.8 * dt));
      p.mesh.position.y += 0.12 * dt;
      p.mesh.scale.setScalar(0.25 + k * 0.9);
      p.mat.opacity = 0.5 * Math.sin(Math.PI * Math.min(1, k * 1.6 + 0.08)) * (1 - k);
      p.mesh.quaternion.copy(camera.quaternion);
    }
  });
  return (
    <>
      {puffs.map((p, i) => (
        <primitive key={i} object={p.mesh} />
      ))}
    </>
  );
}
