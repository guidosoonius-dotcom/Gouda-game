"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Cards } from "@/components/canal/cards";
import { TUNING } from "@/game/tuning";
import type { BikeSim } from "./sim";

const SLOTS = 3;
const PIECES = 34;
/** Billows of dust per impact. */
const PUFFS = 8;
const GRAVITY = 24;
const TONES = ["#7a4a3a", "#5a3a30", "#8a8579", "#4a3028", "#6b5d52"];

interface Piece {
  p: THREE.Vector3;
  v: THREE.Vector3;
  spin: THREE.Vector3;
  rot: THREE.Euler;
  scale: number;
}

/**
 * Where a bomb is about to fall the street is marked first (this is gameplay and always drawn),
 * then comes the flash and a billow of dust, and, if graphics allow, bricks and roof tiles
 * flying through the air.
 */
export function BikeBombs({ sim }: { sim: React.RefObject<BikeSim> }) {
  const marks = useRef<(THREE.Group | null)[]>([]);
  const dust = useMemo(() => new Cards(SLOTS * PUFFS, "smoke"), []);
  const burst = useMemo(() => new Cards(SLOTS, "halo", { haze: 0.004 }), []);
  useEffect(() => () => (dust.dispose(), burst.dispose()), [dust, burst]);
  const flash = useRef<THREE.PointLight>(null);
  const chunks = useRef<(THREE.InstancedMesh | null)[]>([]);
  const last = useRef(Array.from({ length: SLOTS }, () => ({ x: 0, z: 0, t: -99, fired: true })));
  const pieces = useMemo(
    () =>
      Array.from({ length: SLOTS }, () =>
        Array.from({ length: PIECES }, (): Piece => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), spin: new THREE.Vector3(), rot: new THREE.Euler(), scale: 0.2 })),
      ),
    [],
  );
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const one = useMemo(() => new THREE.Vector3(), []);

  useLayoutEffect(() => {
    chunks.current.forEach((mesh) => {
      if (!mesh) return;
      for (let i = 0; i < PIECES; i++) mesh.setColorAt(i, new THREE.Color(TONES[i % TONES.length]));
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
  }, []);

  useFrame((_, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    let flashT = -Infinity;
    if (flash.current) flash.current.intensity = 0;
    for (let i = 0; i < SLOTS; i++) {
      const b = s.bombs[i];
      const g = marks.current[i];
      if (g) g.visible = !!b;
      if (b && g) {
        const k = 1 - (b.at - s.t) / TUNING.bike.bombWarn;
        g.position.set(b.x, 0.05, b.z);
        g.children[0].scale.setScalar(0.25 + 0.75 * k);
        const pulse = 0.5 + 0.5 * Math.sin(s.t * 12);
        ((g.children[1] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.6 + 0.4 * pulse;
        ((g.children[2] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.2 + 0.3 * pulse;
        last.current[i] = { x: b.x, z: b.z, t: b.at, fired: false };
      }
      const L = last.current[i];
      const age = s.t - L.t;
      if (age >= 0 && !L.fired) {
        L.fired = true;
        // spray bricks outward and up from the point of impact
        pieces[i].forEach((pc, n) => {
          const a = (n / PIECES) * Math.PI * 2 + n * 0.7;
          const out = 3 + ((n * 37) % 11);
          pc.p.set(L.x, 0.4, L.z);
          pc.v.set(Math.cos(a) * out, 8 + ((n * 53) % 12), Math.sin(a) * out);
          pc.spin.set(((n * 7) % 9) - 4, ((n * 5) % 7) - 3, ((n * 3) % 9) - 4);
          pc.rot.set(n, n * 2, n * 3);
          pc.scale = 0.14 + ((n * 13) % 7) * 0.05;
        });
      }
      // a ring of dust that rolls outward and a column that shoots up, brown and lit by the blast at first
      const live = age >= 0 && age < 3.6;
      for (let k = 0; k < PUFFS; k++) {
        const n = i * PUFFS + k;
        const up = k < 3;
        const a = (k / (PUFFS - 3)) * Math.PI * 2 + i;
        const go = live ? 1 - Math.exp(-2.6 * age) : 0;
        const reach = up ? 0 : 4.6 * go;
        const size = live ? (up ? 3 + go * (4 + k * 1.6) : 2.2 + go * 5) : 0;
        const fire = Math.exp(-age * 7);
        dust.set(n, L.x + Math.cos(a) * reach, up ? 0.8 + go * (2.6 + k * 2.4) + age * 0.5 : 0.7 + go * 0.9, L.z + Math.sin(a) * reach, size, size, live ? 0.95 * Math.pow(1 - age / 3.6, 1.2) : 0, n * 0.43, age * 0.35);
        dust.color(n, 0.1 + 2.2 * fire, 0.075 + 0.95 * fire, 0.06 + 0.25 * fire);
      }
      const ball = age >= 0 && age < 0.5 ? Math.pow(1 - age / 0.5, 2) : 0;
      burst.set(i, L.x, 1.8, L.z, 26, 22, ball);
      burst.color(i, 1, 0.62, 0.28);
      // one flash light for all bombs: the most recent impact takes it
      if (flash.current && age >= 0 && age < 0.6 && L.t >= flashT) {
        flashT = L.t;
        flash.current.position.set(L.x, 3, L.z);
        flash.current.intensity = 900 * Math.pow(1 - age / 0.6, 2);
      }
      const mesh = chunks.current[i];
      if (mesh) {
        mesh.visible = age >= 0 && age < 2.6;
        if (mesh.visible) {
          pieces[i].forEach((pc, n) => {
            pc.v.y -= GRAVITY * dt;
            pc.p.addScaledVector(pc.v, dt);
            if (pc.p.y < 0.1) {
              pc.p.y = 0.1;
              pc.v.set(pc.v.x * 0.4, Math.abs(pc.v.y) * 0.25, pc.v.z * 0.4);
            }
            pc.rot.x += pc.spin.x * dt;
            pc.rot.y += pc.spin.y * dt;
            pc.rot.z += pc.spin.z * dt;
            const sc = pc.scale * (age > 2 ? Math.max(0, 1 - (age - 2) / 0.6) : 1);
            mesh.setMatrixAt(n, m4.compose(pc.p, q.setFromEuler(pc.rot), one.set(sc, sc * 0.6, sc * 1.4)));
          });
          mesh.instanceMatrix.needsUpdate = true;
        }
      }
    }
    dust.commit(s.t);
    burst.commit(s.t);
  });

  return (
    <>
      <primitive object={dust.mesh} />
      <primitive object={burst.mesh} />
      <pointLight ref={flash} color="#ffd9a0" intensity={0} distance={40} decay={1.6} />
      {Array.from({ length: SLOTS }, (_, i) => (
        <group key={i}>
          <group ref={(g) => void (marks.current[i] = g)} visible={false}>
            <mesh rotation-x={-Math.PI / 2}>
              <circleGeometry args={[TUNING.bike.bombRadius, 36]} />
              <meshBasicMaterial color="#d81c10" transparent opacity={0.42} depthWrite={false} toneMapped={false} />
            </mesh>
            <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
              <ringGeometry args={[TUNING.bike.bombRadius - 0.38, TUNING.bike.bombRadius, 48]} />
              <meshBasicMaterial color="#fff0d8" transparent opacity={0.9} depthWrite={false} toneMapped={false} />
            </mesh>
            <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}>
              <ringGeometry args={[TUNING.bike.bombRadius * 0.45, TUNING.bike.bombRadius * 0.45 + 0.25, 40]} />
              <meshBasicMaterial color="#fff0d8" transparent opacity={0.4} depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
          {TUNING.gfx.life && (
            <instancedMesh ref={(m) => void (chunks.current[i] = m)} args={[undefined, undefined, PIECES]} frustumCulled={false} visible={false} castShadow>
              <boxGeometry />
              <meshStandardMaterial roughness={0.95} />
            </instancedMesh>
          )}
        </group>
      ))}
    </>
  );
}
