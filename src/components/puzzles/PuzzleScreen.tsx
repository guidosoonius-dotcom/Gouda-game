"use client";

import { useState } from "react";
import { chapterById } from "@/data/places";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/sound";
import type { Stars } from "@/game/stars";
import { Earned } from "@/components/ui/Earned";
import { Arrow, Back } from "@/components/ui/icons";
import { Grain } from "@/components/ui/Grain";
import { Reveal } from "@/components/ui/Reveal";
import { WordsPuzzle } from "./WordsPuzzle";
import { AcrosticPuzzle } from "./AcrosticPuzzle";
import { StarsPuzzle } from "./StarsPuzzle";
import { CouponsPuzzle } from "./CouponsPuzzle";
import { BureauPuzzle } from "./BureauPuzzle";
import { RoomsPuzzle } from "./RoomsPuzzle";
import { ToonbankPuzzle } from "./ToonbankPuzzle";
import { KaartjePuzzle } from "./KaartjePuzzle";
import { RuilPuzzle } from "./RuilPuzzle";
import { ZeilPuzzle } from "./ZeilPuzzle";

/**
 * The small paper puzzle of a side story. No clock and no way to fail: a wrong try gets a kind word
 * and, after a while, a hint. A puzzle that gives stars reports them when it is solved; they are
 * recorded and shown here, with a way to go again. Then the side story's page follows.
 */
export function PuzzleScreen() {
  const { chapter: chapterId, go, advance, scoreGame } = useGameStore();
  const chapter = chapterById(chapterId);
  // A warm-up puzzle first (if any), then the main one.
  const [stage, setStage] = useState<"warmup" | "main">(chapter.warmup ? "warmup" : "main");
  const puzzle = (stage === "warmup" && chapter.warmup) || chapter.puzzle!;
  const [solved, setSolved] = useState(false);
  const [got, setGot] = useState<Stars | null>(null);
  const [round, setRound] = useState(0);
  const solve = () => {
    sfx.chime();
    setSolved(true);
  };
  const score = (stars: Stars) => {
    scoreGame(chapterId, stars);
    setGot(stars);
    solve();
  };
  const again = () => {
    sfx.paper();
    setGot(null);
    setSolved(false);
    setRound(round + 1);
  };
  const task = chapter.pages.find((p) => p.kind === "task");

  return (
    <div className="absolute inset-0 flex flex-col overflow-hidden bg-dusk text-parchment">
      <Grain id="puzzle-grain" />
      <header className="relative flex flex-none items-center gap-3.5 px-5 pb-1 pt-[max(46px,env(safe-area-inset-top))]">
        <button
          type="button"
          aria-label="Terug naar de kaart"
          onClick={() => go("map")}
          className="flex h-11 w-11 flex-none items-center justify-center border border-parchment/35 bg-dusk/70"
        >
          <Back color="#ede6d6" />
        </button>
        <div className="flex flex-col gap-0.5">
          <span className="label text-[length:calc(11px*var(--ts,1))] text-ochre">Zijspoor · {chapter.place}</span>
          <h1 className="m-0 font-fell text-[length:calc(24px*var(--ts,1))] font-normal leading-tight">{"title" in puzzle ? puzzle.title : task?.kind === "task" ? task.title : chapter.title}</h1>
          {/* the counter needs every pixel of height: its note sits under the title instead of above the game */}
          {puzzle.kind === "toonbank" && <p className="m-0 mt-0.5 font-news text-[length:calc(12px*var(--ts,1))] italic leading-snug text-bone">{puzzle.intro}</p>}
        </div>
      </header>
      <div key={`${stage}-${round}`} className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pt-2.5 [mask-image:linear-gradient(transparent,#000_10px)] pb-[calc(24px+env(safe-area-inset-bottom))]">
        {puzzle.kind !== "toonbank" && <p className="m-0 font-news text-[length:calc(15.5px*var(--ts,1))] italic leading-snug text-bone">{puzzle.intro}</p>}
        {puzzle.kind === "words" && <WordsPuzzle pairs={puzzle.pairs} image={puzzle.image} onSolved={solve} />}
        {puzzle.kind === "acrostic" && <AcrosticPuzzle puzzle={puzzle} onSolved={solve} />}
        {puzzle.kind === "stars" && <StarsPuzzle onSolved={solve} />}
        {puzzle.kind === "coupons" && <CouponsPuzzle puzzle={puzzle} onSolved={solve} />}
        {puzzle.kind === "bureau" && <BureauPuzzle onSolved={score} />}
        {puzzle.kind === "rooms" && <RoomsPuzzle onSolved={score} />}
        {puzzle.kind === "toonbank" && <ToonbankPuzzle onSolved={score} />}
        {puzzle.kind === "kaartje" && <KaartjePuzzle onSolved={solve} />}
        {puzzle.kind === "ruil" && <RuilPuzzle onSolved={score} />}
        {puzzle.kind === "zeil" && <ZeilPuzzle onSolved={score} />}
        {solved && (
          <Reveal delay={0.4} className="mt-auto flex flex-col gap-3 pt-2">
            {puzzle.kind === "rooms" && puzzle.doneImage && <img src={puzzle.doneImage.src} alt={puzzle.doneImage.alt} className="-mx-5 h-[200px] max-w-none object-cover" style={{ width: "calc(100% + 2.5rem)" }} />}
            <p className="m-0 border-l-2 border-ochre pl-3 font-news text-[length:calc(16px*var(--ts,1))] leading-snug">{puzzle.done}</p>
            {got && <Earned id={chapterId} got={got} />}
            <button
              type="button"
              onClick={() => {
                sfx.paper();
                if (stage === "warmup") {
                  setStage("main");
                  setSolved(false);
                } else advance();
              }}
              className="flex h-[54px] items-center justify-between bg-ochre px-[18px] font-label text-[length:calc(14px*var(--ts,1))] font-bold tracking-[0.17em] text-slate"
            >
              VERDER
              <Arrow color="#14181d" />
            </button>
            {got && got < 3 && (
              <button type="button" onClick={again} className="h-12 border border-parchment/45 px-[18px] text-left font-label text-[length:calc(13px*var(--ts,1))] font-bold tracking-[0.17em]">
                NOG EEN KEER
              </button>
            )}
          </Reveal>
        )}
      </div>
    </div>
  );
}
