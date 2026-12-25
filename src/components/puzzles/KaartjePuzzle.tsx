"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { KAARTJE, type KaartjeChoice } from "@/data/kaartje";
import { sfx } from "@/lib/sound";
import { useStill } from "@/lib/still";
import { useGameStore } from "@/store/useGameStore";
import { CounterChoice } from "./toonbank/CounterCard";
import { TS } from "./toonbank/ts";

/**
 * The card at the side door of the Kindervoeding: give it to your friend or use it yourself. Neither is
 * right, both cost something, and nothing can go wrong. The answer is stored as `side15.kaartje`.
 */
export function KaartjePuzzle({ onSolved }: { onSolved: () => void }) {
  const finishTask = useGameStore((s) => s.finishTask);
  const still = useStill();
  const [choice, setChoice] = useState<KaartjeChoice | null>(null);

  const pick = (c: KaartjeChoice) => {
    sfx.paper();
    setChoice(c);
    finishTask("side15.kaartje", c);
    onSolved();
  };

  return (
    <div className="flex flex-col gap-4">
      {/* after the choice the card shrinks and the setting is not repeated: the consequence gets the screen */}
      <div
        className={`-rotate-1 self-center border border-[#8d8577] text-center text-ink shadow-[0_10px_22px_rgba(0,0,0,.55)] ${choice === null ? "px-5 py-4" : "px-4 py-2"}`}
        style={{ background: "#e6dcc4 url(/img/markt/card.webp) center/cover", width: choice === null ? "min(100%, 300px)" : "min(100%, 240px)" }}
      >
        <span className={`label ${TS[11]} text-[#4f4b42]`}>{KAARTJE.card.head}</span>
        <div className={`font-type ${choice === null ? "text-[length:min(calc(24px*var(--ts,1)),7.2vw)]" : TS[19]} font-bold uppercase tracking-[0.08em]`}>{KAARTJE.card.title}</div>
        {choice === null && (
          <>
            <div className={`mt-1 font-type ${TS[13]} text-[#4f4b42]`}>{KAARTJE.card.line}</div>
            <div className={`mt-2 font-label ${TS[12]} text-[#4f4b42]`}>{KAARTJE.card.no}</div>
          </>
        )}
      </div>

      {choice === null ? (
        <>
          <div className="flex flex-col gap-3">
            {KAARTJE.situation.map((line) => (
              <p key={line} className={`m-0 font-news ${TS[15]} leading-relaxed text-[#d8d0be]`}>
                {line}
              </p>
            ))}
          </div>
          <div className="flex flex-col gap-2.5">
            <p className={`m-0 font-fell ${TS[19]} leading-snug`}>{KAARTJE.question}</p>
            <CounterChoice
              options={[
                { ...KAARTJE.options.gedeeld, onPick: () => pick("gedeeld"), strong: true },
                { ...KAARTJE.options.gehouden, onPick: () => pick("gehouden") },
              ]}
            />
          </div>
        </>
      ) : (
        <motion.div
          aria-live="polite"
          initial={still ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-3 border-l-2 border-ochre pl-3.5"
        >
          {KAARTJE.after[choice].map((line) => (
            <p key={line} className={`m-0 font-news ${TS[15]} leading-relaxed`}>
              {line}
            </p>
          ))}
        </motion.div>
      )}
    </div>
  );
}
