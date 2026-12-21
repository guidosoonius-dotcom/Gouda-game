"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useGameStore } from "@/store/useGameStore";
import { lookSrc, satchelItems, type SatchelItem } from "@/data/satchel";
import { CHOICES } from "@/game/choices";
import { sfx } from "@/lib/sound";
import { Arrow } from "@/components/ui/icons";
import { LetterSheet } from "@/components/thuis/LetterSheet";
import type { LetterId } from "@/data/family";
import { SatchelTable } from "./SatchelTable";

const KIND_LABEL: Record<SatchelItem["kind"], string> = { krant: "KRANT", voorwerp: "VOORWERP", bron: "BRON", brief: "BRIEF" };

const Fiction = () => <span className="border border-wax px-1 font-stamp text-[length:calc(11px*var(--ts,1))] tracking-[0.14em] text-wax">FICTIE</span>;

/** One piece taken out of the satchel: the drawing large, what it is, and what you can do with it. */
function Piece({ item, onBack, onRead }: { item: SatchelItem; onBack: () => void; onRead?: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <button type="button" onClick={onBack} className="label -mb-1 h-11 self-start text-[length:calc(11px*var(--ts,1))] text-ochre">
        ← Terug naar de tas
      </button>
      <div className="flex flex-col items-center gap-3 bg-parchment px-4 pb-4 pt-5 text-ink">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={lookSrc(item.look)} alt="" className="h-[150px] w-auto object-contain" />
        <span className="flex w-full items-center justify-between">
          <span className="label text-[length:calc(11px*var(--ts,1))] tracking-[0.18em] text-wax">{KIND_LABEL[item.kind]}</span>
          {item.fiction && <Fiction />}
        </span>
        <span className="w-full font-fell text-[length:calc(22px*var(--ts,1))] leading-tight">{item.title}</span>
        <span className="w-full font-news text-[length:calc(15px*var(--ts,1))] italic leading-snug text-[#55534d]">{item.note}</span>
        {onRead && (
          <button type="button" onClick={onRead} className="flex h-12 w-full items-center justify-between bg-ink px-4 font-label text-[length:calc(12px*var(--ts,1))] font-bold tracking-[0.16em] text-parchment">
            {item.letter ? "LEES DE BRIEF" : item.kind === "krant" ? "LEES DE KRANT" : "LEES HET"}
            <Arrow color="#e2a93a" />
          </button>
        )}
      </div>
      <span className="font-news text-[length:calc(12.5px*var(--ts,1))] italic text-ash">De tekening laat zien wat voor ding het is, niet het echte voorwerp.</span>
    </div>
  );
}

/** The satchel: the open bag on a table, every piece as a card, your choices and your letter. */
export function SatchelSheet({ onClose }: { onClose: () => void }) {
  const { completed, flags, letter, rereadMirror } = useGameStore();
  const satchelSeen = useGameStore((s) => s.satchelSeen);
  const seeInSatchel = useGameStore((s) => s.seeInSatchel);
  const items = satchelItems(completed, flags);
  const made = CHOICES.filter((c) => flags[c.id]);
  // what was new when the satchel opened keeps its dot until it closes
  const [fresh] = useState(() => items.filter((i) => !satchelSeen.includes(i.id)).map((i) => i.id));
  const [picked, setPicked] = useState<string | null>(null);
  const [letterOpen, setLetterOpen] = useState<LetterId | null>(null);
  const piece = items.find((i) => i.id === picked);
  useEffect(() => {
    if (fresh.length) seeInSatchel(fresh);
  }, [fresh, seeInSatchel]);

  const pick = (id: string) => (sfx.paper(), setPicked(id));
  const reader = (it: SatchelItem) =>
    it.mirrorOf ? () => (sfx.paper(), rereadMirror(it.mirrorOf!)) : it.letter ? () => (sfx.paper(), setLetterOpen(it.letter!)) : undefined;

  return (
    <motion.div className="absolute inset-0 z-20 flex flex-col justify-end bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label="Koerierstas"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className="flex max-h-[92%] flex-col bg-[#15191d] text-parchment shadow-[0_-20px_60px_rgba(0,0,0,.7)]"
      >
        <header className="flex items-end justify-between border-b border-rule px-5 pb-3 pt-5">
          <div className="flex flex-col gap-1">
            <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">
              Gevonden aan de Gouwe · {items.length} {items.length === 1 ? "stuk" : "stukken"}
            </span>
            <h2 className="m-0 font-fell text-[length:calc(30px*var(--ts,1))] font-normal italic leading-none">De koerierstas</h2>
          </div>
          <button type="button" onClick={onClose} className="label h-11 px-1 text-[length:calc(11px*var(--ts,1))] text-ochre">
            Sluit
          </button>
        </header>

        <div className="flex flex-col overflow-y-auto pb-[calc(24px+env(safe-area-inset-bottom))]">
          {piece ? (
            <div className="px-5 pt-3">
              <Piece item={piece} onBack={() => setPicked(null)} onRead={reader(piece)} />
            </div>
          ) : (
            <>
              <SatchelTable items={items} fresh={fresh} onPick={pick} />
              <div className="flex flex-col gap-6 px-5 pt-4">
                {items.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Tik op een stuk om het te bekijken</span>
                    <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
                      {[...items].reverse().map((it) => (
                        <li key={it.id}>
                          <button type="button" onClick={() => pick(it.id)} className="relative flex h-full min-h-[118px] w-full flex-col items-center gap-1.5 bg-parchment px-1.5 pb-2 pt-2.5 text-ink">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={lookSrc(it.look)} alt="" className="h-[52px] w-auto object-contain" />
                            <span className="line-clamp-5 text-balance text-center font-news text-[length:calc(12.5px*var(--ts,1))] font-semibold leading-tight">{it.title}</span>
                            {it.fiction && <span className="font-stamp text-[length:calc(11px*var(--ts,1))] tracking-[0.12em] text-wax">FICTIE</span>}
                            {fresh.includes(it.id) && (
                              <span className="absolute -right-1 -top-1 bg-wax px-1 font-label text-[length:calc(11px*var(--ts,1))] font-bold tracking-[0.1em] text-[#f3d6c4]">NIEUW</span>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {made.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Jouw keuzes</span>
                    {made.map((c) => {
                      const opt = flags[c.id] === c.A.value ? c.A : c.B;
                      return (
                        <p key={c.id} className="m-0 border-l-2 border-ochre pl-3 font-news text-[length:calc(15px*var(--ts,1))] leading-snug">
                          <span className="text-ash">Hoofdstuk {c.chapter}: </span>
                          {opt.title}
                        </p>
                      );
                    })}
                  </div>
                )}

                {letter && (
                  <div className="flex flex-col gap-2">
                    <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Jouw brief aan later</span>
                    <p className="m-0 whitespace-pre-wrap bg-parchment px-3.5 py-3 font-type text-[length:calc(14px*var(--ts,1))] leading-[1.55] text-ink">{letter}</p>
                  </div>
                )}
                <span className="label text-[length:calc(11px*var(--ts,1))] tracking-[0.1em] text-ash">Instellingen en je herstelcode staan in het menu ⚙</span>
              </div>
            </>
          )}
        </div>
      </motion.section>
      <AnimatePresence>{letterOpen && <LetterSheet id={letterOpen} onClose={() => setLetterOpen(null)} />}</AnimatePresence>
    </motion.div>
  );
}
