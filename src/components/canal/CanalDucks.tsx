"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { place } from "./Kit";
import { createBirds, stepBirds } from "./birds";
import { Things, type ThingName } from "./Things";
import { dropRing } from "./Water";
import type { Sim } from "./sim";
import { sfx } from "@/lib/sound";

const KINDS: { name: ThingName; s: number }[] = [
  { name: "eend", s: 1.3 },
  { name: "eendin", s: 1.3 },
  { name: "zwaan", s: 1.05 },
];

/** Faster than this (m/s) a bird is in a hurry. */
const HURRY = 1.9;

/**
 * Mallards and a few swans dozing on the canal (`birds.ts`); now and then one of them quacks, and one that has to hurry
 * out of the way always does. Purely for life: they do not change the sim.
 */
export function CanalDucks({ sim }: { sim: React.RefObject<Sim> }) {
  const ducks = useMemo(createBirds, []);
  const kinds = useMemo(() => KINDS.map((k, i) => ({ ...k, birds: ducks.filter((d) => d.kind === i) })), [ducks]);
  const placements = useMemo(() => kinds.map((k) => k.birds.map((d) => place(d.x, 0, d.z, { yaw: d.yaw, s: k.s }))), [kinds]);
  const nextQuack = useRef(4);
  const nextRing = useRef(0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    const s = sim.current;
    stepBirds(ducks, s, t, dt);
    // running over the water leaves rings
    const fast = t > nextRing.current ? ducks.find((d) => d.lane !== null && Math.hypot(d.vx, d.vz) > HURRY) : undefined;
    if (fast) {
      nextRing.current = t + 0.24;
      dropRing(fast.x, fast.z, 0.14);
      if (fast.kind < 2) nextQuack.current = Math.min(nextQuack.current, t + 0.1);
    }
    if (t > nextQuack.current) {
      nextQuack.current = t + 7 + Math.random() * 9;
      const near = ducks.some((d) => d.kind < 2 && Math.abs(d.z - s.z) < 25);
      if (near && s.status === "play") sfx.quack();
    }
  });

  return (
    <>
      {kinds.map((k, ki) => (
        <Things
          key={k.name}
          name={k.name}
          spot
          placements={placements[ki]}
          live={(t, out) =>
            k.birds.forEach((d, i) => place(d.x, 0.01 + Math.sin(t * 1.6 + d.seed) * 0.012, d.z, { yaw: d.yaw, roll: Math.sin(t * 1.2 + d.seed) * (ki === 2 ? 0.02 : 0.05), s: k.s }, out[i]))
          }
        />
      ))}
    </>
  );
}
