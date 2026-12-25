"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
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
  return (
    <motion.button
      type="button"
      onClick={onDone}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="absolute inset-0 flex w-full flex-col items-center justify-end bg-transparent px-8 pb-[calc(54px+env(safe-area-inset-bottom))]"
    >
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-night/80 to-transparent" />
      <span role="status" className="relative min-h-[3.2em] text-balance text-center font-fell text-[length:calc(19px*var(--ts,1))] italic leading-snug text-parchment" style={{ textShadow: "0 1px 3px #0a0d11, 0 0 12px #0a0d11" }}>
        {through ? "‘Daar is de IJssel.’" : "‘Nu stil. Hij kijkt over ons heen.’"}
      </span>
      <span className="label relative mt-2 text-[length:calc(11px*var(--ts,1))] text-bone">Tik om verder te gaan</span>
    </motion.button>
  );
}
