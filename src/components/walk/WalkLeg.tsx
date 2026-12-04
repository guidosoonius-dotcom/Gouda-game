"use client";

import { useState } from "react";
import { FACTS, type FactId } from "@/data/sources";
import type { Leg } from "@/data/route";
import { gewoonById } from "@/data/gewoon";
import { formatMetres } from "@/lib/geo";
import { sfx } from "@/lib/sound";

/** A fact as a line you can tap for its source; an unverified one is dotted, with a ?. */
export function TapFact({ id, onPick, className = "" }: { id: FactId; onPick: (id: FactId) => void; className?: string }) {
  const fact = FACTS[id];
  return (
    <button type="button" onClick={() => (sfx.paper(), onPick(id))} className={`m-0 block w-full p-0 text-left ${className}`}>
      <span className={fact.verified ? "" : "tbc-dark"}>{fact.claim}</span>
      {!fact.verified && <sup className="ml-0.5 font-label text-[length:calc(11px*var(--ts,1))] font-bold">[?]</sup>}
    </button>
  );
}

/**
 * The way to the next stop: the directions always, the things to notice on the way behind a
 * button, so the walk itself stays quiet for whoever just wants to get there.
 */
export function WalkLeg({ leg, to, onPick }: { leg: Leg; to: string; onPick: (id: FactId) => void }) {
  const [open, setOpen] = useState(false);
  const gewoon = (leg.gewoon ?? []).map(gewoonById).filter((g) => !!g);
  const count = leg.tips.length + gewoon.length;
  return (
    <section className="flex flex-col gap-2.5 border-t border-rule pt-4">
      <span className="label text-[length:calc(11px*var(--ts,1))] text-ochre">
        Lopen naar {to} · ongeveer {formatMetres(leg.metres)}
      </span>
      <p className="m-0 font-news text-[length:calc(15.5px*var(--ts,1))] leading-relaxed">{leg.way}</p>
      {count > 0 && (
        <>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => (sfx.paper(), setOpen((o) => !o))}
            className="flex min-h-11 items-center justify-between gap-3 border border-rule px-3.5 text-left font-label text-[length:calc(12px*var(--ts,1))] font-bold tracking-[0.12em]"
          >
            {open ? "VERBERG WAT JE ONDERWEG ZIET" : `ONDERWEG TE ZIEN (${count})`}
            <span aria-hidden="true" className="text-ochre">
              {open ? "−" : "+"}
            </span>
          </button>
          {open && (
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {leg.tips.map((id) => (
                <li key={id} className="border-l-2 border-ochre pl-3">
                  <TapFact id={id} onPick={onPick} className="font-news text-[length:calc(15px*var(--ts,1))] leading-relaxed" />
                </li>
              ))}
              {gewoon.map((g) => (
                <li key={g.id} className="flex flex-col gap-1 border-l-2 border-bone pl-3">
                  <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Gewoon leven · {g.title}</span>
                  <TapFact id={g.facts[0]} onPick={onPick} className="font-news text-[length:calc(15px*var(--ts,1))] leading-relaxed" />
                  {g.look && <p className="m-0 font-news text-[length:calc(14px*var(--ts,1))] italic leading-snug text-bone">{g.look}</p>}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
