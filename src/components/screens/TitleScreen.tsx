"use client";

import { useGameStore, type Mode } from "@/store/useGameStore";
import { sfx, unlockAudio } from "@/lib/sound";
import { Arrow, Headphones } from "@/components/ui/icons";
import { InstallHint } from "@/components/ui/PwaSetup";
import { SettingsSheet } from "@/components/ui/SettingsSheet";
import { AboutSheet } from "@/components/ui/AboutSheet";
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { CHAPTERS } from "@/data/chapters";
import { createContext, useContext } from "react";
import { HERO_FLAG } from "@/game/hero";
import { HeroSheet } from "@/components/ui/HeroSheet";
import { IntroSheet } from "@/components/ui/IntroSheet";

/** The first time a game starts, the title screen asks boy or girl, then explains, before the map opens. */
const AskHero = createContext<(mode: Mode) => void>(() => {});
const useAskHero = () => useContext(AskHero);

function ModeButton({
  mode,
  title,
  sub,
  primary,
  onPress,
}: {
  mode?: Mode;
  title: string;
  sub: string;
  primary?: boolean;
  /** Instead of starting a game mode (the city walk). */
  onPress?: () => void;
}) {
  const ask = useAskHero();
  return (
    <button
      type="button"
      onClick={() => {
        unlockAudio();
        sfx.paper();
        if (onPress) onPress();
        else if (mode) ask(mode);
      }}
      className={`flex min-h-16 items-center justify-between px-[18px] text-left transition-transform active:translate-x-1 ${
        primary ? "bg-ochre text-slate" : "border border-parchment/45 bg-night/35 text-parchment"
      }`}
    >
      <span className="flex flex-col gap-[3px]">
        <span className="label text-[length:calc(15px*var(--ts,1))] tracking-[0.16em]">{title}</span>
        <span
          className={`font-label text-[length:calc(12.5px*var(--ts,1))] font-medium tracking-wide ${primary ? "text-[#3a2e14]" : "text-[#a9a396]"}`}
        >
          {sub}
        </span>
      </span>
      <Arrow color={primary ? "#14181d" : "#ede6d6"} />
    </button>
  );
}

