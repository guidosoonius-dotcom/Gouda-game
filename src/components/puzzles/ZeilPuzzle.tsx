"use client";

import { useEffect, useState } from "react";
import { canSail, DIRS, finished, H, inIrons, isTack, LAKE, MARKS, sail, start, W, zeilStars, type Boat } from "@/game/zeil";
import { sfx } from "@/lib/sound";
import { useGameStore } from "@/store/useGameStore";

const CELL = 44;

/**
 * Zeilweek 1942 (side story 17): tap a square next to the boat to sail there. Straight into the wind
 * is not possible; going about costs an extra move. Round buoy 1, then buoy 2, then back to the start.
 */
export function ZeilPuzzle({ onSolved }: { onSolved: () => void }) {
  const scoreGame = useGameStore((s) => s.scoreGame);
  const [boat, setBoat] = useState<Boat>(start);
  const [note, setNote] = useState<string | null>(null);
  const done = finished(boat);

  useEffect(() => {
    if (!done) return;
    scoreGame(17, zeilStars(boat.cost));
    onSolved();
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const onCell = (x: number, y: number) => {
    const d = DIRS.find((d) => boat.x + d.dx === x && boat.y + d.dy === y);
    if (!d || done) return;
    if (inIrons(d)) {
      sfx.reject();
      return setNote("Recht tegen de wind in klappert het zeil en sta je stil. Ga schuin omhoog, links of rechts.");
    }
    if (!canSail(boat, d)) return sfx.reject();
    const tack = isTack(boat.dir, d);
    const next = sail(boat, d);
    sfx.settle();
    setNote(tack ? "Overstag: de giek zwaait over en de boot verliest vaart. Dat kost een extra slag." : next.next > boat.next && next.next < MARKS.length ? `Boei ${boat.next + 1} gerond.` : null);
    setBoat(next);
  };
  const again = () => (sfx.settle(), setBoat(start()), setNote(null));
  const target = MARKS[Math.min(boat.next, MARKS.length - 1)];
  const angle = boat.dir ? (Math.atan2(boat.dir.dx, -boat.dir.dy) * 180) / Math.PI : 0;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between">
        <span className="label text-[length:calc(11px*var(--ts,1))] text-ochre">
          {done ? "Binnen" : boat.next < 2 ? `Naar boei ${boat.next + 1}` : "Terug naar de start"} · {boat.cost} slagen
        </span>
        <span className="label flex items-center gap-1 text-[length:calc(11px*var(--ts,1))] text-bone">
          Wind
          <svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true">
            <path d="M7 1v14M2 10l5 6 5-6" fill="none" stroke="#ede6d6" strokeWidth="1.6" />
          </svg>
        </span>
      </div>
      <div role="grid" aria-label="De plas" className="relative grid touch-manipulation" style={{ gridTemplateColumns: `repeat(${W}, ${CELL}px)`, gridTemplateRows: `repeat(${H}, ${CELL}px)` }}>
        {LAKE.flatMap((row, y) =>
          [...row].map((ch, x) => {
            const here = boat.x === x && boat.y === y;
            const d = DIRS.find((d) => boat.x + d.dx === x && boat.y + d.dy === y);
            const reach = !!d && !done && canSail(boat, d);
            const irons = !!d && inIrons(d) && ch !== "r";
            const mark = MARKS.findIndex((m, i) => i < 2 && m.x === x && m.y === y);
            const isTarget = target.x === x && target.y === y && !done;
            return (
              <button
                key={`${x},${y}`}
                type="button"
                aria-label={ch === "r" ? "riet" : here ? "jouw boot" : mark >= 0 ? `boei ${mark + 1}` : ch === "S" ? "start en finish" : reach ? "hierheen zeilen" : "water"}
                disabled={!reach && !irons}
                onClick={() => onCell(x, y)}
                className={`relative flex items-center justify-center border-[0.5px] border-[#1d2a33] ${ch === "r" ? "bg-[#3b4a33]" : "bg-[#24384a]"} ${reach ? "!bg-[#4a7596] shadow-[inset_0_0_0_2px_#9cc2dc]" : ""}`}
              >
                {ch === "r" && <span aria-hidden="true" className="font-label text-[length:calc(12px*var(--ts,1))] text-[#8fa476]">ıIı</span>}
                {ch === "S" && !here && <span aria-hidden="true" className="absolute inset-x-1 top-1/2 h-0 border-t border-dashed border-parchment/70" />}
                {mark >= 0 && (
                  <span aria-hidden="true" className={`flex h-6 w-6 items-center justify-center rounded-full font-label text-[length:calc(11px*var(--ts,1))] font-bold ${boat.next > mark ? "bg-ash text-slate" : "bg-ochre text-slate"} ${isTarget ? "outline outline-2 outline-offset-2 outline-ochre" : ""}`}>
                    {mark + 1}
                  </span>
                )}
                {irons && <span aria-hidden="true" className="font-label text-[length:calc(13px*var(--ts,1))] text-[#f0b5aa]">✕</span>}
                {here && (
                  <svg width="26" height="30" viewBox="0 0 26 30" aria-hidden="true" style={{ transform: `rotate(${angle}deg)` }}>
                    <path d="M13 2 C19 10 20 20 18 28 L8 28 C6 20 7 10 13 2Z" fill="#ede6d6" stroke="#14181d" strokeWidth="1.2" />
                    <path d="M13 8 L13 24" stroke="#9e2a2b" strokeWidth="2" />
                  </svg>
                )}
              </button>
            );
          }),
        )}
      </div>
      <p aria-live="polite" className="m-0 min-h-[2.6em] w-full font-news text-[length:calc(15px*var(--ts,1))] italic leading-snug text-bone">
        {note ?? (boat.cost === 0 ? "Je boot ligt aan de start. Het lichte vak ernaast kun je bezeilen." : "")}
      </p>
      {!done && boat.cost > 0 && (
        <button type="button" onClick={again} className="label h-11 self-start text-[length:calc(11px*var(--ts,1))] text-ash">
          Opnieuw starten
        </button>
      )}
    </div>
  );
}
