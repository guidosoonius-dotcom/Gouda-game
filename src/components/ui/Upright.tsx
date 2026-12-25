"use client";

import { useEffect, useState } from "react";
import { setSideways, SIDEWAYS } from "@/lib/pause";

/**
 * A phone on its side shows only a strip of every screen. Asks to turn it back; the clocks wait. Whoever cannot turn
 * it (a phone fixed to a wheelchair) plays on as it is.
 */
export function Upright() {
  const [side, setSide] = useState(false);
  const [anyway, setAnyway] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(SIDEWAYS);
    const look = () => setSide(query.matches);
    look();
    query.addEventListener("change", look);
    return () => query.removeEventListener("change", look);
  }, []);
  const shown = side && !anyway;
  useEffect(() => {
    setSideways(shown);
    return () => setSideways(false);
  }, [shown]);
  if (!shown) return null;
  return (
    <div role="alert" className="fixed inset-0 z-[60] flex items-center justify-center gap-8 bg-night px-8 text-parchment">
      <svg width="92" height="92" viewBox="0 0 92 92" fill="none" stroke="#e0a63a" strokeWidth="2" strokeLinecap="square" aria-hidden className="flex-none">
        <rect x="32" y="16" width="30" height="58" rx="4" />
        <path d="M43 67h8" />
        <path d="M16 62C10 46 14 28 26 18M26 18h-9M26 18v9" stroke="#ede6d6" strokeWidth="1.6" />
      </svg>
      <div className="flex max-w-[340px] flex-col items-start gap-3">
        <h2 className="m-0 font-fell text-[length:calc(28px*var(--ts,1))] font-normal leading-tight">
          Zet je telefoon <span className="italic text-ochre">rechtop</span>
        </h2>
        <p className="m-0 font-news text-[length:calc(15.5px*var(--ts,1))] leading-[1.45] text-bone">Het spel is gemaakt voor een staand scherm. De klok wacht tot je zover bent.</p>
        <button type="button" onClick={() => setAnyway(true)} className="label min-h-11 border border-parchment/45 px-4 text-[length:calc(12px*var(--ts,1))]">
          Toch zo spelen
        </button>
      </div>
    </div>
  );
}