export function TitleScreen() {
  const completed = useGameStore((s) => s.completed);
  const hasProgress = completed.length > 0;
  // where "Ga verder" goes: the next evening, the epilogue, or nothing left to do
  const next = CHAPTERS.find((c) => !completed.includes(c.id));
  const resume = next ? `Verder met: ${next.title}` : completed.includes(6) ? "Alles gelezen. Lees terug in je koerierstas." : "Verder met: de epiloog op de Markt";
  const mode = useGameStore((s) => s.mode);
  const startWalk = useGameStore((s) => s.startWalk);
  const walked = useGameStore((s) => s.walkSeen.length > 0);
  const [about, setAbout] = useState(false);
  const [settings, setSettings] = useState(false);
  const [asking, setAsking] = useState<Mode | null>(null);
  const setHero = useGameStore((s) => s.setHero);
  const start = useGameStore((s) => s.start);
  const hasHero = useGameStore((s) => !!s.flags[HERO_FLAG]);
  const intro = useGameStore((s) => s.intro);
  const seeIntro = useGameStore((s) => s.seeIntro);
  const [explain, setExplain] = useState<Mode | null>(null);
  const [reread, setReread] = useState(false);
  // boy or girl first, then "Zo werkt het" once, then the map (and the prologue over it)
  const begin = (m: Mode) => (!hasHero ? setAsking(m) : !intro ? setExplain(m) : start(m));

  return (
    <AskHero.Provider value={begin}>
    <div className="absolute inset-0 overflow-clip bg-night text-parchment">
      <div
        className="anim-kenburns absolute -inset-5 bg-cover"
        style={{ backgroundImage: "url(/img/scenes/daken.webp)", backgroundPosition: "50% 20%" }}
      />
      <div
        className="anim-sweep absolute left-10 top-[18%] h-[120px] w-[520px] mix-blend-screen blur-[10px]"
        style={{
          background:
            "linear-gradient(90deg, rgba(255,226,150,.34), rgba(255,226,150,.08) 55%, rgba(255,226,150,0))",
          clipPath: "polygon(0 46%, 100% 0, 100% 100%, 0 54%)",
        }}
      />
      <div
        className="anim-fog absolute -left-20 top-[36%] h-[220px] w-[560px] blur-[10px]"
        style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(150,165,180,.28), rgba(150,165,180,0) 70%)" }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(10,13,17,.82) 0%, rgba(10,13,17,0) 22%, rgba(10,13,17,0) 38%, rgba(10,13,17,.86) 60%, #0a0d11 80%)",
        }}
      />

      {/* hangs at the bottom; on a small phone with large text it is taller than the screen, and scrolls */}
      <div className="absolute inset-0 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none]">
      <div className="flex min-h-full flex-col px-6 pb-[max(30px,env(safe-area-inset-bottom))] pt-[max(54px,env(safe-area-inset-top))]">
      <div className="mb-auto flex flex-none items-center gap-3">
        <span className="label text-[length:calc(11px*var(--ts,1))] tracking-[0.27em] text-bone">Zes dagen in Gouda</span>
        <span className="h-px flex-1 bg-bone/40" />
        <span className="label text-[length:calc(11px*var(--ts,1))] tracking-[0.27em] text-bone">1940—1945</span>
      </div>

      <div className="relative isolate mt-9 flex flex-none flex-col gap-[22px] [@media(max-height:700px)]:gap-4">
        {/* belongs to the text, not to the picture: the words stay readable however high they reach */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-6 -bottom-10 -top-14 -z-10"
          style={{ background: "linear-gradient(180deg, rgba(10,13,17,0) 0%, rgba(10,13,17,.55) 18%, rgba(10,13,17,.86) 42%, #0a0d11 70%)" }}
        />
        <h1 className="m-0 flex flex-col font-normal">
          <span className="font-fell text-[length:calc(76px*var(--ts,1))] leading-[0.86] [@media(max-height:700px)]:text-[length:calc(58px*var(--ts,1))] tracking-[-1.5px]">Koerier</span>
          <span className="pl-1 font-fell text-[length:calc(36px*var(--ts,1))] italic leading-[1.1] [@media(max-height:700px)]:text-[length:calc(28px*var(--ts,1))] text-ochre">aan de Gouwe</span>
        </h1>
        <p className="m-0 max-w-[310px] font-type text-[length:calc(15px*var(--ts,1))] leading-[1.55] text-[#d8d0be]">
          Gouda, mei 1940. De grond trilt, het glas moet weg, en iemand vraagt je om een papier dat je maar één keer
          kunt geven.
          <span className="anim-caret text-ochre">▍</span>
        </p>

        <div className="flex flex-col gap-2.5">
          <ModeButton
            mode="location"
            title={hasProgress && mode === "location" ? "Ga verder op locatie" : "Speel op locatie"}
            sub={hasProgress && mode === "location" ? resume : "Speel het verhaal ter plekke in de binnenstad"}
            primary={!hasProgress || mode === "location"}
          />
          <ModeButton
            mode="home"
            title={hasProgress && mode === "home" ? "Ga verder thuis" : "Speel thuis"}
            sub={hasProgress && mode === "home" ? resume : "Met de kaart, de beelden en een koptelefoon"}
            primary={hasProgress && mode === "home"}
          />
          <ModeButton
            title={walked ? "Ga verder met de wandeling" : "Stadswandeling"}
            sub="Zonder spellen: de plekken, de beelden en de krant"
            onPress={startWalk}
          />
        </div>

        <InstallHint />

        <div className="flex flex-col gap-1 font-label text-[length:calc(11px*var(--ts,1))] font-semibold tracking-[0.15em] text-ash">
          <span className="flex items-center gap-2">
            <Headphones color="#8f989f" />
            KOPTELEFOON AANBEVOLEN · 12+
          </span>
          <span className="flex flex-wrap items-center gap-x-5">
            <button type="button" onClick={() => setSettings(true)} className="min-h-11 py-3 tracking-[0.15em] underline decoration-dotted underline-offset-4">
              INSTELLINGEN
            </button>
            <button type="button" onClick={() => setReread(true)} className="min-h-11 py-3 tracking-[0.15em] underline decoration-dotted underline-offset-4">
              ZO WERKT HET
            </button>
            <button type="button" onClick={() => setAbout(true)} className="min-h-11 py-3 tracking-[0.15em] underline decoration-dotted underline-offset-4">
              OVER DIT SPEL
            </button>
          </span>
        </div>
      </div>
      </div>
      </div>
      <AnimatePresence>{about && <AboutSheet onClose={() => setAbout(false)} />}</AnimatePresence>
      <AnimatePresence>{settings && <SettingsSheet onClose={() => setSettings(false)} />}</AnimatePresence>
      <AnimatePresence>{reread && <IntroSheet onDone={() => setReread(false)} />}</AnimatePresence>
      <AnimatePresence>
        {explain && (
          <IntroSheet
            first
            onDone={() => {
              seeIntro();
              start(explain);
              setExplain(null);
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {asking && (
          <HeroSheet
            onClose={() => setAsking(null)}
            onPick={(h) => {
              setHero(h);
              if (intro) start(asking);
              else setExplain(asking);
              setAsking(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
    </AskHero.Provider>
  );
}
