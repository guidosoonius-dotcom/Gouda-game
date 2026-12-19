"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Arrow, Mark, Satchel } from "./icons";
import { sfx } from "@/lib/sound";

/** One step of the explanation: a sign on the left, a heading and a few lines. */
function Step({ sign, title, color = "text-parchment", children }: { sign: ReactNode; title: string; color?: string; children: ReactNode }) {
  return (
    <section className="flex gap-4 border-b border-rule py-[18px] last:border-b-0">
      <div className="flex w-11 flex-none flex-col items-center gap-2 pt-0.5" aria-hidden="true">
        {sign}
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <h2 className={`label m-0 text-[length:calc(13px*var(--ts,1))] tracking-[0.16em] ${color}`}>{title}</h2>
        {children}
      </div>
    </section>
  );
}

const P = ({ children }: { children: ReactNode }) => <p className="m-0 font-news text-[length:calc(15.5px*var(--ts,1))] leading-[1.45]">{children}</p>;

const Seal = ({ children }: { children: ReactNode }) => (
  <svg width="32" height="32" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="13" fill="#9e2a2b" />
    <circle cx="16" cy="16" r="9.5" fill="none" stroke="#f3d6c4" strokeWidth="1" opacity=".6" />
    {children}
  </svg>
);

/**
 * "Zo werkt het": once after the boy or girl choice, before the prologue, and later from the menu.
 * `first`: the button opens the satchel (the prologue); otherwise it goes back.
 */
export function IntroSheet({ first = false, onDone }: { first?: boolean; onDone: () => void }) {
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Zo werkt het"
      className="absolute inset-0 z-40 flex flex-col bg-slate text-parchment"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="min-h-0 flex-1 overflow-y-auto">
        <header className="flex flex-col gap-2.5 border-b border-rule px-6 pb-[22px] pt-[max(48px,env(safe-area-inset-top))]">
          <span className="label text-[length:calc(11px*var(--ts,1))] tracking-[0.18em] text-bone">Voor je begint</span>
          <h1 className="m-0 font-fell text-[length:calc(40px*var(--ts,1))] font-normal italic leading-none">Zo werkt het</h1>
          <p className="m-0 mt-1 font-news text-[length:calc(16.5px*var(--ts,1))] italic leading-[1.4] text-bone">
            Je maakt een werkstuk over een gewone Gouwenaar in de oorlog. Je docent geeft je een oude leren tas, met een kaart van vijf adressen erin. Op elk adres speel je één avond uit 1940–1945.
          </p>
        </header>
        <div className="flex flex-col px-6 pt-2">
          <Step title="OP LOCATIE OF THUIS" sign={<Seal><text x="16" y="20.5" textAnchor="middle" fontFamily="var(--font-fell)" fontSize="13" fill="#f3d6c4">1</text></Seal>}>
            <P>Op locatie loop je naar het echte adres in Gouda en speel je daar. Thuis speel je alles waar je maar bent. Je kunt altijd wisselen, bovenaan de kaart.</P>
          </Step>
          <Step
            title="DE KAART"
            sign={
              <>
                <Seal>
                  <path d="M11 16.5l3.5 3.5 6.5-7.5" fill="none" stroke="#f3d6c4" strokeWidth="1.8" />
                </Seal>
                <svg width="22" height="22" viewBox="0 0 22 22">
                  <rect x="5" y="5" width="12" height="12" transform="rotate(45 11 11)" fill="rgba(10,13,17,.8)" stroke="#e2a93a" strokeWidth="1.6" />
                </svg>
              </>
            }
          >
            <P>De rode zegels zijn de hoofdstukken: vijf avonden en een rit bij daglicht. Tik er een aan, lees het dossier en speel. De ruitjes zijn zijsporen: kortere verhalen, wanneer je wilt.</P>
          </Step>
          <Step title="SPOREN" color="text-ochre" sign={<Mark kind="sporen" size={34} />}>
            <P>Wat je nu nog in de stad kunt zien: een gevel, een glas, een plaquette. Op de kaart staan ze met dit oog. Heb je het gezien, dan kleurt het in.</P>
          </Step>
          <Step title="GEWOON LEVEN" color="text-bone" sign={<Mark kind="gewoon" size={34} />}>
            <P>Niet iedereen was held, slachtoffer of fout. Kleine verhalen over werk, de film en het ijs. Op de kaart staan ze met dit huisje.</P>
          </Step>
          <Step
            title="DE KOERIERSTAS"
            sign={
              <span className="relative flex h-[34px] w-[34px] items-center justify-center border border-[#3a434b] bg-night">
                <Satchel color="#ede6d6" size={20} />
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-wax" />
              </span>
            }
          >
            <P>Na elke avond stop je er iets in: een krant, een brief, een bonkaart. Een rood stipje betekent dat er iets nieuws in zit. Je keuzes staan er ook in.</P>
          </Step>
          <Step title="ECHT EN VERZONNEN" sign={<span className="bg-bone px-1.5 py-0.5 font-label text-[length:calc(13px*var(--ts,1))] font-bold text-slate">[?]</span>}>
            <P>Jij, het gezin aan de Gouwe en de koerier zijn verzonnen. De stad, de data en wat er gebeurde zijn echt. Tik op een feit om te zien waar het vandaan komt.</P>
            <p className="m-0 mt-1 bg-paper px-3.5 py-3 font-news text-[length:calc(15px*var(--ts,1))] leading-normal text-ink">
              Een feit dat nog wordt nagekeken, is <span className="border-b-[1.5px] border-dotted border-wax-dark">gestippeld</span>
              <span className="font-label text-[length:calc(11px*var(--ts,1))] font-bold text-wax-dark"> [?]</span>. Een foto die met AI is ingekleurd, zegt dat er zelf bij.
            </p>
          </Step>
          <Step title="JE KUNT NIET VERLIEZEN" sign={<Arrow color="#ede6d6" />}>
            <P>Lukt iets niet, dan loopt het verhaal anders. Het gaat altijd door. En op straat kijk je naar de weg, niet naar je telefoon.</P>
          </Step>
        </div>
      </div>
      <div className="flex flex-none flex-col gap-2.5 border-t border-rule bg-dusk px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-3.5">
        <button
          type="button"
          onClick={() => (sfx.paper(), onDone())}
          className="flex h-14 items-center justify-between bg-ochre px-[18px] font-label text-[length:calc(14px*var(--ts,1))] font-bold tracking-[0.17em] text-slate"
        >
          {first ? "OPEN DE TAS" : "TERUG"}
          <Arrow color="#14181d" />
        </button>
        {first && <span className="label text-center text-[length:calc(11px*var(--ts,1))] tracking-[0.12em] text-ash">Later terug te lezen in het menu</span>}
      </div>
    </motion.div>
  );
}
