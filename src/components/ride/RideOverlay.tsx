"use client";

import { motion } from "motion/react";
import { Arrow } from "@/components/ui/icons";
import { TUNING } from "@/game/tuning";
import { Earned } from "@/components/ui/Earned";
import { rideStars } from "@/game/stars";
import type { RideHudState } from "./RideHud";
import type { RideOutcome } from "./sim";

export type RidePhase = "intro" | "play" | "ask0" | "ask1" | "control" | "counted" | "done";

const ASKS = [
  {
    lines: ["Een man met een lege handkar loopt naast het paard mee. Hij komt uit Rotterdam en is al drie dagen onderweg. Het meisje naast hem kijkt alleen naar de zakken."],
    quote: "‘Eén zak maar. U heeft er zoveel.’",
  },
  {
    lines: ["Bij een hek staat een vrouw met een lege tas. Haar enkels zijn dik van het water. Ze zegt niets en houdt het paard bij de teugel vast."],
    quote: "‘Ik heb niemand meer die voor me haalt.’",
  },
];

const ENDINGS: Record<RideOutcome, { title: string; body: string }> = {
  klopt: { title: "De zakken gaan de molen in", body: "De molenaar telt mee terwijl de zakken naar binnen gaan. Niemand vraagt iets. Zo hoort het: een saaie rit." },
  opgeschreven: { title: "De molen, met minder dan op papier", body: "Je naam staat nu in het boekje van de wachtpost. De zakken die hij hield, krijgt niemand terug. De rest gaat de molen in." },
  ingehouden: { title: "Een halve wagen bij de molen", body: "Bij de brug hield de soldaat een flink deel van de lading achter. Wat overbleef, gaat de molen in. Volgende week rijdt iemand anders." },
};

const card = "-rotate-1 bg-parchment px-5 py-4 text-ink shadow-[0_14px_30px_rgba(0,0,0,.55)]";
const primary = "flex h-[54px] items-center justify-between bg-ochre px-[18px] font-label text-[length:calc(14px*var(--ts,1))] font-bold tracking-[0.17em] text-slate";
const secondary = "flex h-12 items-center justify-between border border-parchment/45 px-[18px] font-label text-[length:calc(13px*var(--ts,1))] font-bold tracking-[0.17em] text-parchment";

