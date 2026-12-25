"use client";

import { TUNING } from "@/game/tuning";
import { Bell } from "@/components/ui/icons";
import { COURSE, type Cause, type Side } from "./sim";

export interface HudState {
  noise: number;
  dist: number;
  clock: string;
  bellActive: boolean;
  bellIn: number;
  hidden: boolean;
  lit: boolean;
  exposure: number;
  alerted: boolean;
  underBridge: boolean;
  z: number;
  caught: number;
  cause: Cause;
  /** In cover, and the way to the next cover is dark: Marie says "nu". */
  clear: boolean;
}

export const HUD_START: HudState = {
  noise: 0, dist: TUNING.canal.length, clock: "19:45", bellActive: false, bellIn: 13, hidden: false,
  lit: false, exposure: 0, alerted: false, underBridge: false, z: 0, caught: 0, cause: "licht", clear: false,
};

function marieSays(h: HudState): string {
  if (h.lit && !h.hidden) return "‘We liggen in het licht! Naar het riet!’";
  if (h.alerted) return h.hidden || h.underBridge ? "‘Te hard! Stil liggen, tot hij wegkijkt.’" : "‘Hij heeft ons gehoord. Snel, het riet in!’";
  if (h.hidden) return h.clear ? (h.z < COURSE.beam.alertFrom ? "‘Nu! Naar het volgende riet.’" : "‘In het riet ziet niemand ons. Onthoud dat.’") : "‘Goed zo. Wacht tot het licht voorbij is.’";
  if (h.underBridge) return "‘Onder de brug ziet hij ons niet. Even ademhalen.’";
  if (h.bellActive) return "‘De Sint-Jan slaat. Nu roeien, niemand hoort ons.’";
  if (h.z > -10) return "‘Links, rechts, om de beurt. Rustig, dan hoort niemand ons.’";
  if (h.z > -24) return "‘In het riet zijn we onzichtbaar. Onthoud dat.’";
  if (h.z > -68) return "‘Van riet naar riet, als het licht aan de overkant is.’";
  if (h.z > -126) return "‘Dit licht veegt over de hele breedte. Alleen het riet helpt.’";
  return "‘Daar is de sluis. Erachter ligt de IJssel.’";
}

function Thumb({ side, onDown, onUp }: { side: Side; onDown: (s: Side) => void; onUp: (s: Side) => void }) {
  const left = side === "L";
  return (
    <button
      type="button"
      aria-label={left ? "Roei links" : "Roei rechts"}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onDown(side);
      }}
      onPointerUp={() => onUp(side)}
      onPointerCancel={() => onUp(side)}
      onContextMenu={(e) => e.preventDefault()}
      className={`absolute -bottom-[70px] h-60 w-60 touch-none rounded-full border border-parchment/35 bg-night/45 p-0 transition-colors active:border-ochre active:bg-ochre/15 ${left ? "-left-[70px]" : "-right-[70px]"}`}
    >
      <span className={`absolute top-[62px] flex flex-col items-center gap-1.5 ${left ? "left-[92px]" : "left-[80px]"}`}>
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
          <path
            d={left ? "M4 30 L20 14 M18.5 15.5 C17.5 10 23.5 3.5 30 4 C30.5 10.5 24 16.5 18.5 15.5Z" : "M30 30 L14 14 M15.5 15.5 C16.5 10 10.5 3.5 4 4 C3.5 10.5 10 16.5 15.5 15.5Z"}
            fill="none"
            stroke="#ede6d6"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
        <span className="label text-[length:calc(12px*var(--ts,1))] tracking-[0.2em] text-parchment">{left ? "Links" : "Rechts"}</span>
      </span>
    </button>
  );
}

