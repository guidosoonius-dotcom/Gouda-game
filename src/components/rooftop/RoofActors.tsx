"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useWalker } from "@/components/canal/Contact";
import { type Figure, useFigure } from "@/components/canal/Figure";
import { spotCaster } from "@/components/canal/Kit";
import { finale } from "./finale";
import type { Courier } from "./moves/courier";
import { Wearer } from "./moves/wear";
import type { RoofSim } from "./sim";

/** Kees is fourteen: this much smaller than you. */
const KEES = 0.9;

/** The bones of a figure, ready to wear the poses of `moves/`. */
function useWearer(fig: Figure, size = 1) {
  return useMemo(() => (fig.begin(), new Wearer(fig.bone, size)), [fig, size]);
}

/** The courier and Kees: the simulation moves them, this only puts the body where it says it is. */
export function RoofActors({ sim }: { sim: React.RefObject<RoofSim> }) {
  const figures = [useFigure("koerier"), useFigure("koerier", KEES)];
  const wearers = [useWearer(figures[0]), useWearer(figures[1], KEES)];
  const groups = useRef<(THREE.Group | null)[]>([null, null]);
  useWalker(figures[0].root);
  useWalker(figures[1].root);

  useFrame(() => {
    const s = sim.current;
    const e = s.end && (s.end.kind !== "steeg" || s.end.cut) ? s.end : null;
    const all: (Courier | undefined)[] = [s.me, s.kees?.me];
    all.forEach((c, i) => {
      const group = groups.current[i];
      if (!group) return;
      group.visible = !!c;
      if (!c) return;
      if (e) return finale(group, figures[i], wearers[i], c, e, i as 0 | 1);
      const n = c.now();
      group.position.set(n.x, n.y, n.z);
      group.rotation.y = n.yaw;
      wearers[i].wear(n.pose);
    });
  });

  return (
    <>
      {figures.map((fig, i) => (
        <group key={i} ref={(g) => (spotCaster(g), void (groups.current[i] = g))} visible={i === 0}>
          <primitive object={fig.root} />
        </group>
      ))}
    </>
  );
}
