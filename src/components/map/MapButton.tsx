"use client";

import type { ReactNode } from "react";

/** A labelled button on the map (tas, sporen, gewoon leven): the sign above, a word under it. */
export function MapButton({
  label,
  word,
  color = "#ede6d6",
  accent = false,
  badge,
  onPress,
  children,
}: {
  label: string;
  word: string;
  color?: string;
  /** Something new inside: an ochre border. */
  accent?: boolean;
  badge?: ReactNode;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onPress}
      // a low map (small phone, tall card): only the sign, so the column stays clear of the timeline
      className={`relative flex min-h-[58px] w-[60px] [@container_(max-height:330px)]:min-h-11 [@container_(max-height:330px)]:py-0 flex-col items-center justify-center gap-[3px] border bg-night/80 px-0.5 py-1.5 ${accent ? "border-ochre" : "border-[#3a434b]"}`}
    >
      {children}
      <span className="font-label text-[length:calc(11px*var(--ts,1))] [@container_(max-height:330px)]:hidden font-bold leading-none tracking-[calc(0.1em-(var(--ts,1)-1)*0.3em)]" style={{ color }}>
        {word}
      </span>
      {badge}
    </button>
  );
}
