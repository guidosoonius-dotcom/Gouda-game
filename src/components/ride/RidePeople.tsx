"use client";

import type * as THREE from "three";
import { Askers } from "./Askers";
import { RidePassers } from "./RidePassers";
import type { RideSim } from "./sim";
import { Kept, Soldier } from "./Soldier";

/** Everybody along the road. */
export function RidePeople({ sim, barrier }: { sim: React.RefObject<RideSim>; barrier: React.RefObject<THREE.Group | null> }) {
  return (
    <>
      <Askers sim={sim} />
      <Soldier sim={sim} barrier={barrier} />
      <Kept sim={sim} />
      <RidePassers sim={sim} />
    </>
  );
}
