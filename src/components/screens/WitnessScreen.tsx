"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { memorialFacts } from "@/data/chapters";
import { chapterById } from "@/data/places";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/sound";
import { Arrow } from "@/components/ui/icons";
import { ArchivePlaceholder } from "@/components/ui/ArchivePlaceholder";
import { SHOW_UNVERIFIED } from "@/data/sources";
import { FactBlock, FactLegend, FactText } from "@/components/ui/Fact";
import { Stones } from "@/components/ui/Stones";

const quiet = "flex h-[54px] items-center justify-between border border-parchment/45 px-[18px] font-label text-[length:calc(14px*var(--ts,1))] font-bold tracking-[0.17em] text-parchment transition-transform active:translate-x-1";

/**
 * Chapter 3: a testimony. No score, no timer, no failure, no choice (CLAUDE.md #8).
 * A few quiet moments to read; nothing here can be done wrong.
 */
export function WitnessScreen() {
  const { chapter: chapterId, advance } = useGameStore();
  const moments = chapterById(chapterId).witness!.moments;
  const [index, setIndex] = useState(0);
  const moment = moments[index];
  const last = index === moments.length - 1;

  return (
    <div className="absolute inset-0 flex flex-col bg-dusk px-[26px] pb-[calc(26px+env(safe-area-inset-bottom))] pt-[max(54px,env(safe-area-inset-top))] text-parchment">
      <div className="flex items-center gap-3">
        <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Verzonnen scène · de plek is echt</span>
        <span className="h-px flex-1 bg-rule" />
        <span className="label text-[length:calc(11px*var(--ts,1))] whitespace-nowrap text-bone">
          {index + 1} / {moments.length}
        </span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          className="flex flex-1 flex-col justify-center gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1 }}
        >
          {moment.lines.map((line) => (
            <p key={line} className="m-0 font-news text-[length:calc(21px*var(--ts,1))] leading-[1.5]">
              {line}
            </p>
          ))}
          {moment.quote && <p className="m-0 border-l-2 border-bone/60 pl-4 font-fell text-[length:calc(22px*var(--ts,1))] italic leading-[1.4] text-bone">{moment.quote}</p>}
        </motion.div>
      </AnimatePresence>
      <button type="button" className={quiet} onClick={() => (sfx.paper(), last ? advance() : setIndex(index + 1))}>
        {last ? "NAAR BUITEN" : "VERDER"}
        <Arrow color="#ede6d6" />
      </button>
    </div>
  );
}

const HOLD_SECONDS = 5;
const text = "m-0 font-news text-[length:calc(15.5px*var(--ts,1))] leading-[1.6] text-[#ddd5c2]";
const note = "-mt-1 font-news text-[length:calc(13.5px*var(--ts,1))] italic leading-snug text-bone";

/** A page of remembrance (chapter 3 and the synagogue): what happened here and to whom, the names where we have them, a moment of silence. */
export function MemorialScreen() {
  const { chapter: chapterId, rereading, completeChapter } = useGameStore();
  const memorial = chapterById(chapterId).memorial!;
  const [held, setHeld] = useState(0);
  const timer = useRef<number | null>(null);

  const stop = () => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
  };
  const hold = () => {
    stop();
    timer.current = window.setInterval(() => setHeld((h) => Math.min(1, h + 0.1 / HOLD_SECONDS)), 100);
  };
  useEffect(() => stop, []);
  useEffect(() => {
    if (held >= 1) stop();
  }, [held]);

  return (
    <div className="absolute inset-0 flex flex-col gap-4 overflow-y-auto bg-slate px-6 pb-[calc(26px+env(safe-area-inset-bottom))] pt-[max(56px,env(safe-area-inset-top))] text-parchment">
      <span className="label text-[length:calc(11px*var(--ts,1))] tracking-[0.27em] text-ash">Ter herinnering</span>
      <h1 className="m-0 font-fell text-[length:calc(36px*var(--ts,1))] font-normal leading-[1.05]">{memorial.title}</h1>
      <p className="m-0 font-news text-[length:calc(17px*var(--ts,1))] italic leading-[1.45] text-[#cfc7b4]">{memorial.lead}</p>
      {(memorial.photo.image || SHOW_UNVERIFIED) && <ArchivePlaceholder slot={memorial.photo} className="h-[130px] flex-none border border-rule" />}
      <p className={text}>
        <FactBlock ids={memorial.facts} dark />
      </p>
      {memorial.stories?.map(({ title, paras }) => (
        <section key={title} className="flex flex-col gap-2 border-t border-rule pt-4">
          <h2 className="m-0 font-fell text-[length:calc(24px*var(--ts,1))] font-normal leading-[1.1]">{title}</h2>
          {paras.map((facts) => (
            <p key={facts[0]} className={text}>
              <FactBlock ids={facts} dark />
            </p>
          ))}
        </section>
      ))}
      {memorial.names.length > 0 && <Stones names={memorial.names} />}
      {memorial.namesFact && (
        <span className={note}>
          <FactText id={memorial.namesFact} dark />
        </span>
      )}
      {memorial.namesNote && <span className={note}>{memorial.namesNote}</span>}
      <FactLegend ids={memorialFacts(memorial)} dark />

      <div className="mt-auto flex flex-col gap-2.5 pt-2">
        <button
          type="button"
          onPointerDown={hold}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          onContextMenu={(e) => e.preventDefault()}
          className="relative flex h-14 touch-none items-center justify-center overflow-hidden border border-ochre/70 font-label text-[length:calc(13px*var(--ts,1))] font-bold tracking-[0.17em]"
        >
          <span className="absolute inset-y-0 left-0 bg-ochre/25 transition-[width] duration-100 ease-linear" style={{ width: `${held * 100}%` }} />
          <span className="relative">{held >= 1 ? "DANK JE" : "HOUD VAST VOOR EEN MOMENT STILTE"}</span>
        </button>
        <button type="button" className={quiet} onClick={() => (sfx.paper(), completeChapter())}>
          {rereading ? "TERUG NAAR DE KAART" : "VERDER"}
          <Arrow color="#ede6d6" />
        </button>
      </div>
    </div>
  );
}
