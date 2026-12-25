"use client";

import { useEffect, useState } from "react";
import { canTrade, GOAL, ITEM_NAMES, ITEM_SHORT, ruilStars, start, stuck, trade, TRADERS, won, type Ruil } from "@/game/ruil";
import type { Stars } from "@/game/stars";
import { sfx } from "@/lib/sound";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Zondag op het veld (side story 16): trade along the Kleiweg until the saddler cuts a lace for the
 * ball. Tap a person to hear what they want: it stays on their card as a note, so nobody has to
 * remember eight people. Trade when you have it. A dead end is no failure: the afternoon simply starts
 * again, notes and all. Stars count every trade of the day, also those of an afternoon that led nowhere:
 * whoever works it out before trading needs exactly five.
 */
export function RuilPuzzle({ onSolved }: { onSolved: (stars: Stars) => void }) {
  const [run, setRun] = useState<Ruil>(start);
  const [open, setOpen] = useState<string>("zadelmaker");
  const [heard, setHeard] = useState<string[]>(["zadelmaker"]);
  const [said, setSaid] = useState<string | null>(null);
  /** Trades of the afternoons that led nowhere. */
  const [wasted, setWasted] = useState(0);
  const done = won(run);
  const blocked = stuck(run);
  const person = TRADERS.find((t) => t.id === open)!;

  useEffect(() => {
    if (!done) return;
    onSolved(ruilStars(run.trades + wasted));
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const listen = (id: string) => {
    sfx.paper();
    setOpen(id);
    setSaid(null);
    setHeard((h) => (h.includes(id) ? h : [...h, id]));
  };
  const onTrade = () => {
    if (!canTrade(run, person)) return;
    sfx.paper();
    setSaid(person.thanks);
    setRun(trade(run, person.id));
  };
  const again = () => {
    sfx.settle();
    setWasted(wasted + run.trades);
    setRun(start());
    setSaid(null);
    setOpen("zadelmaker");
  };

  return (
    <div className="flex flex-col gap-4">
      <section aria-label="In je zakken" className="flex flex-col gap-1.5 border border-rule px-3.5 py-2.5">
        <span className="label text-[length:calc(11px*var(--ts,1))] text-ochre">In je zakken · {run.trades + wasted} keer geruild</span>
        <p className="m-0 font-news text-[length:calc(16px*var(--ts,1))] leading-snug">{run.have.map((i) => ITEM_NAMES[i]).join(", ") || "niets"}</p>
      </section>

      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
        {TRADERS.map((t) => {
          const used = run.done.includes(t.id);
          const here = open === t.id;
          const known = heard.includes(t.id);
          // heard, and what they want is in your pocket
          const ready = known && !done && canTrade(run, t);
          return (
            <li key={t.id}>
              <button
                type="button"
                aria-pressed={here}
                onClick={() => listen(t.id)}
                className={`flex min-h-[60px] w-full flex-col justify-center border px-3 py-2 text-left ${here ? "border-parchment bg-parchment text-ink" : ready ? "border-ochre" : "border-rule"} ${used && !here ? "opacity-55" : ""}`}
              >
                <span className="font-news text-[length:calc(14.5px*var(--ts,1))] font-semibold leading-tight">{t.name}</span>
                <span className={`font-news text-[length:calc(12.5px*var(--ts,1))] italic leading-tight ${here ? "text-[#55534d]" : ready ? "text-ochre" : "text-bone"}`}>
                  {used ? "al geruild" : known ? `wil ${ITEM_SHORT[t.wants]}, geeft ${ITEM_SHORT[t.gives]}` : t.who}
                </span>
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
