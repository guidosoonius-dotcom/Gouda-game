"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TUNING } from "@/game/tuning";
import { prefersStill } from "@/lib/still";
import { wagonSound } from "@/lib/wagonSound";
import { Cards } from "@/components/canal/cards";
import { ROAD, type RideSim } from "./sim";

const PUFFS = 3;
const SPRAY = 14;
/** The horse's muzzle in the wagon's frame (horse 2 m ahead of the wagon, its nose 1.35 m further). */
const MUZZLE = new THREE.Vector3(0, 1.72, 3.32);

/** Moves `n` cards that each live a moment: born by `emit`, then drifting under gravity and drag. */
interface Bit { age: number; life: number; at: THREE.Vector3; v: THREE.Vector3; size: number }
const bits = (n: number): Bit[] => Array.from({ length: n }, () => ({ age: Infinity, life: 1, at: new THREE.Vector3(), v: new THREE.Vector3(), size: 1 }));

/**
 * February: the horse breathes out small clouds that hang in the air behind it, a little more often
 * at a trot. Three cards, recycled; none with "minder beweging".
 */
export function Breath({ sim, cart }: { sim: React.RefObject<RideSim>; cart: React.RefObject<THREE.Group | null> }) {
  const cards = useMemo(() => new Cards(PUFFS, "smoke"), []);
  const puffs = useMemo(() => bits(PUFFS), []);
  useEffect(() => () => cards.dispose(), [cards]);
  const next = useRef(0.6);
  const slot = useRef(0);
  const trotted = useRef(false);
  useFrame(({ clock }, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    const L = TUNING.ride.look;
    next.current -= dt;
    if (next.current <= 0 && cart.current && !prefersStill()) {
      next.current = L.breathWalk + (L.breathTrot - L.breathWalk) * Math.min(1, s.v / TUNING.ride.trot);
      const p = puffs[slot.current++ % PUFFS];
      cart.current.localToWorld(p.at.copy(MUZZLE));
      // out and down from the nostrils, in the direction the horse looks
      p.v.set(0, -0.05, 0.55).applyQuaternion(cart.current.quaternion);
      p.age = 0;
      // the first breath once it stands still is one you hear
      if (s.v > 1) trotted.current = true;
      else if (s.v < 0.1 && trotted.current) (wagonSound.snort(), (trotted.current = false));
    }
    puffs.forEach((p, i) => {
      p.age += dt;
      const k = Math.min(1, p.age / L.breathLife);
      p.at.addScaledVector(p.v, dt);
      p.v.multiplyScalar(Math.exp(-1.8 * dt));
      p.at.y += 0.12 * dt;
      const w = 0.35 + k * 1.1;
      cards.set(i, p.at.x, p.at.y, p.at.z, w, w, 0.62 * Math.sin(Math.PI * Math.min(1, k * 1.6 + 0.08)) * (1 - k), i * 0.37 + slot.current * 0.1, k);
      cards.color(i, 0.86, 0.88, 0.9);
    });
    cards.commit(clock.elapsedTime);
  });
  return <primitive object={cards.mesh} />;
}

/** Muddy water thrown up by a wheel in a hole: droplets in an arc and a short brown spray. */
export function Splash({ sim }: { sim: React.RefObject<RideSim> }) {
  const cards = useMemo(() => new Cards(SPRAY, "drops"), []);
  const spray = useMemo(() => bits(SPRAY), []);
  useEffect(() => () => cards.dispose(), [cards]);
  const seen = useRef(0);
  useFrame(({ clock }, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    const hits = s.hit.filter(Boolean).length;
    if (hits > seen.current && !prefersStill()) {
      const hole = ROAD.holes.reduce((a, h, i) => (s.hit[i] && Math.abs(h.z - s.z) < Math.abs(a.z - s.z) ? h : a), { x: s.x, z: s.z + 99, r: 1 });
      const force = 0.6 + 0.6 * Math.min(1, s.v / TUNING.ride.trot);
      spray.forEach((b, i) => {
        const a = (i / SPRAY) * Math.PI * 2 + (i % 3) * 0.3;
        const out = 0.9 + ((i * 7) % 5) * 0.28;
        b.at.set(hole.x + Math.cos(a) * hole.r * 0.5, 0.12, hole.z + Math.sin(a) * hole.r * 0.4);
        b.v.set(Math.cos(a) * out, 2.1 + ((i * 3) % 4) * 0.45, Math.sin(a) * out - s.v * 0.25).multiplyScalar(force);
        b.age = 0;
        b.life = 0.55 + ((i * 5) % 4) * 0.08;
        b.size = 0.55 + ((i * 11) % 5) * 0.12;
      });
    }
    seen.current = hits;
    spray.forEach((b, i) => {
      b.age += dt;
      const k = Math.min(1, b.age / b.life);
      if (k < 1) {
        b.v.y -= 9.8 * dt;
        b.at.addScaledVector(b.v, dt);
      }
      const w = b.size * (0.5 + k * 1.1);
      cards.set(i, b.at.x, Math.max(0.05, b.at.y), b.at.z, w, w, k < 1 ? 0.95 * (1 - k * k) : 0, i * 0.61, k);
      cards.color(i, 0.3, 0.27, 0.23);
    });
    cards.commit(clock.elapsedTime);
  });
  return <primitive object={cards.mesh} />;
}
