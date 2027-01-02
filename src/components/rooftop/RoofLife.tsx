"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Instanced, place } from "@/components/canal/Kit";
import { Cards } from "@/components/canal/cards";
import { rng } from "@/components/canal/layout";
import { sfx } from "@/lib/sound";
import { CHIMNEY_Z, HOUSES, RIDGE_Z, roofAt } from "./layout";
import { ROOF, type RoofSim } from "./sim";

type SimRef = React.RefObject<RoofSim>;

// ---------- chimney smoke ----------

const PUFFS = 8; // per smoking chimney
/** Chimneys with a fire lit below (November 1942: coal is rationed, so not all of them). */
const SMOKING = ROOF.covers.filter((_, i) => i % 3 !== 2).map((x) => new THREE.Vector3(x + 0.3, roofAt(x, RIDGE_Z - CHIMNEY_Z) + 2.8, CHIMNEY_Z));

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

interface Pigeon { hx: number; hy: number; hz: number; yaw: number; seed: number; flown: number; dir: number }

/** Pigeons asleep on the ridges. When the courier runs up they clatter off into the dark. */
function Pigeons({ sim }: { sim: SimRef }) {
  const birds = useMemo<Pigeon[]>(() => {
    const r = rng(1311);
    const c = ROOF.covers;
    const out: Pigeon[] = [];
    // A few metres past most chimneys, on the ridge the courier is about to cross.
    for (let i = 1; i < c.length - 1; i++) {
      if (r() > 0.65) continue;
      const x = c[i] + 2.6 + r();
      const h = HOUSES.find((house) => x > house.x0 + 0.3 && x < house.x1 - 0.3);
      if (!h) continue;
      const count = 2 + Math.floor(r() * 3);
      for (let j = 0; j < count; j++) {
        out.push({ hx: x + j * 0.42 + r() * 0.15, hy: h.ridge + 0.06, hz: RIDGE_Z, yaw: r() * Math.PI * 2, seed: r() * 10, flown: -1, dir: r() < 0.5 ? -1 : 1 });
      }
    }
    return out;
  }, []);
  const placements = useMemo(() => birds.map((b) => place(b.hx, b.hy, b.hz, { yaw: b.yaw, s: 1.3 })), [birds]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const s = sim.current;
    let started = false;
    birds.forEach((b) => {
      const ahead = b.hx - s.x;
      if (b.flown < 0 && (s.status === "play" || "__roll" in window) && ahead < 4.5 && ahead > -1) {
        b.flown = t + Math.random() * 0.3;
        started = true;
      }
      // Back on the ridge once the courier is long gone (a respawn behind them, or a replay).
      if (b.flown > 0 && t - b.flown > 20 && Math.abs(b.hx - s.x) > 14) b.flown = -1;
    });
    if (started) sfx.flutter();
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
