"use client";

import type { ReactNode } from "react";
import type { Stars } from "@/game/stars";
import { Earned } from "./Earned";
import { Arrow } from "./icons";
import { OverScene } from "./OverScene";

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
  return (
    <OverScene className="gap-5">
      <div className="flex flex-col gap-2">
        <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">{label}</span>
        <h1 className="m-0 font-fell text-[length:calc(32px*var(--ts,1))] font-normal leading-[1.06] text-parchment">{title}</h1>
      </div>
      {earned && <Earned {...earned} />}
      <div className="-rotate-1 bg-parchment px-5 py-4 text-ink shadow-[0_14px_30px_rgba(0,0,0,.55)]">{children}</div>
      <div className="flex flex-col gap-2.5">
        <button type="button" onClick={main.onClick} className="flex min-h-[54px] items-center justify-between bg-ochre px-[18px] py-2 text-left font-label text-[length:calc(14px*var(--ts,1))] font-bold tracking-[0.17em] text-slate">
          {main.label}
          <Arrow color="#14181d" />
        </button>
        <button type="button" onClick={other.onClick} className="flex min-h-12 items-center justify-between border border-parchment/45 px-[18px] py-2 text-left font-label text-[length:calc(13px*var(--ts,1))] font-bold tracking-[0.17em] text-parchment">
          {other.label}
          <Arrow color="#ede6d6" />
        </button>
      </div>
    </OverScene>
  );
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
