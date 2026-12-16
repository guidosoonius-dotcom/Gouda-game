"use client";

import { sporenByTheme, type SpoorTheme } from "@/data/sporen";
import { Arrow } from "@/components/ui/icons";
import { sfx } from "@/lib/sound";

/**
 * The traces in a few themes, one open at a time, so the list stays short. Each heading says how
 * many of its traces you have seen (the quiet one at Oosthaven 31 is not counted).
 */
export function SporenList({
  seen,
  openTheme,
  onTheme,
  onOpen,
}: {
  seen: string[];
  openTheme: SpoorTheme | null;
  onTheme: (t: SpoorTheme | null) => void;
  onOpen: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {sporenByTheme().map(({ theme, items }) => {
        const open = openTheme === theme.id;
        const counted = items.filter((s) => !s.quiet);
        const done = counted.filter((s) => seen.includes(s.id)).length;
        return (
          <section key={theme.id} className="flex flex-col gap-2">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => (sfx.paper(), onTheme(open ? null : theme.id))}
              className={`flex min-h-[64px] w-full items-center gap-3 border px-3.5 py-2.5 text-left ${open ? "border-ochre" : "border-rule"}`}
            >
              <span className="flex flex-1 flex-col gap-1">
                <span className="font-fell text-[length:calc(21px*var(--ts,1))] leading-tight text-parchment">{theme.title}</span>
                <span className="font-news text-[length:calc(13.5px*var(--ts,1))] italic leading-snug text-bone">{theme.line}</span>
              </span>
              <span className="flex flex-col items-end gap-1">
                <span className="font-label text-[length:calc(11px*var(--ts,1))] font-bold tracking-[0.14em] text-ochre">
                  {done}/{counted.length}
                </span>
                <span aria-hidden className={`font-label text-[length:calc(16px*var(--ts,1))] text-ochre transition-transform ${open ? "rotate-180" : ""}`}>
                  ▾
                </span>
              </span>
            </button>
            {open && (
              <ul className="m-0 flex list-none flex-col gap-2 p-0 pl-2">
                {items.map((s) => (
                  <li key={s.id}>
                    <button type="button" onClick={() => (sfx.paper(), onOpen(s.id))} className="flex min-h-[64px] w-full items-center gap-3 bg-parchment px-3.5 py-2.5 text-left text-ink">
                      <span className="flex flex-1 flex-col gap-1">
                        <span className="flex flex-wrap items-center gap-2 font-label text-[length:calc(11px*var(--ts,1))] font-bold tracking-[0.16em] text-wax">
                          <span>
                            {s.chapter > 10 ? "ZIJSPOOR" : `HOOFDSTUK ${s.chapter}`}
                            {seen.includes(s.id) ? (s.quiet ? " · STILGESTAAN" : " · GEZIEN") : ""}
                          </span>
                          {s.dispute && <span className="border border-wax-dark px-1 tracking-[0.1em] text-wax-dark">BRONNEN VERSCHILLEN</span>}
                        </span>
                        <span className="font-news text-[length:calc(16px*var(--ts,1))] font-semibold leading-tight">{s.title}</span>
                        <span className="font-news text-[length:calc(13.5px*var(--ts,1))] italic leading-snug text-[#55534d]">{s.where}</span>
                      </span>
                      <Arrow color="#9e2a2b" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
