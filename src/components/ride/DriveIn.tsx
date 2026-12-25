"use client";

import { useEffect, useState } from "react";
import { TapOn } from "@/components/ui/TapOn";
import { atDoor, readNow } from "./arrive";
import type { RideSim } from "./sim";

/** The finish is behind you and the horse walks into the yard of the mill by itself: a line or two, and a tap to go on. */
export function DriveIn({ sim, onDone }: { sim: React.RefObject<RideSim>; onDone: () => void }) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    // the horse keeps the time, so the words wait along when the game is paused
    const id = setInterval(() => {
      setNear(sim.current.out.t > 3.4);
      if (atDoor(sim.current)) onDone();
    }, 100);
    return () => clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <TapOn onTap={() => (readNow(sim.current), onDone())}>{near ? "De molenaar staat al buiten." : "Het paard kent de weg."}</TapOn>;
}
