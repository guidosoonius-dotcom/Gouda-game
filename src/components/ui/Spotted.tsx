"use client";

import { motion } from "motion/react";

/** A guard has seen you: the stamp, what gave you away, and where you go on from. */
export function Spotted({ why, then }: { why: string; then: string }) {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(158,42,43,0) 42%, rgba(158,42,43,.62) 100%)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="alert"
    >
      <div className="flex flex-col items-center gap-3 px-8 text-center">
        <motion.span
          initial={{ scale: 1.7, rotate: -14 }}
          animate={{ scale: 1, rotate: -6 }}
          transition={{ duration: 0.22, ease: [0.3, 1.5, 0.5, 1] }}
          className="border-[3px] border-alarm bg-night/70 px-4 py-1 font-stamp text-[length:calc(34px*var(--ts,1))] tracking-[0.2em] text-alarm"
        >
          GEZIEN
        </motion.span>
        <span className="flex flex-col gap-0.5 bg-night/55 px-3 py-1.5 font-fell text-[length:calc(17px*var(--ts,1))] italic leading-snug text-parchment">
          <span>{why}</span>
          <span className="text-bone">{then}</span>
        </span>
      </div>
    </motion.div>
  );
}
