"use client";

import { TUNING } from "@/game/tuning";
import { peopleTotal } from "./sim";

export interface BikeHudState {
  timeLeft: number;
  safe: number;
  behind: number;
  warning: boolean;
  /** People within reach of the bell: still waiting, or run for cover after a blast. */
  near: false | "wachten" | "schuilen";
  /** Up against a heap of rubble. */
  stuck: boolean;
  /** Left behind for good. */
  missed: number;
  searching: boolean;
  dist: number;
}

export const BIKE_HUD_START: BikeHudState = { timeLeft: TUNING.bike.time, safe: 0, behind: 0, warning: false, near: false, stuck: false, missed: 0, searching: false, dist: 150 };

function caption(h: BikeHudState): string {
  if (h.warning) return "Het fluit! Weg van het rode vlak, of rem.";
  if (h.stuck) return "Puin op straat. Stuur eromheen!";
  if (h.near === "schuilen") return "Ze liggen plat op straat. Bel ze overeind!";
  if (h.near) return "Daar staan mensen. Bel!";
  if (h.searching) return "Naar het ingestorte huis. Gerrit heeft de groep.";
  if (h.behind > 0) return "Rustig aan. Ze lopen achter je.";
  return "Bel, en wie je hoort loopt mee naar de kelder.";
}

const zone =
  "pointer-events-auto absolute -bottom-[70px] h-60 w-60 touch-none rounded-full border border-parchment/35 bg-night/45 p-0 transition-colors active:border-ochre active:bg-ochre/15";

/** DOM overlay of the bicycle run: the raid clock, who is safe, steering thumbs and the bell. */
export function BikeHud({
  hud,
  onSteer,
  onBell,
  onBrake,
}: {
  hud: BikeHudState;
  onSteer: (side: "L" | "R", down: boolean) => void;
  onBell: () => void;
  /** One-button setting: a brake button instead of holding both sides. */
  onBrake?: (down: boolean) => void;
}) {
  const m = Math.floor(hud.timeLeft / 60);
  const sec = String(Math.floor(hud.timeLeft % 60)).padStart(2, "0");
  const thumb = (side: "L" | "R") => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => (e.currentTarget.setPointerCapture(e.pointerId), onSteer(side, true)),
    onPointerUp: () => onSteer(side, false),
    onPointerCancel: () => onSteer(side, false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  return (
    <div className="pointer-events-none absolute inset-0 font-label text-parchment" style={{ textShadow: "0 1px 2px rgba(10,13,17,.9), 0 0 8px rgba(10,13,17,.7)" }}>
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-night/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-night/75 to-transparent" />

      <div className="absolute inset-x-5 top-[max(46px,env(safe-area-inset-top))] flex items-start justify-between">
        <div className="flex flex-col gap-1.5">
          <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">In de kelder</span>
          <div className="flex gap-[3px]" role="img" aria-label={`${hud.safe} van ${peopleTotal} mensen veilig, ${hud.behind} lopen achter je, ${hud.missed} achtergebleven`}>
            {Array.from({ length: peopleTotal }, (_, i) => {
              const lost = i >= peopleTotal - hud.missed;
              return (
                <span
                  key={i}
                  className={`h-3.5 w-[2.6vw] max-w-[11px] transition-colors duration-300 ${lost ? "border border-parchment/30" : ""}`}
                  style={{ background: lost ? "transparent" : i < hud.safe ? "#e2a93a" : i < hud.safe + hud.behind ? "rgba(226,169,58,.5)" : "rgba(237,230,214,.2)" }}
                />
              );
            })}
          </div>
          <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">{hud.behind > 0 ? `${hud.behind} lopen achter je` : `Nog ${Math.max(0, Math.round(hud.dist))} m`}</span>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="font-fell text-[length:calc(34px*var(--ts,1))] leading-none text-[#f2c1b8]">
            {m}:{sec}
          </span>
          <span className="label flex items-center gap-1.5 text-[length:calc(11px*var(--ts,1))] text-[#f2c1b8]">
            <span className="h-2 w-2 bg-alarm" />
            Luchtalarm
          </span>
        </div>
      </div>

      {hud.warning && (
        <span className="label absolute left-5 top-[calc(max(46px,env(safe-area-inset-top))+82px)] max-w-[calc(100%-40px)] text-balance border-l-2 border-alarm bg-night/70 px-2 py-1.5 text-[length:calc(11px*var(--ts,1))] text-[#f2c1b8]">
          Inslag op komst · blijf uit het rode vlak
        </span>
      )}

      <p className="absolute inset-x-12 bottom-[176px] m-0 text-balance text-center font-fell text-[length:calc(16px*var(--ts,1))] italic leading-snug tracking-normal">{caption(hud)}</p>

      <button type="button" aria-label="Stuur naar links" className={`${zone} -left-[70px]`} {...thumb("L")}>
        <span className="label absolute left-[92px] top-[78px] text-[length:calc(12px*var(--ts,1))] tracking-[0.2em]">Links</span>
      </button>
      <button type="button" aria-label="Stuur naar rechts" className={`${zone} -right-[70px]`} {...thumb("R")}>
        <span className="label absolute left-[80px] top-[78px] text-[length:calc(12px*var(--ts,1))] tracking-[0.2em]">Rechts</span>
      </button>
      <button
        type="button"
        aria-label="Bel"
        onPointerDown={onBell}
        className={`pointer-events-auto absolute bottom-[calc(26px+env(safe-area-inset-bottom))] left-1/2 flex h-[84px] w-[84px] -translate-x-1/2 touch-none flex-col items-center justify-center gap-1 rounded-full border-2 transition-transform active:scale-90 ${
          hud.near ? "anim-call border-ochre bg-ochre text-slate" : "border-parchment/50 bg-night/60"
        }`}
        style={{ textShadow: "none" }}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 17h14 M7 17v-5a5 5 0 0 1 10 0v5 M12 5v2 M10.5 20h3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        <span className="label text-[length:calc(11px*var(--ts,1))] tracking-[0.2em]">Bel</span>
      </button>
      {onBrake ? (
        <button
          type="button"
          aria-label="Remmen (vasthouden)"
          onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), onBrake(true))}
          onPointerUp={() => onBrake(false)}
          onPointerCancel={() => onBrake(false)}
          className="pointer-events-auto absolute bottom-[calc(118px+env(safe-area-inset-bottom))] left-1/2 flex h-11 w-24 -translate-x-1/2 touch-none items-center justify-center border border-parchment/50 bg-night/70 active:bg-ochre active:text-slate"
        >
          <span className="label text-[length:calc(12px*var(--ts,1))] tracking-[0.18em]">Rem</span>
        </button>
      ) : (
        <span className="absolute inset-x-0 bottom-[118px] text-center font-fell text-[length:calc(12.5px*var(--ts,1))] italic tracking-normal text-bone">beide vast: remmen</span>
      )}
    </div>
  );
}
