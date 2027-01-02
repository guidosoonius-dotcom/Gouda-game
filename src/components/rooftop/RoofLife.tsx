"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Instanced, place } from "@/components/canal/Kit";
import { Cards } from "@/components/canal/cards";
import { rng } from "@/components/canal/layout";
import { BIRDS, CHIMNEYS } from "./course";
import { CHIMNEY_Z, RIDGE_Z, height, roofAt } from "./layout";
import type { RoofSim } from "./sim";

type SimRef = React.RefObject<RoofSim>;

// ---------- chimney smoke ----------

const PUFFS = 8; // per smoking chimney
/** Chimneys with a fire lit below (November 1942: coal is rationed, so not all of them). */
const SMOKING = CHIMNEYS.filter((_, i) => i % 3 !== 2).map((x) => new THREE.Vector3(x + 0.3, roofAt(x, RIDGE_Z - CHIMNEY_Z) + 2.8, CHIMNEY_Z));

/** Coal smoke from a few chimneys, leaning with the wind, pale where the moon catches it. One draw call. */
function Smoke() {
  const cards = useMemo(() => {
    const c = new Cards(SMOKING.length * PUFFS, "smoke");
    for (let i = 0; i < c.count; i++) c.color(i, 0.2, 0.235, 0.29);
    return c;
  }, []);
  useEffect(() => () => cards.dispose(), [cards]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    SMOKING.forEach((c, ci) => {
      for (let k = 0; k < PUFFS; k++) {
        const i = ci * PUFFS + k;
        const run = t * 0.1 + k / PUFFS + ci * 0.37;
        const age = run % 1;
        // rises, then bends away downwind (-x, toward the back of the town)
        const w = 0.55 + age * 3.6;
        cards.set(i, c.x - age * age * 6.5 + Math.sin(t * 0.7 + i) * 0.2 * age, c.y + age * 4.4, c.z - age * 2.4, w, w, Math.min(1, age * 7) * Math.pow(1 - age, 1.4) * 0.36, (i * 0.37 + Math.floor(run) * 0.21) % 7, age);
      }
    });
    cards.commit(t);
  });
  return <primitive object={cards.mesh} />;
}

// ---------- pigeons ----------

interface Pigeon { flock: number; hx: number; hy: number; hz: number; yaw: number; seed: number; flown: number; dir: number }

/** Pigeons asleep on the roofs (`BIRDS`). Whoever comes too near sends them off into the dark, and everybody hears it. */
function Pigeons({ sim }: { sim: SimRef }) {
  const birds = useMemo<Pigeon[]>(() => {
    const r = rng(1311);
    return BIRDS.flatMap((b, flock) =>
      Array.from({ length: b.n }, (_, j) => {
        const [hx, hz] = b.dz ? [b.x + (j % 2) * 0.4 - 0.2, RIDGE_Z + b.dz + Math.floor(j / 2) * 0.36 - 0.2] : [b.x + (j - (b.n - 1) / 2) * 0.34 + r() * 0.08, RIDGE_Z];
        return { flock, hx, hy: height(hx, hz), hz, yaw: r() * Math.PI * 2, seed: r() * 10, flown: -1, dir: j % 2 ? -1 : 1 };
      }),
    );
  }, []);
  const placements = useMemo(() => birds.map((b) => place(b.hx, b.hy, b.hz, { yaw: b.yaw, s: 1.3 })), [birds]);

  useFrame(({ clock }) => {
    const { birds: up } = sim.current;
    for (const b of birds) {
      if (!up[b.flock]) b.flown = -1;
      else if (b.flown < 0) b.flown = clock.elapsedTime + (b.seed % 1) * 0.22;
    }
  });

  return (
    <Instanced
      name="duif"
      placements={placements}
      live={(t, out) =>
        birds.forEach((b, i) => {
          const f = b.flown > 0 ? Math.max(0, t - b.flown) : 0;
          if (f > 0) {
            // Up and away over the street, wings beating (a fast roll and squash).
            const flap = Math.sin(t * 38 + b.seed);
            place(b.hx + f * 3.2 + f * f * 0.8, b.hy + f * 2.6 + f * f * 0.5, b.hz + b.dir * f * 3.5, { yaw: Math.PI / 2 - b.dir * 0.6, roll: flap * 0.35, s: f > 8 ? 0 : 1.3, sy: 0.85 + flap * 0.15 }, out[i]);
          } else {
            // Asleep: a slight bob of breathing, now and then a turn of the head.
            const turn = Math.sin(t * 0.3 + b.seed) > 0.92 ? 0.5 : 0;
            place(b.hx, b.hy, b.hz, { yaw: b.yaw + turn, s: 1.3, sy: 1 + Math.sin(t * 2 + b.seed) * 0.03 }, out[i]);
          }
        })
      }
    />
  );
}

/** What moves on the roofs besides the couriers: smoke and pigeons. */
export function RoofLife({ sim }: { sim: SimRef }) {
  return (
    <>
      <Smoke />
      <Pigeons sim={sim} />
    </>
  );
}
