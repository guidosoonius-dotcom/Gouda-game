"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { place } from "./Kit";
import { createBirds, stepBirds } from "./birds";
import { Things, type ThingName } from "./Things";
import type { Sim } from "./sim";
import { sfx } from "@/lib/sound";

const KINDS: { name: ThingName; s: number }[] = [
  { name: "eend", s: 1.3 },
  { name: "eendin", s: 1.3 },
  { name: "zwaan", s: 1.05 },
];

/**
 * Mallards and a few swans dozing on the canal (`birds.ts`); now and then one of them quacks. Purely for life: they do
 * not change the sim.
 */
export function CanalDucks({ sim }: { sim: React.RefObject<Sim> }) {
  const ducks = useMemo(createBirds, []);
  const kinds = useMemo(() => KINDS.map((k, i) => ({ ...k, birds: ducks.filter((d) => d.kind === i) })), [ducks]);
  const placements = useMemo(() => kinds.map((k) => k.birds.map((d) => place(d.x, 0, d.z, { yaw: d.yaw, s: k.s }))), [kinds]);
  const nextQuack = useRef(4);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    const s = sim.current;
    stepBirds(ducks, s, t, dt);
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
