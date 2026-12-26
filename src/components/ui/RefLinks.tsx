"use client";

import { useState } from "react";
import { REFS, siteOf, type Ref, type RefId } from "@/data/refs";
import { sfx } from "@/lib/sound";

type Tone = "paper" | "dark";

const TONES = {
  paper: { row: "border-ink/25 text-ink", sub: "text-[#55534d]", box: "bg-ink text-parchment", go: "bg-ochre text-slate", stay: "text-parchment" },
  dark: { row: "border-rule text-parchment", sub: "text-bone", box: "bg-paper text-ink", go: "bg-ink text-parchment", stay: "text-wax-dark" },
};

/**
 * Before a source opens in a new tab: say that the player leaves the game for a moment, and where to.
 * The game stays open in its own tab; nothing is sent.
 */
function LeaveNotice({ r, tone, onStay }: { r: Ref & { url: string }; tone: Tone; onStay: () => void }) {
  const t = TONES[tone];
  return (
    <div role="alertdialog" aria-label="Je verlaat het spel even" className={`flex flex-col gap-2 px-3.5 py-3 ${t.box}`}>
      <span className="label text-[length:calc(11px*var(--ts,1))] tracking-[0.14em]">Je verlaat het spel even</span>
      <p className="m-0 font-news text-[length:calc(14.5px*var(--ts,1))] leading-snug">
        {siteOf(r.url)} opent in een nieuw tabblad. Het spel blijft hier open staan.
        {r.catalog && " Dit is de vermelding in de catalogus: de tekst zelf staat niet online."}
      </p>
      <div className="flex gap-2">
        <a
          href={r.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onStay}
          className={`flex min-h-11 flex-1 items-center justify-center px-3 font-label text-[length:calc(12px*var(--ts,1))] font-bold tracking-[0.12em] ${t.go}`}
        >
          OPEN DE BRON ↗
        </a>
        <button type="button" onClick={onStay} className={`label min-h-11 px-3 text-[length:calc(11px*var(--ts,1))] ${t.stay}`}>
          Blijf hier
        </button>
      </div>
    </div>
  );
}

/** One source: a link when it has an address, otherwise its full reference. */
export function RefItem({ id, tone, open, onOpen }: { id: RefId; tone: Tone; open: boolean; onOpen: (id: RefId | null) => void }) {
  const r: Ref = REFS[id];
  const t = TONES[tone];
  const label = (
    <>
      <span className="font-news text-[length:calc(14.5px*var(--ts,1))] leading-snug">{r.title}</span>
      <span className={`font-news text-[length:calc(12.5px*var(--ts,1))] italic leading-snug ${t.sub}`}>
        {r.by}
        {r.url ? (r.catalog ? " · catalogus" : ` · ${siteOf(r.url)}`) : " · niet online"}
        {r.unopened && " · nog niet nagelezen"}
      </span>
    </>
  );
  if (!r.url) return <div className={`flex flex-col border-l-2 py-1 pl-3 ${t.row}`}>{label}</div>;
  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => (sfx.paper(), onOpen(open ? null : id))}
        className={`flex min-h-11 w-full items-center justify-between gap-3 border-l-2 py-1 pl-3 text-left ${t.row}`}
      >
        <span className="flex flex-col">{label}</span>
        <span aria-hidden="true" className="font-label text-[length:calc(15px*var(--ts,1))]">↗</span>
      </button>
      {open && <LeaveNotice r={{ ...r, url: r.url }} tone={tone} onStay={() => onOpen(null)} />}
    </div>
  );
}

/** The sources of one fact, as links. */
export function RefLinks({ ids, tone }: { ids: readonly RefId[]; tone: Tone }) {
  const [open, setOpen] = useState<RefId | null>(null);
  return (
    <div className="flex flex-col gap-1.5">
      {ids.map((id) => (
        <RefItem key={id} id={id} tone={tone} open={open === id} onOpen={setOpen} />
      ))}
    </div>
  );
}
