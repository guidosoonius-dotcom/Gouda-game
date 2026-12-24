"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Cards } from "@/components/canal/cards";
import { glow } from "@/components/canal/Kit";
import { STREET, type BikeSim } from "./sim";

const HW = STREET.halfWidth;

/** Fires in the ground floors along the street: flames, smoke, a light, and glow in the windows. */
export const FIRES = [
  { x: -(HW + 2.4), y: 0.9, z: STREET.ruin.z, s: 1.9 },
  { x: -(HW - 0.2), y: 1.6, z: -41, s: 1 },
  { x: HW - 0.2, y: 1.7, z: -78, s: 1.1 },
  { x: -(HW - 0.2), y: 1.6, z: -106, s: 0.9 },
];

/**
 * Real lights for the fires: fewer than there are fires, handed to the fires nearest the player and
 * faded out with distance before they move on. Every point light costs every lit pixel of the street,
 * and the number of lights must stay the same (a change recompiles every shader).
 */
export const FIRE_LIGHTS = 3;
// At most three fires lie within twice this distance of each other, so no lit fire ever loses its light.
export const FIRE_REACH = 44;
const BY_DISTANCE = FIRES.map((_, i) => i);

/** Tongues of flame per fire: a few broad ones at the back, narrower ones licking out in front. */
const FLAMES = 7;
const SMOKE = 9;

/** Flames, smoke columns, the glow in the air around them and the light they throw: three draw calls. */
export function Fires({ sim }: { sim: React.RefObject<BikeSim> }) {
  const lights = useRef<(THREE.PointLight | null)[]>([]);
  const { flames, smoke, halos } = useMemo(
    () => ({
      flames: new Cards(FIRES.length * FLAMES, "flame", { upright: true, haze: 0.006 }),
      smoke: new Cards(FIRES.length * SMOKE, "smoke"),
      halos: new Cards(FIRES.length, "halo", { haze: 0.006 }),
    }),
    [],
  );
  useEffect(() => () => (flames.dispose(), smoke.dispose(), halos.dispose()), [flames, smoke, halos]);

  useEffect(() => {
    FIRES.forEach((f, i) => glow.uFire.value[i].set(f.x, f.z, 2.4 * f.s));
    glow.uWindowGlow.value = 1;
    return () => {
      glow.uWindowGlow.value = 0;
      glow.uFire.value.forEach((v) => v.set(0, 9999, 0));
    };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    FIRES.forEach((f, i) => {
      const inward = Math.sign(-f.x);
      for (let k = 0; k < FLAMES; k++) {
        const n = i * FLAMES + k;
        const back = k < 3;
        const w = (back ? 3.1 : 1.9) * f.s;
        // each tongue swells and shrinks at its own slow pace; the licking itself is in the shader
        const swell = 0.86 + 0.14 * Math.sin(t * (1.1 + k * 0.23) + n * 1.9);
        const h = (back ? 4.4 + (k % 2) * 1.5 : 2.4 + (k % 3) * 0.7) * f.s * swell;
        flames.set(n, f.x + inward * (back ? 0.15 : 0.55), f.y + h * 0.42, f.z + (((k * 3) % 7) - 3) * 0.72 * f.s, w, h, 0.62, n * 0.618);
      }
      for (let k = 0; k < SMOKE; k++) {
        const rise = (t * 0.075 + k / SMOKE + i * 0.17) % 1;
        const fade = Math.min(1, rise * 5) * Math.pow(1 - rise, 1.1);
        const n = i * SMOKE + k;
        const size = (3.2 + rise * 13) * (0.75 + f.s * 0.3);
        smoke.set(n, f.x + Math.sin(t * 0.21 + k * 2.1) * 0.9 + rise * rise * 9, f.y + 3.2 * f.s + rise * 17 * (0.7 + f.s * 0.3), f.z - rise * 5, size, size, 0.92 * fade, n * 0.37, rise);
        // glowing orange just over the flames, coal black higher up
        const lit = Math.pow(1 - rise, 5);
        smoke.color(n, 0.035 + 0.62 * lit, 0.028 + 0.2 * lit, 0.03 + 0.05 * lit);
      }
      const flick = 0.85 + 0.15 * Math.sin(t * 9 + i * 2) * Math.sin(t * 5.3 + i);
      halos.set(i, f.x + inward * 0.9, f.y + 1.6 * f.s, f.z, 19 * f.s, 17 * f.s, 0.62 * flick);
      halos.color(i, 1, 0.36, 0.09);
    });
    flames.commit(t);
    smoke.commit(t);
    halos.commit(t);

    // the fire lights go to the fires nearest to where the player looks
    const focus = sim.current.z - 12;
    BY_DISTANCE.sort((a, b) => Math.abs(FIRES[a].z - focus) - Math.abs(FIRES[b].z - focus));
    for (let k = 0; k < FIRE_LIGHTS; k++) {
      const light = lights.current[k];
      const i = BY_DISTANCE[k];
      const f = FIRES[i];
      if (!light || f === undefined) continue;
      const near = THREE.MathUtils.smoothstep(FIRE_REACH - Math.abs(f.z - focus), 0, FIRE_REACH * 0.5);
      light.position.set(f.x * 0.86, f.y + 1.1, f.z);
      light.intensity = near * 105 * f.s * (0.78 + 0.22 * Math.sin(t * 9 + i * 2) * Math.sin(t * 5.3 + i));
    }
  });

  return (
    <>
      {Array.from({ length: FIRE_LIGHTS }, (_, k) => (
        <pointLight key={k} ref={(m) => void (lights.current[k] = m)} color="#ff8a3a" intensity={0} distance={21} decay={1.5} />
      ))}
      <primitive object={smoke.mesh} />
      <primitive object={flames.mesh} />
      <primitive object={halos.mesh} />
    </>
  );
}
