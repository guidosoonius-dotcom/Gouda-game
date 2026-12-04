"use client";

import { motion } from "motion/react";
import { LETTERS, type LetterId } from "@/data/family";
import { heroText } from "@/game/hero";
import { useGameStore } from "@/store/useGameStore";

/** A run of `■` is a word the censor blacked out: drawn as a bar, read out as "zwart gemaakt". */
function Line({ text }: { text: string }) {
  const parts = text.split(/(■+)/);
  return (
    <p className="m-0">
      {parts.map((p, i) =>
        p.startsWith("■") ? (
          <span key={i} className="mx-0.5 inline-block h-[0.9em] translate-y-[0.12em] bg-[#141413]" style={{ width: `${Math.min(p.length * 0.45, 16)}em` }} role="img" aria-label="zwart gemaakt" />
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </p>
  );
}

/** One of the family's letters, on paper, as it lies in the satchel. Fiction, and labelled as such. */
export function LetterSheet({ id, onClose }: { id: LetterId; onClose: () => void }) {
  const flags = useGameStore((s) => s.flags);
  const l = LETTERS[id];
  return (
    <motion.div
      className="absolute inset-0 z-40 flex flex-col justify-end bg-black/65"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => (e.stopPropagation(), onClose())}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label={`Brief van ${l.from}`}
        onClick={(e) => e.stopPropagation()}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className="flex max-h-[88%] flex-col gap-3 overflow-y-auto bg-[#15191d] px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-4 text-parchment"
      >
        <div className="flex items-center justify-between">
          <span className="label text-[length:calc(11px*var(--ts,1))] text-ochre">
            Brief van {l.from} · {l.date}
          </span>
          <button type="button" autoFocus onClick={onClose} className="label h-11 px-1 text-[length:calc(11px*var(--ts,1))] text-ochre">
            Sluit
          </button>
        </div>
        <div className="relative -rotate-[0.6deg] bg-[#ece4cf] px-5 py-5 text-ink shadow-[0_14px_30px_rgba(0,0,0,.55)]">
          <span className="absolute right-3 top-3 rotate-6 border-[1.5px] border-wax px-1.5 font-stamp text-[length:calc(12px*var(--ts,1))] tracking-[0.16em] text-wax">FICTIE</span>
          <div className="flex flex-col gap-2.5 pr-10 font-type text-[length:calc(15px*var(--ts,1))] leading-[1.55]">
            {l.lines(flags).map((t) => (
              <Line key={t} text={heroText(t, flags)} />
            ))}
          </div>
        </div>
        <p className="m-0 font-news text-[length:calc(14px*var(--ts,1))] italic leading-snug text-bone">{heroText(l.note(flags), flags)}</p>
      </motion.section>
    </motion.div>
  );
}
