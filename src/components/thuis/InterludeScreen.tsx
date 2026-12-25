"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Interlude } from "@/data/family";
import { heroText } from "@/game/hero";
import { sfx } from "@/lib/sound";
import { useMusicCue } from "@/lib/useMusic";
import { LEVEL } from "@/data/music";
import { useGameStore } from "@/store/useGameStore";
import { Arrow } from "@/components/ui/icons";
import { Grain } from "@/components/ui/Grain";
import { FactText } from "@/components/ui/Fact";
import { Slip } from "@/components/dossier/Slip";
import { LetterSheet } from "./LetterSheet";

/**
 * Between two evenings, at home (or in 2026, at the start and the end): a painted scene, a typed slip,
 * the one real fact underneath, and sometimes a choice or a letter. Shown once, over the map.
 */
export function InterludeScreen({ scene, onDone }: { scene: Interlude; onDone: () => void }) {
  const flags = useGameStore((s) => s.flags);
  const finishTask = useGameStore((s) => s.finishTask);
  const [typed, setTyped] = useState(false);
  const [reading, setReading] = useState(false);
  const [read, setRead] = useState(!scene.letter);
  const frame = scene.after === 0 || scene.after === 6;
  // the frame story in 2026 has its own, contemporary variant of the theme
  useMusicCue(frame ? "proloog" : null, LEVEL.scene);

  const choose = (value: "onderduik" | "duitsland") => {
    sfx.stamp();
    finishTask("ch2.bert", value);
    onDone();
  };

  return (
    <motion.div className="absolute inset-0 z-20 overflow-hidden bg-dusk text-parchment" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {/* hangs at the bottom; large text on a small phone makes it taller than the screen, and then it scrolls */}
      <div className="absolute inset-0 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none]">
      <div className="relative flex min-h-full flex-col px-[22px] pb-[calc(24px+env(safe-area-inset-bottom))] pt-[max(46px,env(safe-area-inset-top))]">
      <div className="absolute inset-x-0 top-0 h-[56dvh] overflow-hidden">
        <div className="anim-kenburns absolute inset-0 bg-cover" style={{ backgroundImage: `url(${scene.image})`, backgroundPosition: "50% 40%" }} />
        <Grain id="thuis-grain" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(14,17,20,.94) 0%, rgba(14,17,20,.72) 14%, rgba(14,17,20,0) 34%, rgba(14,17,20,0) 50%, #0e1114 100%)" }} />
      </div>

      <header className="relative mb-auto flex flex-none items-center justify-between gap-3">
        <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">{frame ? scene.label : scene.label.replace("Thuis", "Thuis aan de Gouwe")}</span>
        <span className="rotate-3 border-[1.5px] border-wax bg-parchment px-1.5 pt-px font-stamp text-[length:calc(11px*var(--ts,1))] tracking-[0.16em] text-wax">FICTIE</span>
      </header>

      <div className="relative mt-6 flex flex-none flex-col gap-4">
        <Slip lines={scene.lines(flags).map((l) => heroText(l, flags))} quote={scene.quote && heroText(scene.quote, flags)} onDone={() => setTyped(true)} />

        <motion.div className="flex flex-col gap-3" initial={false} animate={{ opacity: typed ? 1 : 0.2 }} style={{ pointerEvents: typed ? "auto" : "none" }}>
          {scene.fact && (
            <p className="m-0 border-l-2 border-ochre pl-3 font-news text-[length:calc(13.5px*var(--ts,1))] leading-snug text-bone">
              <span className="label mr-1.5 text-[length:calc(11px*var(--ts,1))] text-ochre">Echt</span>
              <FactText id={scene.fact} dark />
            </p>
          )}

          {scene.choice ? (
            <div className="flex flex-col gap-2.5">
              <p className="m-0 font-fell text-[length:calc(21px*var(--ts,1))] leading-snug">{scene.choice.question}</p>
              {scene.choice.options.map((o) => (
                <button key={o.value} type="button" onClick={() => choose(o.value)} className="flex min-h-14 flex-col items-start justify-center gap-0.5 bg-parchment px-4 py-2 text-left text-ink">
                  <span className="label text-[length:calc(13px*var(--ts,1))] text-wax">{o.title}</span>
                  <span className="font-news text-[length:calc(14px*var(--ts,1))] leading-snug">{o.sub}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {scene.letter && (
                <button
                  type="button"
                  onClick={() => (sfx.paper(), setReading(true), setRead(true))}
                  className="flex h-12 items-center justify-between border border-parchment/45 px-4 font-label text-[length:calc(13px*var(--ts,1))] font-bold tracking-[0.14em]"
                >
                  LEES DE BRIEF
                  <Arrow color="#ede6d6" />
                </button>
              )}
              <button
                type="button"
                onClick={() => (sfx.paper(), onDone())}
                className={`flex h-[54px] items-center justify-between px-[18px] font-label text-[length:calc(14px*var(--ts,1))] font-bold tracking-[0.17em] ${read ? "bg-ochre text-slate" : "border border-ochre text-parchment"}`}
              >
                {scene.after === 0 ? "OPEN DE KAART" : scene.after === 6 ? "SLUIT DE TAS" : "VERDER"}
                <Arrow color={read ? "#14181d" : "#e2a93a"} />
              </button>
            </div>
          )}
        </motion.div>
      </div>
      </div>
      </div>
      <AnimatePresence>{reading && scene.letter && <LetterSheet id={scene.letter} onClose={() => setReading(false)} />}</AnimatePresence>
    </motion.div>
  );
}
