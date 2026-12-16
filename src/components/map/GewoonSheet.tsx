"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { GEWOON, readKey, type Gewoon } from "@/data/gewoon";
import { pictureOf } from "@/data/archive";
import { useGameStore } from "@/store/useGameStore";
import { StoryPicture } from "./StoryPicture";
import { FactBlock, FactLegend } from "@/components/ui/Fact";
import { DisputeButton } from "@/components/ui/DisputeCard";
import { Arrow, Mark } from "@/components/ui/icons";
import { MapButton } from "./MapButton";
import { sfx } from "@/lib/sound";

/**
 * Gewoon leven: small stories of ordinary Gouwenaars. Nothing to win: read them at home, or where
 * they happened, and mark them read if you like (it counts toward "uitgespeeld", like the traces).
 * `initial` opens one straight away (from the walk).
 */
export function GewoonSheet({ onClose, initial = null }: { onClose: () => void; initial?: string | null }) {
  const [open, setOpen] = useState<string | null>(initial);
  const seen = useGameStore((s) => s.seen);
  const story = GEWOON.find((g) => g.id === open);

  return (
    <motion.div className="absolute inset-0 z-20 flex flex-col justify-end bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label="Gewoon leven"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className="flex max-h-[90%] flex-col bg-[#15191d] text-parchment shadow-[0_-20px_60px_rgba(0,0,0,.7)]"
      >
        <header className="flex items-end justify-between border-b border-rule px-5 pb-3 pt-5">
          <div className="flex flex-col gap-1">
            <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Niet iedereen was held, slachtoffer of fout</span>
            <h2 className="m-0 flex items-center gap-2.5 font-fell text-[length:calc(30px*var(--ts,1))] font-normal leading-none">
              <Mark kind="gewoon" size={28} />
              Gewoon leven
            </h2>
          </div>
          <button type="button" onClick={onClose} className="label h-11 px-1 text-[length:calc(11px*var(--ts,1))] text-ochre">
            Sluit
          </button>
        </header>
        <div className="flex flex-col gap-4 overflow-y-auto px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-4">
          {story ? (
            <GewoonDetail story={story} onBack={() => setOpen(null)} />
          ) : (
            <>
              <p className="m-0 font-news text-[length:calc(15.5px*var(--ts,1))] italic leading-snug text-bone">
                De meeste Gouwenaars gingen naar school, naar hun werk, naar de film en het ijs op. Kleine verhalen uit die jaren, met hun bronnen.
              </p>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {GEWOON.map((g) => (
                  <li key={g.id}>
                    <button type="button" onClick={() => (sfx.paper(), setOpen(g.id))} className="flex min-h-[64px] w-full items-center gap-3 bg-parchment px-3.5 py-2.5 text-left text-ink">
                      <span className="flex flex-1 flex-col gap-1">
                        <span className="flex flex-wrap items-center gap-2 font-label text-[length:calc(11px*var(--ts,1))] font-bold tracking-[0.16em] text-wax">
                          <span>
                            {g.when.toUpperCase()}
                            {seen.includes(readKey(g.id)) ? " · GELEZEN" : ""}
                          </span>
                          {g.grey && <span className="border border-wax-dark px-1 tracking-[0.1em] text-wax-dark">MET EEN VRAAG</span>}
                        </span>
                        <span className="font-news text-[length:calc(16px*var(--ts,1))] font-semibold leading-tight">{g.title}</span>
                        <span className="font-news text-[length:calc(13.5px*var(--ts,1))] italic leading-snug text-[#55534d]">{g.where}</span>
                      </span>
                      <Arrow color="#9e2a2b" />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="m-0 font-news text-[length:calc(14px*var(--ts,1))] italic leading-snug text-ash">
                Ook gewoon leven: de zijsporen ‘Zondag op het veld’ en ‘Zeilweek 1942’ op de kaart.
              </p>
            </>
          )}
        </div>
      </motion.section>
    </motion.div>
  );
}

function GewoonDetail({ story, onBack }: { story: Gewoon; onBack: () => void }) {
  const { seen, markSeen } = useGameStore();
  const read = seen.includes(readKey(story.id));
  return (
    <div className="flex flex-col gap-4">
      <button type="button" onClick={onBack} className="label -mb-1 h-11 self-start text-[length:calc(11px*var(--ts,1))] text-ochre">
        ← Alle verhalen
      </button>
      <StoryPicture picture={pictureOf(story)} />
      <div className="flex flex-col gap-1">
        <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">
          {story.when} · {story.where}
        </span>
        <h3 className="m-0 font-fell text-[length:calc(26px*var(--ts,1))] font-normal leading-tight">{story.title}</h3>
      </div>
      <p className="m-0 font-news text-[length:calc(15.5px*var(--ts,1))] italic leading-snug text-bone">{story.intro}</p>
      <p className="m-0 font-news text-[length:calc(15.5px*var(--ts,1))] leading-relaxed">
        <FactBlock ids={story.facts} dark />
      </p>
      <span className="label text-[length:calc(11px*var(--ts,1))] tracking-[0.1em] text-ash">{story.sources}</span>
      <FactLegend ids={story.facts} dark />
      {story.question && (
        <div className="flex flex-col gap-1.5 border-l-[3px] border-bone bg-slate/60 px-3.5 py-3">
          <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Een vraag, geen oordeel</span>
          <p className="m-0 font-news text-[length:calc(16px*var(--ts,1))] leading-snug">{story.question}</p>
        </div>
      )}
      {story.look && (
        <div className="flex flex-col gap-1.5 border-l-[3px] border-ochre bg-slate/60 px-3.5 py-3">
          <span className="label text-[length:calc(11px*var(--ts,1))] text-ochre">Kijk, als je er bent</span>
          <p className="m-0 font-news text-[length:calc(16px*var(--ts,1))] leading-snug">{story.look}</p>
        </div>
      )}
      {story.dispute && <DisputeButton id={story.dispute} />}
      <button
        type="button"
        aria-pressed={read}
        onClick={() => (sfx.paper(), markSeen(readKey(story.id)))}
        className={`flex h-[54px] items-center justify-between px-[18px] font-label text-[length:calc(14px*var(--ts,1))] font-bold tracking-[0.17em] ${read ? "border border-bone text-bone" : "bg-bone text-slate"}`}
      >
        {read ? "GELEZEN" : "IK HEB HET GELEZEN"}
        <Arrow color={read ? "#c9bfa8" : "#14181d"} />
      </button>
    </div>
  );
}

/** The map button, next to the traces: the house in its ring. */
export function GewoonButton({ onPress }: { onPress: () => void }) {
  return (
    <MapButton label={`Gewoon leven, ${GEWOON.length} verhalen`} word="GEWOON" color="#c9bfa8" onPress={onPress}>
      <Mark kind="gewoon" />
    </MapButton>
  );
}
