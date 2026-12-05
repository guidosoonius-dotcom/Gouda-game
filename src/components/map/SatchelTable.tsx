"use client";

import { lookSrc, type SatchelItem } from "@/data/satchel";

/** Where the newest pieces lie on the table (left %, top %, width %, turn in degrees), newest last. */
const SPOTS = [
  { x: 4, y: 40, w: 30, r: -9 },
  { x: 30, y: 52, w: 28, r: 6 },
  { x: 2, y: 8, w: 30, r: 4 },
  { x: 33, y: 14, w: 29, r: -5 },
  { x: 56, y: 50, w: 27, r: 10 },
  { x: 20, y: 28, w: 30, r: -3 },
];

/**
 * The open satchel on a table, with the newest pieces taken out and laid beside it. Tap one to look
 * at it. The drawings are made with Higgsfield (`public/img/tas`); they show the kind of thing, not
 * the real object.
 */
export function SatchelTable({ items, fresh, onPick }: { items: SatchelItem[]; fresh: string[]; onPick: (id: string) => void }) {
  const out = items.slice(-SPOTS.length);
  return (
    <div className="relative h-[230px] flex-none overflow-hidden" style={{ background: "repeating-linear-gradient(90deg, rgba(0,0,0,.16) 0 1px, transparent 1px 64px), radial-gradient(ellipse 85% 75% at 45% 40%, #4d3827, #1d140d)" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/tas/tas.webp" alt="" className="pointer-events-none absolute -right-3 top-3 w-[42%] rotate-[4deg] opacity-95 drop-shadow-[0_10px_14px_rgba(0,0,0,.6)]" draggable={false} />
      {out.length === 0 && (
        <p className="absolute left-5 top-1/2 m-0 max-w-[52%] -translate-y-1/2 font-news text-[length:calc(15px*var(--ts,1))] italic leading-snug text-bone">
          Nog leeg. Na elke avond stop je er iets in.
        </p>
      )}
      {out.map((it, i) => {
        const s = SPOTS[SPOTS.length - out.length + i];
        return (
          <button
            key={it.id}
            type="button"
            aria-label={`${it.title}${fresh.includes(it.id) ? ", nieuw" : ""}`}
            onClick={() => onPick(it.id)}
            className="absolute min-h-11 min-w-11 transition-transform active:scale-95"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, transform: `rotate(${s.r}deg)` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lookSrc(it.look)} alt="" className="block w-full drop-shadow-[0_8px_10px_rgba(0,0,0,.55)]" draggable={false} />
            {fresh.includes(it.id) && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#2a1f17] bg-wax" />}
          </button>
        );
      })}
    </div>
  );
}
