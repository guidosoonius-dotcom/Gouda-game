"use client";

import { heroText } from "@/game/hero";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TUNING } from "@/game/tuning";
import { packingStars } from "@/game/stars";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/sound";
import { Earned } from "@/components/ui/Earned";
import { Arrow, Back } from "@/components/ui/icons";
import { Crate, CRATE_FRAME } from "./Crate";
import { GlassPanel } from "./GlassPanel";
import { LEVELS, dims } from "./levels";
import { usePacking } from "./usePacking";

const MAX = TUNING.packing.rumblesBeforeHelp;

function willemSays(phase: string, rumbles: number, moves: number, helped: boolean, levelIndex: number): string {
  if (phase === "done") return helped ? "‘Geeft niks. Het glas is heel, daar gaat het om.’" : "‘Netjes. Daar kan geen strohalm meer bij.’";
  if (phase === "helping") return "‘Laat mij maar, {jongen|meisje}. De vloer trilt te hard.’";
  if (phase === "lid") return "‘Die is dicht.’";
  if (rumbles === 2) return "‘Weer een. Het komt dichterbij, lijkt het.’";
  if (rumbles === 1) return "‘Dat was Rotterdam. Doorwerken.’";
  if (moves === 0 && levelIndex === 0) return "‘Sleep een paneel in het stro. Tik erop om het te draaien.’";
  if (levelIndex === 1 && moves < 6) return "‘Deze kist is groter. Begin met de grote stukken.’";
  return "‘Rand tegen rand. Glas dat kan schuiven, breekt.’";
}

