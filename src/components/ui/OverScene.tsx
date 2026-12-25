"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

/**
 * What hangs at the bottom over a 3D scene: a briefing, a choice, how it ended. The scene stays in view
 * above it and behind the text it is always dark (`.scrim`). Taller than the screen (large text on a
 * small phone)? Then it scrolls.
 */
export function OverScene({ children, className = "gap-4" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className="absolute inset-0 overflow-y-auto overflow-x-hidden overscroll-contain text-parchment [scrollbar-width:none]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="flex min-h-full flex-col justify-end">
        <div className={`scrim flex flex-none flex-col px-[22px] pb-[calc(26px+env(safe-area-inset-bottom))] ${className}`}>{children}</div>
      </div>
    </motion.div>
  );
}
