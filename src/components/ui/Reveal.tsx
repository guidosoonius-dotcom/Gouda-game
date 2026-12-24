"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { useStill } from "@/lib/still";

/**
 * Something new under a puzzle (what happened, and the way on): it fades in and scrolls itself into
 * view, because on a small phone it would otherwise appear below the edge without anyone noticing.
 */
export function Reveal({ delay = 0, className = "", children }: { delay?: number; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useStill();
  useEffect(() => {
    const id = window.setTimeout(() => ref.current?.scrollIntoView({ block: "end", behavior: still ? "auto" : "smooth" }), delay * 1000 + 60);
    return () => window.clearTimeout(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className={`scroll-mb-6 ${className}`}>
      {children}
    </motion.div>
  );
}