/** The cards over the road: the briefing, someone asking for a sack, the count at the bridge, the end. */
export function RideOverlay({ phase, hud, result, cast, onStart, onBack, onAnswer, onRideOn, onNext }: {
  phase: RidePhase;
  hud: RideHudState;
  result: { outcome: RideOutcome; kept: number; counted: number; onCart: number; given: number; fallen: number };
  cast: string[];
  onStart: () => void;
  onBack: () => void;
  onAnswer: (give: boolean) => void;
  onRideOn: () => void;
  onNext: () => void;
}) {
  const label = phase === "intro" ? "Februari 1945 · middag" : phase === "done" ? "Bij de molen" : phase === "control" || phase === "counted" ? "De brug · controle" : "Langs de weg";
  return (
    <motion.div className="absolute inset-0 flex flex-col justify-end text-parchment" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="scrim flex flex-col gap-4 px-[22px] pb-[calc(26px+env(safe-area-inset-bottom))]">
      <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">{label}</span>
      {phase === "intro" && (
        <>
          <h1 className="m-0 font-fell text-[length:calc(32px*var(--ts,1))] font-normal leading-[1.06]">
            De rit <span className="italic text-ochre">naar de molen</span>
          </h1>
          <div className={card}>
            <ul className="m-0 flex list-none flex-col gap-2 p-0 font-type text-[length:calc(14px*var(--ts,1))] leading-[1.5]">
              <li>Sleep om te sturen, om de kuilen heen. Houd in om af te remmen: het paard is zwaar en stopt traag.</li>
              <li>Over keien en de brug stapvoets. Te hard, en de zakken schuiven tot er een valt.</li>
              <li>Bij de brug telt een soldaat de zakken. Op de vrachtbrief staan er {TUNING.ride.sacks}.</li>
              {cast.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </>
      )}
      {(phase === "ask0" || phase === "ask1") && (
        <div className={card}>
          {ASKS[phase === "ask0" ? 0 : 1].lines.map((l) => (
            <p key={l} className="m-0 font-type text-[length:calc(14.5px*var(--ts,1))] leading-[1.55]">{l}</p>
          ))}
          <p className="m-0 mt-2 font-news text-[length:calc(17px*var(--ts,1))] italic leading-[1.4]">{ASKS[phase === "ask0" ? 0 : 1].quote}</p>
          <p className="m-0 mt-2 font-type text-[length:calc(13px*var(--ts,1))] leading-[1.5] text-ink/75">Op de wagen: {hud.onCart}. Op de vrachtbrief: {hud.paper}.</p>
        </div>
      )}
      {(phase === "control" || phase === "counted") && (
        <div className={card}>
          <p className="m-0 font-type text-[length:calc(14.5px*var(--ts,1))] leading-[1.55]">
            {phase === "control"
              ? "De soldaat pakt de vrachtbrief en loopt langzaam om de wagen. Hij telt hardop."
              : result.outcome === "klopt"
                ? "Hij geeft de brief terug en tikt tegen zijn pet. De boom gaat omhoog."
                : `Het klopt niet. Hij schrijft iets in een boekje en wijst: ${result.kept} zakken blijven hier. Dan gaat de boom omhoog.`}
          </p>
          <p className="m-0 mt-2 font-type text-[length:calc(22px*var(--ts,1))] leading-none text-wax" aria-live="polite">
            {phase === "control" ? "Hij telt …" : `${hud.paper} op papier · ${result.counted} geteld`}
          </p>
        </div>
      )}
      {phase === "done" && (
        <>
          <h1 className="m-0 font-fell text-[length:calc(30px*var(--ts,1))] font-normal leading-[1.08]">{ENDINGS[result.outcome].title}</h1>
          <Earned id={7} got={rideStars(result.fallen)} />
          <div className={card}>
            <p className="m-0 font-news text-[length:calc(16.5px*var(--ts,1))] leading-[1.5]">{ENDINGS[result.outcome].body}</p>
            <p className="m-0 mt-2 font-type text-[length:calc(13px*var(--ts,1))] leading-[1.5] text-ink/75">
              In de molen: {result.onCart} zakken · weggegeven: {result.given} · gevallen: {result.fallen}
            </p>
          </div>
        </>
      )}
      <div className="flex flex-col gap-2.5">
        {phase === "intro" && (
          <>
            <button type="button" onClick={onStart} className={primary}>
              OP DE BOK <Arrow color="#14181d" />
            </button>
            <button type="button" onClick={onBack} className={secondary}>
              TERUG NAAR HET DOSSIER <Arrow color="#ede6d6" />
            </button>
          </>
        )}
        {(phase === "ask0" || phase === "ask1") && (
          <>
            <button type="button" onClick={() => onAnswer(true)} className={primary}>
              GEEF EEN ZAK <Arrow color="#14181d" />
            </button>
            <button type="button" onClick={() => onAnswer(false)} className={secondary}>
              RIJ DOOR <Arrow color="#ede6d6" />
            </button>
          </>
        )}
        {phase === "counted" && (
          <button type="button" onClick={onRideOn} className={primary}>
            RIJ VERDER <Arrow color="#14181d" />
          </button>
        )}
        {phase === "done" && (
          <>
            <button type="button" onClick={onNext} className={primary}>
              LEES DE KRANT <Arrow color="#14181d" />
            </button>
            <button type="button" onClick={onStart} className={secondary}>
              NOG EEN KEER <Arrow color="#ede6d6" />
            </button>
          </>
        )}
      </div>
      </div>
    </motion.div>
  );
}
