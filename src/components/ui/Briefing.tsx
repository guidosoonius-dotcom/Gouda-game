"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { Stars } from "@/game/stars";
import { TUNING } from "@/game/tuning";
import { goOnWithout } from "@/game/without";
import { Earned } from "./Earned";
import { Arrow } from "./icons";
import { OverScene } from "./OverScene";
import { useCurtain } from "@/components/canal/curtain";

interface Choice {
  label: string;
  onClick: () => void;
}

/** The card over a 3D game before it starts and after it ends, with the scene in full view above it. */
export function Briefing({ label, title, children, main, other, earned }: {
  label: string;
  title: ReactNode;
  children: ReactNode;
  main: Choice;
  other: Choice;
  /** At the end: which game (`STAR_RULES`) and the stars of this attempt. */
  earned?: { id: number; got: Stars };
}) {
  // the scene is still being built: read on, the button lights up when it is there
  const open = useCurtain();
  const slow = useSlow(!open);
  return (
    <OverScene className="gap-5">
      <div className="flex flex-col gap-2">
        <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">{label}</span>
        <h1 className="m-0 font-fell text-[length:calc(32px*var(--ts,1))] font-normal leading-[1.06] text-parchment">{title}</h1>
      </div>
      {earned && <Earned {...earned} />}
      <div className="-rotate-1 bg-parchment px-5 py-4 text-ink shadow-[0_14px_30px_rgba(0,0,0,.55)]">{children}</div>
      {slow && (
        <p role="status" className="m-0 font-news text-[length:calc(15px*var(--ts,1))] italic leading-[1.4] text-parchment">
          Het laden duurt lang. Misschien is het bereik hier slecht.
        </p>
      )}
      <div className="flex flex-col gap-2.5">
        <button type="button" onClick={main.onClick} disabled={!open} className="relative flex min-h-[54px] items-center justify-between gap-3 bg-ochre px-[18px] py-2 text-left font-label text-[length:calc(14px*var(--ts,1))] font-bold tracking-[0.17em] text-slate disabled:bg-[#a37a2b]">
          {main.label}
          {open ? <Arrow color="#14181d" /> : <span className="text-[length:calc(11px*var(--ts,1))] anim-wait tracking-[0.12em]">LADEN …</span>}
        </button>
        {[other, slow && { label: "LEES VERDER ZONDER DIT SPEL", onClick: goOnWithout }].map(
          (c) =>
            c && (
              <button key={c.label} type="button" onClick={c.onClick} className="flex min-h-12 items-center justify-between gap-3 border border-parchment/45 px-[18px] py-2 text-left font-label text-[length:calc(13px*var(--ts,1))] font-bold tracking-[0.17em] text-parchment">
                {c.label}
                <Arrow color="#ede6d6" />
              </button>
            ),
        )}
      </div>
    </OverScene>
  );
}

/** True once the wait has lasted long enough to offer another way on. */
function useSlow(waiting: boolean) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!waiting) return setSlow(false);
    const id = setTimeout(() => setSlow(true), TUNING.gfx.curtainSlow * 1000);
    return () => clearTimeout(id);
  }, [waiting]);
  return slow;
}

/** What to know before you start, in short lines. */
export function Rules({ lines }: { lines: (string | false | null | undefined)[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0 font-type text-[length:calc(14px*var(--ts,1))] leading-[1.5]">
      {lines.filter(Boolean).map((l) => (
        <li key={l as string}>{l}</li>
      ))}
    </ul>
  );
}

/** How it ended, in one paragraph. */
export function Ending({ children }: { children: ReactNode }) {
  return <p className="m-0 font-news text-[length:calc(16.5px*var(--ts,1))] leading-[1.5]">{children}</p>;
}