/** DOM overlay of the Nachtvaart minigame: every sound cue has a visual twin here. */
export function CanalHud({
  hud,
  onDown,
  onUp,
  onStill,
}: {
  hud: HudState;
  onDown: (s: Side) => void;
  onUp: (s: Side) => void;
  /** One-button setting: a "lie still" button instead of holding both oars. */
  onStill?: (down: boolean) => void;
}) {
  const bars = Math.round(hud.noise * 10);
  const alertBar = Math.round(TUNING.canal.noiseAlert * 10);
  const ring = 113;
  const wait = Math.max(0, Math.min(1, hud.bellIn / TUNING.canal.bellEvery));

  return (
    <div className="pointer-events-none absolute inset-0 font-label text-parchment" style={{ textShadow: "0 1px 2px rgba(10,13,17,.9), 0 0 8px rgba(10,13,17,.7)" }}>
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-night/55 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-night/75 to-transparent" />

      <div className="absolute inset-x-5 top-[max(46px,env(safe-area-inset-top))] flex items-start justify-between">
        <div className="flex flex-col gap-[7px]" role="img" aria-label={`Lawaai ${Math.round(hud.noise * 100)} procent`}>
          <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Lawaai</span>
          <div className="flex items-end gap-[3px]">
            {Array.from({ length: 10 }, (_, i) => (
              <span
                key={i}
                className="w-[2.6vw] max-w-[11px] transition-colors duration-150"
                style={{
                  height: 8 + i,
                  background: i < bars ? (i >= alertBar ? "#e25b4a" : "#e2a93a") : i >= alertBar ? "rgba(226,91,74,.35)" : "rgba(237,230,214,.2)",
                }}
              />
            ))}
          </div>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="font-fell text-[length:calc(34px*var(--ts,1))] leading-none">{hud.clock}</span>
          <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Okt 1944</span>
        </div>
      </div>

      <div className="absolute inset-x-5 top-[calc(max(46px,env(safe-area-inset-top))+70px)] flex items-center gap-2.5 text-[length:calc(12px*var(--ts,1))] font-semibold tracking-[0.14em]">
        <span>NAAR DE SLUIS</span>
        <span className="h-px flex-1 bg-parchment/30" />
        <span className="font-fell text-[length:calc(17px*var(--ts,1))] tracking-normal">{Math.max(0, Math.round(hud.dist))} m</span>
      </div>

      <div className="absolute inset-x-5 top-[calc(max(46px,env(safe-area-inset-top))+100px)] flex min-h-9 items-start justify-between gap-2">
        <div className="flex min-h-9 min-w-0 flex-1 items-center">
          {hud.lit && !hud.hidden ? (
            <div className="flex w-full items-center gap-2.5 border-l-2 border-alarm bg-night/65 px-2 py-1.5">
              <span className="label text-[length:calc(11px*var(--ts,1))] text-[#f2c1b8]">In het licht</span>
              <span className="h-[3px] flex-1 bg-parchment/15">
                <span className="block h-full bg-alarm" style={{ width: `${Math.min(1, hud.exposure) * 100}%` }} />
              </span>
            </div>
          ) : hud.alerted ? (
            <span className="label border-l-2 border-alarm bg-night/65 px-2 py-1.5 text-[length:calc(11px*var(--ts,1))] text-[#f2c1b8]">De wacht luistert</span>
          ) : hud.clear && hud.z < COURSE.beam.alertFrom ? (
            <span className="label border-l-2 border-slate bg-ochre px-2 py-1.5 text-[length:calc(11px*var(--ts,1))] text-slate" style={{ textShadow: "none" }}>Nu! De kust is vrij</span>
          ) : hud.hidden || hud.underBridge ? (
            <span className="label border-l-2 border-ochre bg-night/65 px-2 py-1.5 text-[length:calc(11px*var(--ts,1))] text-ochre">Onzichtbaar</span>
          ) : null}
        </div>
        {/* Bells of the Sint-Jan: a ring that fills up, then a filled chip while they toll. */}
        <div
          className={`flex flex-none items-center gap-2 border px-2 py-1 transition-colors duration-300 ${
            hud.bellActive ? "border-ochre bg-ochre text-slate" : "border-parchment/25 bg-night/60"
          }`}
          role="img"
          aria-label={hud.bellActive ? "De Sint-Jan slaat" : `De Sint-Jan slaat over ${Math.ceil(hud.bellIn)} seconden`}
        >
          <svg width="26" height="26" viewBox="0 0 44 44" aria-hidden="true" className="flex-none">
            <circle cx="22" cy="22" r="18" fill="none" stroke={hud.bellActive ? "rgba(20,24,29,.3)" : "rgba(237,230,214,.18)"} strokeWidth="3" />
            <circle
              cx="22"
              cy="22"
              r="18"
              fill="none"
              stroke={hud.bellActive ? "#14181d" : "#e2a93a"}
              strokeWidth="3"
              strokeDasharray={ring}
              strokeDashoffset={hud.bellActive ? 0 : ring * wait}
              transform="rotate(-90 22 22)"
            />
            <Bell color={hud.bellActive ? "#14181d" : "#ede6d6"} />
          </svg>
          <span className="label text-[length:calc(11px*var(--ts,1))] tracking-[0.14em]">{hud.bellActive ? "Sint-Jan slaat" : `Sint-Jan · ${Math.ceil(hud.bellIn)} s`}</span>
        </div>
      </div>

      {/* Marie, as a caption between the thumbs */}
      <p
        className="absolute inset-x-12 bottom-[176px] m-0 text-balance text-center font-fell text-[length:calc(16px*var(--ts,1))] italic leading-snug tracking-normal text-parchment"
        style={{ textShadow: "0 1px 3px #0a0d11, 0 0 12px #0a0d11, 0 0 2px #0a0d11" }}
      >
        {marieSays(hud)}
      </p>

      <div className="pointer-events-auto">
        <Thumb side="L" onDown={onDown} onUp={onUp} />
        <Thumb side="R" onDown={onDown} onUp={onUp} />
      </div>
      {onStill ? (
        <button
          type="button"
          aria-label="Stil liggen (vasthouden)"
          onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), onStill(true))}
          onPointerUp={() => onStill(false)}
          onPointerCancel={() => onStill(false)}
          className="pointer-events-auto absolute bottom-[calc(18px+env(safe-area-inset-bottom))] left-1/2 flex h-14 w-24 -translate-x-1/2 touch-none items-center justify-center border border-parchment/50 bg-night/70 active:bg-ochre active:text-slate"
        >
          <span className="label text-[length:calc(12px*var(--ts,1))] tracking-[0.18em]">Stil</span>
        </button>
      ) : (
        <span className="absolute inset-x-0 bottom-[112px] text-center font-fell text-[length:calc(13px*var(--ts,1))] italic leading-tight text-bone">
          beide vast:
          <br />
          stil liggen
        </span>
      )}
    </div>
  );
}
