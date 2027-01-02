"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useWalker } from "@/components/canal/Contact";
import { type Figure, useFigure } from "@/components/canal/Figure";
import { spotCaster } from "@/components/canal/Kit";
import { finale } from "./finale";
import { HOUSES, height, houseAt } from "./layout";
import type { Courier } from "./moves/courier";
import { Wearer } from "./moves/wear";
import type { RoofSim } from "./sim";

/** Kees is fourteen: this much smaller than you. */
const KEES = 0.9;

/** The bones of a figure, ready to wear the poses of `moves/`. */
function useWearer(fig: Figure, size = 1) {
  return useMemo(() => (fig.begin(), new Wearer(fig.bone, size)), [fig, size]);
}

/** Flat ground right under somebody's feet: a flat roof or the alley. (The dark spot under them lies level; on tiles the shadow of the moon does that work.) */
const level = ({ x, y, z }: THREE.Vector3) => y < 0.05 || (HOUSES[houseAt(x)].slope === 0 && Math.abs(y - height(x, z)) < 0.05);

/** The courier and Kees: the simulation moves them, this only puts the body where it says it is. */
export function RoofActors({ sim }: { sim: React.RefObject<RoofSim> }) {
  const figures = [useFigure("koerier"), useFigure("koerier", KEES)];
  const wearers = [useWearer(figures[0]), useWearer(figures[1], KEES)];
  const groups = useRef<(THREE.Group | null)[]>([null, null]);
  const spots = useMemo(() => [new THREE.Object3D(), new THREE.Object3D()], []);
  useWalker(spots[0]);
  useWalker(spots[1]);

  useFrame(() => {
    const s = sim.current;
    const e = s.end && (s.end.kind !== "steeg" || s.end.cut) ? s.end : null;
    const all: (Courier | undefined)[] = [s.me, s.kees?.me];
    all.forEach((c, i) => {
      const group = groups.current[i];
      if (!group) return;
      group.visible = !!c;
      spots[i].visible = false;
      if (!c) return;
      if (e) finale(group, figures[i], wearers[i], c, e, i as 0 | 1);
      else {
        const n = c.now();
        group.position.set(n.x, n.y, n.z);
        group.rotation.y = n.yaw;
        wearers[i].wear(n.pose);
      }
      spots[i].visible = group.visible && level(group.position);
      spots[i].position.copy(group.position);
      spots[i].rotation.y = group.rotation.y;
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