export function PackingGame() {
  const { finishTask, advance, go, scoreGame } = useGameStore();
  const flags = useGameStore((s) => s.flags);
  const stage = useRef<HTMLDivElement>(null);
  const crate = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 390, h: 844 });
  const maxCols = Math.max(...LEVELS.map((l) => l.cols));
  const maxRows = Math.max(...LEVELS.map((l) => l.rows));
  // a phone on its side: the tray beside the crate instead of under it
  const low = size.h < 480;
  // header, tray and Willem need about 380 px; the crate gets the rest, also on a small phone
  const [roomW, roomH] = low ? [size.w * 0.62, size.h - 190] : [size.w - 44, size.h - 380];
  const cell = Math.floor(Math.min((roomW - CRATE_FRAME * 2) / maxCols, (roomH - CRATE_FRAME * 2) / maxRows, 66));
  const trayCell = Math.round(cell * (size.h < 700 ? 0.56 : 0.5));
  const g = usePacking(cell, stage, crate);
  const dragged = g.pieces.find((p) => p.id === g.dragId);

  useLayoutEffect(() => {
    const el = stage.current!;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Shake the room on every shock wave (visual twin of the rumble sound).
  const [shaking, setShaking] = useState(false);
  useEffect(() => {
    if (g.rumbles === 0) return;
    setShaking(true);
    const id = window.setTimeout(() => setShaking(false), 1000);
    return () => window.clearTimeout(id);
  }, [g.rumbles]);

  const got = packingStars(g.helped, g.rumbles);
  const finish = () => {
    sfx.paper();
    finishTask("ch1.task", g.helped ? "willem" : "alleen");
    scoreGame(1, got);
    advance();
  };

  return (
    <div ref={stage} className="absolute inset-0 touch-none overflow-hidden bg-dusk text-parchment">
      <div className="absolute -inset-6 bg-cover bg-center opacity-55 blur-[14px]" style={{ backgroundImage: "url(/img/scenes/kisten.webp)" }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 90% 60% at 50% 42%, rgba(14,17,20,.35), rgba(14,17,20,.92) 100%)" }} />

      <div className={`absolute inset-0 flex flex-col ${shaking ? "anim-tremble" : ""}`}>
        <header className="flex items-start justify-between gap-3 px-5 pt-[max(46px,env(safe-area-inset-top))]">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Terug naar het dossier" onClick={() => go("dossier")} className="flex h-11 w-11 flex-none items-center justify-center border border-parchment/35 bg-dusk/70">
              <Back color="#ede6d6" />
            </button>
            <div className="flex flex-col gap-1">
              <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">
                Kist {g.levelIndex + 1} van {LEVELS.length}
              </span>
              <span className="font-fell text-[length:calc(24px*var(--ts,1))] leading-none [@media(max-width:374px)]:text-[length:calc(20px*var(--ts,1))]">Paneel voor paneel</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5" role="img" aria-label={`Schokgolven: ${g.rumbles} van ${MAX}`}>
            <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Schokgolven</span>
            <div className="flex gap-1.5">
              {Array.from({ length: MAX }, (_, i) => (
                <span key={i} className={`h-3 w-3 rotate-45 border transition-colors duration-500 ${i < g.rumbles ? "border-alarm bg-alarm" : "border-parchment/50"}`} />
              ))}
            </div>
            <div className="h-0.5 w-[62px] bg-parchment/20">
              <div className="h-full bg-ochre transition-[width] duration-300 ease-linear" style={{ width: `${(g.phase === "play" ? g.toNext : 0) * 100}%` }} />
            </div>
          </div>
        </header>

        <div className={`flex flex-1 ${low ? "px-3" : "flex-col"}`}>
          <div className={`flex items-center justify-center ${low ? "flex-none" : "flex-1"}`}>
            <AnimatePresence mode="wait">
              <motion.div key={g.levelIndex} initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -80, opacity: 0 }} transition={{ duration: 0.45 }}>
                <Crate ref={crate} level={g.level} pieces={g.pieces} cell={cell} dragId={g.dragId} hover={g.hover} closed={g.phase === "lid" || g.phase === "done"} onGrab={g.grab} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className={`flex flex-wrap content-center items-center justify-center gap-x-3 gap-y-2.5 ${low ? "flex-1 pl-3" : "min-h-[176px] px-5"}`}>
            {g.phase !== "done" &&
              g.pieces.map((p) => {
                const d = dims(p);
                const away = p.at !== null || p.id === g.dragId;
                return (
                  <div
                    key={`${g.levelIndex}-${p.id}`}
                    onPointerDown={away ? undefined : (e) => g.grab(e, p)}
                    // a small pane is still easy to pick up: the finger may land just beside it
                    className="relative touch-none before:absolute before:-inset-2.5 before:content-['']"
                    data-piece={p.id}
                    data-rot={p.rot ? 1 : 0}
                    style={{ width: d.w * trayCell, height: d.h * trayCell, outline: away ? "1.5px dashed rgba(237,230,214,.22)" : undefined }}
                  >
                    {!away && <GlassPanel id={`${g.level.crate}-${p.id}`} w={p.w} h={p.h} rot={p.rot} palette={p.palette} cell={trayCell} />}
                  </div>
                );
              })}
            {g.phase === "done" && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full">
                <Earned id={1} got={got} />
              </motion.div>
            )}
            {g.phase === "done" && (
              <motion.button
                type="button"
                onClick={finish}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex min-h-[54px] w-full items-center justify-between gap-3 bg-ochre px-[18px] py-2 text-left font-label text-[length:calc(14px*var(--ts,1))] font-bold tracking-[0.17em] text-slate"
              >
                DE KISTEN ZIJN DICHT
                <Arrow color="#14181d" />
              </motion.button>
            )}
          </div>
        </div>

        <div className="flex min-h-[86px] items-start gap-3 px-5 pb-[calc(20px+env(safe-area-inset-bottom))]">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full border-[1.5px] border-ochre bg-[#2a2f35] font-fell text-[length:calc(18px*var(--ts,1))] text-ochre">W</span>
          <div className="flex flex-col gap-1">
            <span className="label text-[length:calc(11px*var(--ts,1))] text-ochre">Willem</span>
            <AnimatePresence mode="wait">
              <motion.p
                key={willemSays(g.phase, g.rumbles, g.moves, g.helped, g.levelIndex)}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="m-0 font-news text-[length:calc(16px*var(--ts,1))] italic leading-[1.35]"
              >
                {heroText(willemSays(g.phase, g.rumbles, g.moves, g.helped, g.levelIndex), flags)}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Dust shaken loose by the shock wave */}
      {shaking &&
        Array.from({ length: 9 }, (_, i) => (
          <span
            key={`${g.rumbles}-${i}`}
            className="pointer-events-none absolute h-1 w-1 rounded-full bg-[#d8d0be]"
            style={{ left: `${8 + i * 10.5}%`, top: `${14 + ((i * 37) % 30)}%`, animation: `dust 1s ${i * 0.06}s ease-in both` }}
          />
        ))}

      {/* The panel under the finger */}
      {dragged && (
        <div ref={g.float} className="pointer-events-none absolute left-0 top-0 z-10 will-change-transform">
          <GlassPanel id={`${g.level.crate}-${dragged.id}`} w={dragged.w} h={dragged.h} rot={dragged.rot} palette={dragged.palette} cell={cell} lifted />
        </div>
      )}
    </div>
  );
}
