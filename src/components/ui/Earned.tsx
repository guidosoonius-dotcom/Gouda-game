"use client";

import { useEffect } from "react";
import { motion } from "motion/react";
import { ASSISTED } from "@/game/assist";
import { STAR_RULES, type Stars } from "@/game/stars";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/sound";
import { Star } from "./StarRow";

const NTH = ["", "Tweede ster", "Derde ster"];

/**
 * What this attempt earned, one star at a time, and what the next star asks for: a reason to go again.
 * After a hard evening it also offers the help mode, in the games where that changes something.
 */
export function Earned({ id, got }: { id: number; got: Stars }) {
  const assist = useGameStore((s) => s.settings.assist);
  const set = useGameStore((s) => s.setSetting);
  const rules: readonly string[] = STAR_RULES[id];
  const next = rules[got] as string | undefined;
  useEffect(() => {
    const ticks = Array.from({ length: got }, (_, i) => window.setTimeout(() => sfx.star(i), 420 + i * 260));
    return () => ticks.forEach((t) => window.clearTimeout(t));
  }, [got]);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-3" role="img" aria-label={`${got} van 3 sterren. ${rules[got - 1]}${next ? `. ${NTH[got]}: ${next}` : ""}`}>
        <span className="flex flex-none gap-0.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="relative block h-[30px] w-[30px]">
              <Star on={false} color="#c9bfa8" size={30} />
              {i < got && (
                <motion.span className="absolute inset-0" initial={{ scale: 0, rotate: -50 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.42 + i * 0.26, type: "spring", stiffness: 420, damping: 14 }}>
                  <Star on color="#e2a93a" size={30} />
                </motion.span>
              )}
            </span>
          ))}
        </span>
        <span className="flex flex-col font-label text-[length:calc(13px*var(--ts,1))] leading-snug text-parchment">
          {rules[got - 1]}
          {next && (
            <span className="text-bone">
              {NTH[got]}: {next[0].toLowerCase() + next.slice(1)}
            </span>
          )}
        </span>
      </div>
      {got === 1 && ASSISTED.includes(id) && (
        <button
          type="button"
          disabled={assist}
          onClick={() => (sfx.paper(), set("assist", true))}
          className="flex min-h-11 items-center self-start text-left font-news text-[length:calc(14.5px*var(--ts,1))] leading-snug text-bone"
        >
          {assist ? (
            <span>De hulpmodus staat aan. Het verhaal blijft hetzelfde.</span>
          ) : (
            <span>
              Liever wat rustiger? <span className="text-ochre underline decoration-1 underline-offset-4">Zet de hulpmodus aan</span>
            </span>
          )}
        </button>
      )}
    </div>
  );
}
