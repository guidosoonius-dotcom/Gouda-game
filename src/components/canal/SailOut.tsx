"use client";

import { useEffect, useState } from "react";
import { TapOn } from "@/components/ui/TapOn";
import { outside, round, rounding } from "./outro";
import { COURSE, type Sim } from "./sim";

/** What is said while the last pictures play. */
function words(s: Sim) {
  if (rounding(s)) return !round(s) ? "‘Dan de sloot achterlangs.’" : s.x > 1 ? "Een uur later." : "‘Daar is de IJssel.’";
  return s.z < COURSE.lockZ - 3 ? "‘Daar is de IJssel.’" : "‘Nu stil. Hij kijkt over ons heen.’";
}

/** The boat sails out onto the river by itself: a line or two from Marie, and a tap to go on. */
export function SailOut({ sim, onDone }: { sim: React.RefObject<Sim>; onDone: () => void }) {
  const [line, setLine] = useState(() => words(sim.current));
  useEffect(() => {
    // the boat keeps the time, so the words wait along when the game is paused
    const id = setInterval(() => {
      setLine(words(sim.current));
      if (outside(sim.current)) onDone();
    }, 100);
    return () => clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <TapOn onTap={onDone}>{line}</TapOn>;
}
