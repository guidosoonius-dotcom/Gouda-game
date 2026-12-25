"use client";

import { useEffect, useState } from "react";
import { canSail, DIRS, fastest, finished, H, inIrons, isTack, LAKE, MARKS, sail, start, W, zeilStars, type Boat, type Pos } from "@/game/zeil";
import { sfx } from "@/lib/sound";
import type { Stars } from "@/game/stars";
import { BoatMark, Lake } from "./Lake";

const CELL = 44;
const BEST = fastest();

/**
 * Zeilweek 1942 (side story 17): tap a square next to the boat to sail there. Straight into the wind
 * is not possible; going about costs an extra move. Round buoy 1, then buoy 2, then back to the start.
 */
export function ZeilPuzzle({ onSolved }: { onSolved: (stars: Stars) => void }) {
  const [boat, setBoat] = useState<Boat>(start);
  const [note, setNote] = useState<string | null>(null);
  const [track, setTrack] = useState<Pos[]>(() => [start()]);
  const done = finished(boat);

  useEffect(() => {
    if (!done) return;
    onSolved(zeilStars(boat.cost));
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
    setTrack((t) => [...t, { x: next.x, y: next.y }]);
  };
  const again = () => (sfx.settle(), setBoat(start()), setTrack([start()]), setNote(null));
  const target = MARKS[Math.min(boat.next, MARKS.length - 1)];
  const angle = boat.dir ? (Math.atan2(boat.dir.dx, -boat.dir.dy) * 180) / Math.PI : 0;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between">
        <span className="label text-[length:calc(11px*var(--ts,1))] text-ochre">
          {done ? "Binnen" : boat.next < 2 ? `Naar boei ${boat.next + 1}` : "Terug naar de start"} · {boat.cost} {boat.cost === 1 ? "slag" : "slagen"}
        </span>
        <span className="label flex items-center gap-1 text-[length:calc(11px*var(--ts,1))] text-bone">
          Wind
          <svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true">
            <path d="M7 1v14M2 10l5 6 5-6" fill="none" stroke="#ede6d6" strokeWidth="1.6" />
          </svg>
        </span>
      </div>
      <div role="grid" aria-label="De plas" className="relative grid touch-manipulation overflow-hidden shadow-[0_0_0_1px_rgba(237,230,214,.25),0_12px_30px_rgba(0,0,0,.5)]" style={{ gridTemplateColumns: `repeat(${W}, ${CELL}px)`, gridTemplateRows: `repeat(${H}, ${CELL}px)` }}>
        <Lake cell={CELL} track={track} />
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
                className={`relative flex items-center justify-center border-[0.5px] border-[#0f1f2a]/25 ${reach ? "bg-[#d6ecf5]/25 shadow-[inset_0_0_0_2px_#c4e0ee]" : ""}`}
              >
                {ch === "S" && !here && <span aria-hidden="true" className="absolute inset-x-1 top-1/2 h-0 border-t border-dashed border-parchment/70" />}
                {mark >= 0 && (
                  <span aria-hidden="true" className={`flex h-6 w-6 items-center justify-center rounded-full font-label text-[length:calc(11px*var(--ts,1))] font-bold ${boat.next > mark ? "bg-ash text-slate" : "bg-ochre text-slate"} shadow-[0_2px_4px_rgba(6,14,20,.6)] ${isTarget ? "outline outline-2 outline-offset-2 outline-ochre" : ""}`}>
                    {mark + 1}
                  </span>
                )}
                {irons && <span aria-hidden="true" className="font-label text-[length:calc(15px*var(--ts,1))] font-bold text-[#ffd2c8] [text-shadow:0_1px_3px_rgba(6,14,20,.9)]">✕</span>}
                {here && <BoatMark angle={angle} sail={boat.dir && boat.dir.dx < 0 ? 1 : -1} />}
              </button>
            );
          }),
        )}
      </div>
      <p aria-live="polite" className="m-0 min-h-[2.6em] w-full font-news text-[length:calc(15px*var(--ts,1))] italic leading-snug text-bone">
        {done ? (boat.cost > BEST ? `Binnen in ${boat.cost} slagen. Het kan in ${BEST}.` : `Binnen in ${boat.cost} slagen. Sneller kan niet.`) : note ?? (boat.cost === 0 ? "Je boot ligt aan de start. Het lichte vak ernaast kun je bezeilen." : "")}
      </p>
      {!done && boat.cost > 0 && (
        <button type="button" onClick={again} className="label h-11 self-start text-[length:calc(11px*var(--ts,1))] text-ash">
          Opnieuw starten
        </button>
      )}
    </div>
  );
}
