"use client";

import { useState } from "react";
import { heroOf } from "@/game/hero";
import { motion } from "motion/react";
import { verdict } from "@/components/canal/quality";
import { useGameStore, type Settings } from "@/store/useGameStore";
import { canBuzz } from "@/lib/buzz";
import { TextSize } from "./TextSize";

const t = (px: number) => `text-[length:calc(${px}px*var(--ts,1))]`;

function Switch({ label, note, on, onChange }: { label: string; note: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex min-h-12 w-full items-start justify-between gap-4 py-1 text-left">
      <span className="flex flex-col gap-0.5">
        <span className="font-news text-[length:calc(16px*var(--ts,1))] leading-tight">{label}</span>
        <span className="font-news text-[length:calc(13.5px*var(--ts,1))] leading-snug text-ash">{note}</span>
      </span>
      <span aria-hidden="true" className={`mt-0.5 flex h-7 w-12 flex-none items-center border p-0.5 transition-colors ${on ? "justify-end border-ochre bg-ochre" : "justify-start border-parchment/40"}`}>
        <span className={`h-5 w-5 ${on ? "bg-slate" : "bg-parchment/60"}`} />
      </span>
    </button>
  );
}

/** One of a few: the buttons stand next to each other as long as the text fits. */
function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={`h-11 min-w-fit flex-1 px-2 font-label ${t(13)} font-bold tracking-[0.12em] ${value === v ? "bg-ochre text-slate" : "border border-rule text-parchment"}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

const HERO = [["jongen", "EEN JONGEN"], ["meisje", "EEN MEISJE"]] as const;
const EXTRA = [["auto", "AUTOMATISCH"], ["on", "AAN"], ["off", "UIT"]] as const;
/** What came of "automatisch" on this phone (`verdict`). */
const VERDICT = {
  0: "Op deze telefoon loopt het spel zonder deze extra's soepeler, dus staan ze uit.",
  1: "Op deze telefoon staat de gloed aan. Echte spiegelingen maken het spel te traag.",
  2: "Op deze telefoon staan ze allebei aan.",
  glow: "Op deze telefoon staat de gloed aan.",
} as const;

/** The extras for fast phones (`TUNING.gfx.extra`), and what the game itself thinks of this phone. */
function Extras() {
  const { extra, hifi } = useGameStore((s) => s.settings);
  const set = useGameStore((s) => s.setSetting);
  const [found] = useState(verdict);
  const auto = !hifi ? "Nu uit, omdat hoge beeldkwaliteit uit staat." : found === null ? "Bij het eerste 3D-spel merkt het spel zelf of je telefoon dit aankan." : VERDICT[found];
  return (
    <div className="flex flex-col gap-2 pt-2">
      <span className={`font-news ${t(16)} leading-tight`}>Gloed en echte spiegelingen</span>
      <Choice label="Gloed en echte spiegelingen" value={extra} options={EXTRA} onChange={(v) => set("extra", v)} />
      <span className={`font-news ${t(13.5)} leading-snug text-ash`}>
        Lampen en vuur gloeien, en in water en plassen spiegelt wat er echt staat en beweegt. Alleen voor snelle telefoons, en het kost meer batterij.
        {extra === "auto" && ` ${auto}`}
      </span>
    </div>
  );
}

type Switches = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];

/**
 * Every setting in one place, reachable from the title screen, the satchel and the pause menu:
 * text size, sound, motion, and two ways to make the minigames easier to play.
 */
export function SettingsSheet({ onClose }: { onClose: () => void }) {
  const settings = useGameStore((s) => s.settings);
  const set = useGameStore((s) => s.setSetting);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const flip = (key: Switches) => (v: boolean) => set(key, v);
  const hero = useGameStore((s) => heroOf(s.flags));
  const setHero = useGameStore((s) => s.setHero);

  return (
    <motion.div
      className="absolute inset-0 z-40 flex flex-col justify-end bg-black/60"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => (e.stopPropagation(), onClose())}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label="Instellingen"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className="flex max-h-[90%] flex-col bg-[#15191d] text-parchment shadow-[0_-20px_60px_rgba(0,0,0,.7)]"
      >
        <header className="flex items-end justify-between border-b border-rule px-5 pb-3 pt-5">
          <h2 className={`m-0 font-fell ${t(30)} font-normal leading-none`}>Instellingen</h2>
          <button type="button" autoFocus onClick={onClose} className={`label h-11 px-1 ${t(11)} text-ochre`}>
            Sluit
          </button>
        </header>
        <div className="flex flex-col gap-5 overflow-y-auto px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-4">
          <section className="flex flex-col gap-2">
            <span className={`label ${t(11)} text-bone`}>Jij</span>
            <Choice label="Jij bent" value={hero} options={HERO} onChange={setHero} />
            <span className={`font-news ${t(13.5)} text-ash`}>Een paar krantenkoppen en de brieven van je broer passen zich aan.</span>
          </section>
          <section className="flex flex-col gap-2 border-t border-rule pt-4">
            <span className={`label ${t(11)} text-bone`}>Lezen</span>
            <TextSize />
            <span className={`font-news ${t(13.5)} text-ash`}>Knijpen om te zoomen werkt ook, behalve in de 3D-scènes.</span>
          </section>
          <section className="flex flex-col gap-1 border-t border-rule pt-4">
            <span className={`label ${t(11)} text-bone`}>Geluid</span>
            <Switch label="Geluid" note="Alle geluid van het spel." on={!muted} onChange={toggleMute} />
            <Switch label="Muziek" note="Muziek per plek, gespannener als het gevaarlijk wordt." on={settings.music} onChange={flip("music")} />
            <Switch label="Achtergrondgeluid" note="Water, wind, vuur en rollende wielen. Effecten blijven aan." on={settings.ambience} onChange={flip("ambience")} />
          </section>
          <section className="flex flex-col gap-1 border-t border-rule pt-4">
            <span className={`label ${t(11)} text-bone`}>Beweging</span>
            <Switch label="Minder beweging" note="Geen bewegende beelden, schuddende camera of typmachine-tekst. Staat je telefoon al op minder beweging, dan volgt het spel die." on={settings.still} onChange={flip("still")} />
            {canBuzz() && <Switch label="Trillen" note="Je telefoon trilt kort mee bij een klap, een kuil of een fluit." on={settings.buzz} onChange={flip("buzz")} />}
          </section>
          <section className="flex flex-col gap-1 border-t border-rule pt-4">
            <span className={`label ${t(11)} text-bone`}>Beeld</span>
            <Switch label="Hoge beeldkwaliteit" note="Echte baksteen, pannen en keien met reliëf, en scherpere schaduwen. Zet hem uit als de 3D-scènes haperen of je telefoon warm wordt." on={settings.hifi} onChange={flip("hifi")} />
            <Extras />
          </section>
          <section className="flex flex-col gap-1 border-t border-rule pt-4">
            <span className={`label ${t(11)} text-bone`}>Spelen</span>
            <Switch label="Hulpmodus" note="Meer tijd, tragere zoeklichten, ruimere sprongen en minder bommen. Het verhaal blijft hetzelfde." on={settings.assist} onChange={flip("assist")} />
            <Switch label="Spelen met één knop" note="Vasthouden en loslaten is genoeg: geen slepen op de daken en op de bok, en een knop Stil of Rem in de boot en op de fiets." on={settings.oneButton} onChange={flip("oneButton")} />
          </section>
        </div>
      </motion.section>
    </motion.div>
  );
}
