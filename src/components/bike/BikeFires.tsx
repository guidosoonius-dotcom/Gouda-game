"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Cards } from "@/components/canal/cards";
import { glow } from "@/components/canal/Kit";
import { FIRES } from "./street";
import type { BikeSim } from "./sim";

export { FIRES };

/**
 * Real lights for the fires: fewer than there are fires, handed to the fires nearest the player and
 * faded out with distance before they move on. Every point light costs every lit pixel of the street,
 * and the number of lights must stay the same (a change recompiles every shader).
 */
export const FIRE_LIGHTS = 3;
// At most three fires lie within twice this distance of each other, so no lit fire ever loses its light.
export const FIRE_REACH = 44;
const BY_DISTANCE = FIRES.map((_, i) => i);

const FLAMES = FIRES[0].tongues.length;
const SMOKE = 10;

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
        const q = f.tongues[k];
        // each tongue swells and shrinks at its own slow pace; the licking itself is in the film
        const h = q.h * (0.88 + 0.12 * Math.sin(t * (1.1 + k * 0.23) + n * 1.9));
        flames.set(n, q.x + inward * 0.04 * k, q.y + h * 0.46, q.z, q.w, h, 1, n * 0.618);
      }
      for (let k = 0; k < SMOKE; k++) {
        const rise = (t * 0.06 + k / SMOKE + i * 0.17) % 1;
        const fade = Math.min(1, rise * 6) * Math.pow(1 - rise, 0.8);
        const n = i * SMOKE + k;
        const size = (4.2 + rise * 15) * (0.75 + f.s * 0.25);
        smoke.set(n, f.x - inward * 1.6 + Math.sin(t * 0.21 + k * 2.1) * 0.9 + rise * rise * 9, f.top + 1.2 + rise * 21, f.z - rise * 6, size, size, 0.95 * fade, n * 0.37, rise);
        // glowing orange just over the flames, coal black higher up
        const lit = Math.pow(1 - rise, 4);
        smoke.color(n, 0.045 + 0.95 * lit, 0.036 + 0.27 * lit, 0.036 + 0.05 * lit);
      }
      const flick = 0.85 + 0.15 * Math.sin(t * 9 + i * 2) * Math.sin(t * 5.3 + i);
      halos.set(i, f.x + inward * 0.9, f.top * 0.55, f.z, 24, 24, 0.4 * flick);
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
      light.position.set(f.x * 0.8, 4.2, f.z);
      light.intensity = near * 150 * (0.7 + f.s * 0.3) * (0.78 + 0.22 * Math.sin(t * 9 + i * 2) * Math.sin(t * 5.3 + i));
    }
  });

  return (
    <>
      {Array.from({ length: FIRE_LIGHTS }, (_, k) => (
        <pointLight key={k} ref={(m) => void (lights.current[k] = m)} color="#ff8a3a" intensity={0} distance={30} decay={1.45} />
      ))}
      <primitive object={smoke.mesh} />
      <primitive object={flames.mesh} />
      <primitive object={halos.mesh} />
    </>
  );
}
