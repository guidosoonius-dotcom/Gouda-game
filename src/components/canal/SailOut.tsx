"use client";

import { useEffect, useState } from "react";
import { TapOn } from "@/components/ui/TapOn";
import { outside } from "./outro";
import { COURSE, type Sim } from "./sim";

/** The boat has reached the lock and sails out by itself: a line or two from Marie, and a tap to go on. */
export function SailOut({ sim, onDone }: { sim: React.RefObject<Sim>; onDone: () => void }) {
  const [through, setThrough] = useState(false);
  useEffect(() => {
    // the boat keeps the time, so the words wait along when the game is paused
    const id = setInterval(() => {
      setThrough(sim.current.z < COURSE.lockZ - 3);
      if (outside(sim.current)) onDone();
    }, 100);
    return () => clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <TapOn onTap={onDone}>{through ? "‘Daar is de IJssel.’" : "‘Nu stil. Hij kijkt over ons heen.’"}</TapOn>;
}
