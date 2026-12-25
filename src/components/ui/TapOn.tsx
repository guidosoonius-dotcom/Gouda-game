"use client";

import { motion } from "motion/react";

/** Over a 3D scene that plays its last seconds by itself: a line at the bottom, and a tap anywhere to go on. */
export function TapOn({ onTap, children }: { onTap: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      type="button"
      onClick={onTap}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="absolute inset-0 flex w-full flex-col items-center justify-end bg-transparent px-8 pb-[calc(54px+env(safe-area-inset-bottom))]"
    >
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-night/80 to-transparent" />
      <span role="status" className="relative min-h-[3.2em] text-balance text-center font-fell text-[length:calc(19px*var(--ts,1))] italic leading-snug text-parchment" style={{ textShadow: "0 1px 3px #0a0d11, 0 0 12px #0a0d11" }}>
        {children}
      </span>
      <span className="label relative mt-2 text-[length:calc(11px*var(--ts,1))] text-bone">Tik om verder te gaan</span>
    </motion.button>
  );
}
