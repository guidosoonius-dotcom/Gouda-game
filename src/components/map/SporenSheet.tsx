"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { COUNTED, SPOREN, type SpoorTheme } from "@/data/sporen";
import { Mark } from "@/components/ui/icons";
import { MapButton } from "./MapButton";
import { useGameStore } from "@/store/useGameStore";
import { SpoorDetail } from "./SpoorDetail";
import { SporenList } from "./SporenList";

/** The list of traces, grouped by place; `initial` opens one straight away (from a newspaper). */
export function SporenSheet({ onClose, initial = null }: { onClose: () => void; initial?: string | null }) {
  const seen = useGameStore((s) => s.seen);
  const [open, setOpen] = useState<string | null>(initial);
  const spoor = SPOREN.find((s) => s.id === open);
  // back from a trace, its theme stays open; from a newspaper, the trace's own theme
  const [theme, setTheme] = useState<SpoorTheme | null>(() => SPOREN.find((s) => s.id === initial)?.theme ?? null);

  return (
    <motion.div className="absolute inset-0 z-20 flex flex-col justify-end bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label="Sporen"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className="flex max-h-[90%] flex-col bg-[#15191d] text-parchment shadow-[0_-20px_60px_rgba(0,0,0,.7)]"
      >
        <header className="flex items-end justify-between border-b border-rule px-5 pb-3 pt-5">
          <div className="flex flex-col gap-1">
            <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Wat je nog kunt zien</span>
            <h2 className="m-0 flex items-center gap-2.5 font-fell text-[length:calc(30px*var(--ts,1))] font-normal leading-none">
              <Mark kind="sporen" size={28} />
              Sporen
            </h2>
          </div>
          <button type="button" onClick={onClose} className="label h-11 px-1 text-[length:calc(11px*var(--ts,1))] text-ochre">
            Sluit
          </button>
        </header>
        <div className="flex flex-col gap-4 overflow-y-auto px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-4">
          {spoor ? (
            <SpoorDetail spoor={spoor} onBack={() => setOpen(null)} />
          ) : (
            <>
              <p className="m-0 font-news text-[length:calc(15.5px*var(--ts,1))] italic leading-snug text-bone">
                Plekken in het centrum waar de oorlog nog te zien is. Geen punten en geen tijd: kijk, en vink af wat je hebt gezien.
              </p>
              <SporenList seen={seen} openTheme={theme} onTheme={setTheme} onOpen={setOpen} />
            </>
          )}
        </div>
      </motion.section>
    </motion.div>
  );
}

/** The map button: the eye in its ring, with the number of traces seen. */
export function SporenButton({ onPress }: { onPress: () => void }) {
  const seen = useGameStore((s) => COUNTED.filter((c) => s.seen.includes(c.id)).length);
  return (
    <MapButton
      label={`Sporen, ${seen} van ${COUNTED.length} gezien`}
      word="SPOREN"
      color="#e2a93a"
      onPress={onPress}
      badge={
        <span className="absolute -right-1.5 -top-1.5 h-[calc(18px*var(--ts,1))] min-w-[18px] bg-ochre px-1 text-center font-label text-[length:calc(11px*var(--ts,1))] font-bold leading-[calc(18px*var(--ts,1))] text-slate">
          {seen}/{COUNTED.length}
        </span>
      }
    >
      <Mark kind="sporen" />
    </MapButton>
  );
}
