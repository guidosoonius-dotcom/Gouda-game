"use client";

import { TUNING } from "@/game/tuning";
import { clockOf, type RoofHudState } from "./words";

const T = TUNING.rooftop;
const EAR = "M8 12.5c0 1.6-1 2.5-2.3 2.5-1.6 0-1.9-1.5-2.3-2.8C2.9 10.7 2 9.8 2 7.2 2 4 4.3 2 7.2 2S12 4.2 12 7c0 3-4 3.4-4 5.5M5 7c0-1.3.9-2.2 2.2-2.2S9.3 5.6 9.3 6.9";
const EYE = "M1 8s2.6-4.6 7-4.6S15 8 15 8s-2.6 4.6-7 4.6S1 8 1 8ZM8 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z";
const BOOT = "M4 1.5h4.5v7l4 2c.9.5 1.3 1.2 1.3 2.5v1H4zM4 11.5h9.5";

function Icon({ d }: { d: string }) {
  return (
    <svg width="17" height="17" viewBox="0 0 16 16" aria-hidden="true" className="flex-none">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/** How much of it there is (0 to 1), and the mark above which it goes wrong. */
function Meter({ icon, label, value, mark, hot }: { icon: string; label: string; value: number; mark?: number; hot: boolean }) {
  const now = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className={`flex min-w-0 flex-1 items-center gap-2 border-l-2 bg-night/65 px-2 py-1.5 ${hot ? "border-alarm text-[#f2c1b8]" : "border-parchment/30 text-parchment"}`} role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={now}>
      <Icon d={icon} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="label text-[length:calc(11px*var(--ts,1))] leading-none">{label}</span>
        <span className="relative block h-[5px] bg-parchment/20">
          <span className={`block h-full transition-[width] duration-100 ${hot ? "bg-alarm" : "bg-ochre"}`} style={{ width: `${now}%` }} />
          {mark !== undefined && <span className="absolute -inset-y-[3px] w-[2px] bg-parchment" style={{ left: `${mark * 100}%` }} />}
        </span>
      </span>
    </div>
  );
}

const BOOTS = { ver: "", lopen: "Laarzen onder je", stil: "De laarzen staan stil", lamp: "Een zaklamp" } as const;

/** DOM overlay of the run: the clock to curfew, how loud you are, how far the guard is, the boots below, and one line of text. */
export function RoofHud({ hud, oneButton, onHold }: { hud: RoofHudState; oneButton: boolean; onHold: (on: boolean) => void }) {
  const left = Math.min(1, hud.timeLeft / T.time);
  const urgent = hud.raid || hud.timeLeft < 20;
  const fear = hud.hide > 0 ? 1 : hud.seen;
  return (
    <div className="pointer-events-none absolute inset-0 font-label text-parchment" style={{ textShadow: "0 1px 2px rgba(10,13,17,.9), 0 0 8px rgba(10,13,17,.7)" }}>
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-night/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-night/85 via-night/45 to-transparent" />
      {/* the heart in your throat: the picture closes in while somebody looks your way */}
      <div aria-hidden="true" className="absolute inset-0 transition-opacity duration-200" style={{ opacity: fear }}>
        <div className="anim-heart absolute inset-0" style={{ background: "radial-gradient(ellipse 78% 62% at 50% 52%, rgba(60,8,4,0) 42%, rgba(70,10,4,.34) 74%, rgba(40,4,2,.72) 100%)" }} />
      </div>

      <div className="absolute inset-x-4 top-[max(30px,env(safe-area-inset-top))] flex items-end justify-between">
        <div className="flex flex-col gap-1">
          <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">{hud.raid ? "De overvalwagen rijdt" : "Spertijd om acht uur"}</span>
          <span className={`font-fell text-[length:calc(34px*var(--ts,1))] leading-none ${urgent ? "text-[#f2c1b8]" : ""}`}>{clockOf(hud.timeLeft)}</span>
        </div>
        <div className="flex flex-col items-end gap-1.5 pb-1" role="img" aria-label={`${hud.caught} van de ${T.maxCaught} keer gezien`}>
          <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Gezien</span>
          <span className="flex gap-1.5">
            {Array.from({ length: T.maxCaught }, (_, i) => (
              <span key={i} className={`h-3 w-3 rounded-full border ${i < hud.caught ? "border-alarm bg-alarm" : "border-parchment/60"}`} />
            ))}
          </span>
        </div>
      </div>
      <div className="absolute inset-x-4 top-[calc(max(30px,env(safe-area-inset-top))+54px*var(--ts,1)+4px)] flex flex-col gap-2">
        <div className="h-[3px] bg-parchment/20" role="img" aria-label={`Nog ${Math.ceil(hud.timeLeft)} seconden`}>
          <div className={`h-full ${urgent ? "bg-alarm" : "bg-ochre"}`} style={{ width: `${left * 100}%` }} />
        </div>
        <div className="flex gap-2" style={{ textShadow: "none" }}>
          <Meter icon={EAR} label="Geluid" value={hud.noise} mark={T.noise.heard} hot={hud.noise > T.noise.heard} />
          <Meter icon={EYE} label={hud.hide > 0 ? "Gezien!" : hud.lit ? "Licht op je" : "Donker"} value={fear} hot={hud.lit || hud.hide > 0} />
        </div>
        {hud.boots !== "ver" && (
          <div className={`flex w-fit items-center gap-2 border-l-2 bg-night/65 px-2 py-1.5 ${hud.boots === "lopen" ? "border-parchment/30" : "border-alarm text-[#f2c1b8]"}`} style={{ textShadow: "none" }}>
            <Icon d={BOOT} />
            <span className="label text-[length:calc(11px*var(--ts,1))] leading-none">{BOOTS[hud.boots]}</span>
          </div>
        )}
      </div>

      {hud.hide > T.seen.grace - 1.3 && (
        <span className="absolute left-1/2 top-[33%] -translate-x-1/2 -rotate-6 border-[3px] border-alarm bg-night/70 px-4 py-1 font-stamp text-[length:calc(30px*var(--ts,1))] tracking-[0.2em] text-[#e0685f]" aria-hidden="true">
          GEZIEN
        </span>
      )}

      <p role="status" className={`absolute inset-x-8 m-0 text-balance text-center font-fell text-[length:calc(17px*var(--ts,1))] italic leading-snug tracking-normal ${oneButton ? "bottom-[calc(140px+env(safe-area-inset-bottom))]" : "bottom-[calc(34px+env(safe-area-inset-bottom))]"}`}>{hud.line}</p>

      {oneButton && (
        <button
          type="button"
          aria-label="Houd vast om te gaan, laat los om weg te duiken"
          onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), onHold(true))}
          onPointerUp={() => onHold(false)}
          onPointerCancel={() => onHold(false)}
          onKeyDown={(e) => (e.key === " " || e.key === "Enter") && (e.preventDefault(), onHold(true))}
          onKeyUp={() => onHold(false)}
          onContextMenu={(e) => e.preventDefault()}
          className="pointer-events-auto absolute inset-x-5 bottom-[calc(22px+env(safe-area-inset-bottom))] flex h-[104px] touch-none select-none flex-col items-center justify-center gap-1 border border-parchment/40 bg-night/50 active:border-ochre active:bg-ochre/20"
          style={{ textShadow: "none" }}
        >
          <span className="label text-[length:calc(13px*var(--ts,1))] tracking-[0.2em]">Houd vast om te gaan</span>
          <span className="font-fell text-[length:calc(15px*var(--ts,1))] italic tracking-normal text-bone">laat los om weg te duiken</span>
        </button>
      )}
    </div>
  );
}
