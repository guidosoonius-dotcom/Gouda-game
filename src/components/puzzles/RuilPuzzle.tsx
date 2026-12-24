"use client";

import { useEffect, useState } from "react";
import { canTrade, GOAL, ITEM_NAMES, ruilStars, start, stuck, trade, TRADERS, won, type Ruil } from "@/game/ruil";
import { sfx } from "@/lib/sound";
import { useGameStore } from "@/store/useGameStore";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Zondag op het veld (side story 16): trade along the Kleiweg until the saddler cuts a lace for the
 * ball. Tap a person to hear what they want; trade when you have it. A dead end is no failure: the
 * afternoon simply starts again. Stars count the trades of the run that got the lace.
 */
export function RuilPuzzle({ onSolved }: { onSolved: () => void }) {
  const scoreGame = useGameStore((s) => s.scoreGame);
  const [run, setRun] = useState<Ruil>(start);
  const [open, setOpen] = useState<string>("zadelmaker");
  const [said, setSaid] = useState<string | null>(null);
  const done = won(run);
  const blocked = stuck(run);
  const person = TRADERS.find((t) => t.id === open)!;

  useEffect(() => {
    if (!done) return;
    scoreGame(16, ruilStars(run.trades));
    onSolved();
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const onTrade = () => {
    if (!canTrade(run, person)) return;
    sfx.paper();
    setSaid(person.thanks);
    setRun(trade(run, person.id));
  };
  const again = () => {
    sfx.settle();
    setRun(start());
    setSaid(null);
    setOpen("zadelmaker");
  };

  return (
    <div className="flex flex-col gap-4">
      <section aria-label="In je zakken" className="flex flex-col gap-1.5 border border-rule px-3.5 py-2.5">
        <span className="label text-[length:calc(11px*var(--ts,1))] text-ochre">In je zakken · {run.trades} keer geruild</span>
        <p className="m-0 font-news text-[length:calc(16px*var(--ts,1))] leading-snug">{run.have.map((i) => ITEM_NAMES[i]).join(", ") || "niets"}</p>
      </section>

      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
        {TRADERS.map((t) => {
          const used = run.done.includes(t.id);
          return (
            <li key={t.id}>
              <button
                type="button"
                aria-pressed={open === t.id}
                onClick={() => (sfx.paper(), setOpen(t.id), setSaid(null))}
                className={`flex min-h-[60px] w-full flex-col justify-center px-3 py-2 text-left ${open === t.id ? "bg-parchment text-ink" : "border border-rule"} ${used ? "opacity-55" : ""}`}
              >
                <span className="font-news text-[length:calc(14.5px*var(--ts,1))] font-semibold leading-tight">{t.name}</span>
                <span className={`font-news text-[length:calc(12.5px*var(--ts,1))] italic leading-tight ${open === t.id ? "text-[#55534d]" : "text-bone"}`}>{used ? "al geruild" : t.who}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <section aria-live="polite" className="flex flex-col gap-2.5 border-l-[3px] border-ochre bg-slate/60 px-3.5 py-3">
        <span className="label text-[length:calc(11px*var(--ts,1))] text-ochre">{person.name}</span>
        <p className="m-0 font-news text-[length:calc(16px*var(--ts,1))] leading-snug">{said ?? `‘${person.says}’`}</p>
        {!said && !run.done.includes(person.id) && (
          <button
            type="button"
            disabled={!canTrade(run, person) || done}
            onClick={onTrade}
            className="min-h-11 bg-ochre px-3 font-label text-[length:calc(12px*var(--ts,1))] font-bold tracking-[0.12em] text-slate disabled:bg-transparent disabled:text-ash disabled:outline disabled:outline-1 disabled:outline-rule"
          >
            {canTrade(run, person) ? `GEEF ${ITEM_NAMES[person.wants].toUpperCase()}` : `JE HEBT GEEN ${ITEM_NAMES[person.wants].replace(/^(een|drie|twee|vier) /, "").toUpperCase()}`}
          </button>
        )}
      </section>

      {blocked && (
        <Reveal className="flex flex-col gap-2">
          <p className="m-0 font-news text-[length:calc(15px*var(--ts,1))] italic leading-snug text-bone">
            Niemand wil nog iets van wat je hebt, en {ITEM_NAMES[GOAL]} heb je niet. Luister nog eens naar de zadelmaker, en werk terug.
          </p>
          <button type="button" onClick={again} className="min-h-11 border border-ochre font-label text-[length:calc(12px*var(--ts,1))] font-bold tracking-[0.12em] text-ochre">
            BEGIN DE MIDDAG OPNIEUW
          </button>
        </Reveal>
      )}
      {!blocked && !done && run.trades > 0 && (
        <button type="button" onClick={again} className="label h-11 self-start text-[length:calc(11px*var(--ts,1))] text-ash">
          Opnieuw beginnen
        </button>
      )}
    </div>
  );
}
