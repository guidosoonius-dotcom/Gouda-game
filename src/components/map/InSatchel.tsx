"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { lookSrc, type SatchelItem } from "@/data/satchel";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/sound";
import { music } from "@/lib/music";

/**
 * "In je tas gestopt": after an evening (and its scene at home), what went into the satchel, over
 * the map, once. The satchel button keeps its dot until the satchel is opened.
 */
export function InSatchel({ items, onOpen, onDone }: { items: SatchelItem[]; onOpen: () => void; onDone: () => void }) {
  const still = useGameStore((s) => s.settings.still) || !!useReducedMotion();
  const first = items[items.length - 1];
  const more = items.length - 1;
  useEffect(() => void music.sting("tas"), []);
  return (
    <motion.div className="absolute inset-0 z-30 flex items-center bg-black/55 px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onDone}>
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label="In je tas gestopt"
        onClick={(e) => e.stopPropagation()}
        initial={still ? false : { y: 40, rotate: -2, opacity: 0 }}
        animate={{ y: 0, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 22 }}
        className="flex w-full flex-col gap-3 bg-paper p-4 text-ink shadow-[0_18px_50px_rgba(0,0,0,.7)]"
      >
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lookSrc(first.look)} alt="" className="h-[84px] w-[92px] flex-none -rotate-6 object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,.35)]" />
          <div className="flex min-w-0 flex-col gap-1">
            <span className="label text-[length:calc(11px*var(--ts,1))] tracking-[0.16em] text-wax-dark">In je tas gestopt</span>
            <span className="font-fell text-[length:calc(21px*var(--ts,1))] leading-tight">{first.title}</span>
            {more > 0 && (
              <span className="font-news text-[length:calc(13.5px*var(--ts,1))] italic text-[#55534d]">
                en nog {more} {more === 1 ? "stuk" : "stukken"}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => (sfx.paper(), onOpen())} className="flex h-12 flex-1 items-center justify-center bg-ink font-label text-[length:calc(12px*var(--ts,1))] font-bold tracking-[0.16em] text-parchment">
            BEKIJK IN DE TAS
          </button>
          <button type="button" onClick={() => (sfx.paper(), onDone())} className="label h-12 px-4 text-[length:calc(11px*var(--ts,1))] text-wax-dark">
            Verder
          </button>
        </div>
      </motion.section>
    </motion.div>
  );
}
