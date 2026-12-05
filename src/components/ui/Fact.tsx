"use client";

import type { KeyboardEvent, MouseEvent } from "react";
import { FACTS, type Fact, type FactId } from "@/data/sources";
import { sfx } from "@/lib/sound";
import { useSourceSheet } from "@/store/useSourceSheet";

/**
 * Renders factual claims from the sources register (CLAUDE.md #7).
 * Verified: plain text. Unverified: shown in every build, but visibly marked (dotted line and a
 * question mark), so a player never takes it for a checked fact. Every fact is one tap away from its
 * source window (`useSourceSheet`, mounted in `Game.tsx`): a span with role button, so a long claim
 * still wraps like the text around it.
 */
/** Legend for the dotted markers; only rendered while one of the facts is unverified. */
export function FactLegend({ ids, dark = false }: { ids: FactId[]; dark?: boolean }) {
  if (ids.every((id) => FACTS[id].verified)) return null;
  return (
    <span className={`font-label text-[length:calc(11px*var(--ts,1))] font-semibold tracking-wide ${dark ? "text-[#f0b5aa]" : "text-wax-dark"}`}>
      [?] GESTIPPELD = NOG NIET GECONTROLEERD, BRON BEKEND
    </span>
  );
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
