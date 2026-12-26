"use client";

import type { KeyboardEvent, MouseEvent } from "react";
import { checkedOf, FACTS, type Fact, type FactId } from "@/data/sources";
import { sfx } from "@/lib/sound";
import { useSourceSheet } from "@/store/useSourceSheet";

/**
 * Renders factual claims from the sources register (CLAUDE.md #7).
 * Verified (two reliable sources): plain text. Unverified: shown in every build, but visibly marked
 * (dotted line and a question mark), so a player never takes it for a checked fact. Every fact is one
 * tap away from its source window (`useSourceSheet`, mounted in `Game.tsx`): a span with role button,
 * so a long claim still wraps like the text around it.
 */
const LEGEND = {
  all: "GECONTROLEERD: STAAT IN MINSTENS TWEE BRONNEN",
  some: "[?] GESTIPPELD = NOG NIET GECONTROLEERD. DE REST STAAT IN MINSTENS TWEE BRONNEN",
  none: "[?] GESTIPPELD = NOG NIET GECONTROLEERD, BRON BEKEND",
};

/** Under a run of facts: what the dotted line means, and what it means that there is none. */
export function FactLegend({ ids, dark = false }: { ids: FactId[]; dark?: boolean }) {
  const checked = checkedOf(ids);
  const tone = checked === "all" ? (dark ? "text-ash" : "text-[#55534d]") : dark ? "text-[#f0b5aa]" : "text-wax-dark";
  return <span className={`font-label text-[length:calc(11px*var(--ts,1))] font-semibold leading-snug tracking-wide ${tone}`}>{LEGEND[checked]}</span>;
}

export function FactText({ id, dark = false }: { id: FactId; dark?: boolean }) {
  const fact: Fact = FACTS[id];
  const open = useSourceSheet((s) => s.open);
  const show = (e: MouseEvent | KeyboardEvent) => {
    e.stopPropagation();
    sfx.paper();
    open(id);
  };
  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={`${fact.claim} Tik voor de bron.`}
      onClick={show}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), show(e))}
      className={`cursor-pointer ${fact.verified ? "" : dark ? "tbc-dark" : "tbc"}`}
    >
      {fact.claim}
      {!fact.verified && <sup className="ml-0.5 font-label text-[length:calc(11px*var(--ts,1))] font-bold">[?]</sup>}
    </span>
  );
}

/** A run of facts as short paragraphs, one per fact: the longer texts of the traces and the everyday stories. */
export function FactParagraphs({ ids, dark = false }: { ids: FactId[]; dark?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      {ids.map((id) => (
        <p key={id} className="m-0 font-news text-[length:calc(15.5px*var(--ts,1))] leading-relaxed">
          <FactText id={id} dark={dark} />
        </p>
      ))}
    </div>
  );
}

/** A run of facts as one paragraph. */
export function FactBlock({ ids, dark = false }: { ids: FactId[]; dark?: boolean }) {
  return (
    <>
      {ids.map((id) => (
        <span key={id}>
          <FactText id={id} dark={dark} />{" "}
        </span>
      ))}
    </>
  );
}
