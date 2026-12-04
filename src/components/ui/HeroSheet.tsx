"use client";

import { motion } from "motion/react";
import type { Hero } from "@/game/hero";
import { sfx } from "@/lib/sound";

/** Before the first evening: are you a boy or a girl? A few headlines and the letters follow. */
export function HeroSheet({ onPick, onClose }: { onPick: (h: Hero) => void; onClose: () => void }) {
  const pick = (h: Hero) => () => (sfx.paper(), onPick(h));
  return (
    <motion.div
      className="absolute inset-0 z-30 flex flex-col justify-end bg-black/60"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => (e.stopPropagation(), onClose())}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label="Wie ben jij?"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className="flex flex-col gap-4 bg-[#15191d] px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-5 text-parchment shadow-[0_-20px_60px_rgba(0,0,0,.7)]"
      >
        <div className="flex flex-col gap-1">
          <span className="label text-[length:calc(11px*var(--ts,1))] text-ochre">Gouda, mei 1940</span>
          <h2 className="m-0 font-fell text-[length:calc(28px*var(--ts,1))] font-normal leading-tight">Wie ben jij?</h2>
          <p className="m-0 font-news text-[length:calc(15px*var(--ts,1))] leading-snug text-bone">
            Je bent twaalf. Je woont met je vader, je moeder, je broer Bert en je zusje Rie aan de Gouwe. Je hebt geen naam nodig: in dit verhaal ben jij gewoon jij.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ["jongen", "Een jongen"],
              ["meisje", "Een meisje"],
            ] as const
          ).map(([h, label]) => (
            <button key={h} type="button" onClick={pick(h)} className="flex h-16 items-center justify-center border border-ochre font-label text-[length:calc(15px*var(--ts,1))] font-bold tracking-[0.14em]">
              {label.toUpperCase()}
            </button>
          ))}
        </div>
        <p className="m-0 font-label text-[length:calc(12px*var(--ts,1))] text-ash">Je kunt dit later veranderen bij de instellingen.</p>
      </motion.section>
    </motion.div>
  );
}
