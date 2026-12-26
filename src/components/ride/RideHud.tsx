"use client";

import { useRef, useState } from "react";
import { TUNING } from "@/game/tuning";

export interface RideHudState {
  onCart: number;
  paper: number;
  tilt: number;
  fast: boolean;
  /** How the horse goes; "hard": faster than this stretch of road allows. */
  gait: "stil" | "stap" | "draf" | "hard";
  /** What lies ahead: shown as the caption. */
  ahead: "zand" | "keien" | "brug" | "post" | "molen";
  dist: number;
  creak: boolean;
  /** Just answered somebody along the road, so many seconds ago. */
  said: { who: number; gave: boolean; ago: number } | null;
}

export const RIDE_HUD_START: RideHudState = { onCart: TUNING.ride.sacks, paper: TUNING.ride.sacks, tilt: 0, fast: false, gait: "stil", ahead: "zand", dist: 0, creak: false, said: null };

/** What you see of them as you ride on, with a sack and without, and after how many seconds. */
const SAID = [
  { gave: [0.7, "‘Dank je. Vlug nu, voor iemand het ziet.’"], rode: [0.4, "Hij knikt, alsof hij het al wist. Het meisje kijkt je na."] },
  { gave: [1.7, "Ze knielt en legt haar handen op de zak. Ze zegt niets."], rode: [0.4, "Ze laat de teugel los. Je kijkt niet om."] },
] as const;

function caption(h: RideHudState): string {
  if (Math.abs(h.tilt) > 0.6) return "De zakken schuiven! Houd in, dan zakt de lading terug.";
  if (h.said) {
    const [after, words] = SAID[h.said.who][h.said.gave ? "gave" : "rode"];
    return h.said.ago < after ? "" : words;
  }
  if (h.ahead === "post") return "Daar is de brug met de wachtpost. Houd op tijd in en sta stil voor de boom.";
  if (h.ahead === "molen") return "Rustig de stad in, naar de molen.";
  if (h.ahead === "brug" && h.fast) return "Een brug: stapvoets eroverheen.";
  if (h.ahead === "keien" && h.fast) return "Keien. In draf gaan de zakken schuiven.";
  return "Stuur om de kuilen heen. Wie kalm rijdt, valt niet op.";
}

const GAITS = { stil: "Staat stil", stap: "Stapvoets", draf: "In draf", hard: "Te hard" } as const;

/** Pixels of finger travel for a full turn of the reins. */
const RANGE = 72;

/** Reins: two straps from the bit to one fist, pulled back. */
function ReinsIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <path d="M5 4 L12 19 M23 4 L16 19 M10.5 19 h7 v4.5 h-7z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/**
 * DOM overlay of the ride: the count on the cart and on the waybill, the load, and the reins. Steering
 * is a drag anywhere on the screen (a ring shows where the drag started and how far it pulls);
 * reining in is the round button, held, in the style of the other games' thumbs.
 */
export function RideHud({ hud, oneButton, onSteer, onHold }: { hud: RideHudState; oneButton: boolean; onSteer: (v: number) => void; onHold: (on: boolean) => void }) {
  const drag = useRef<{ id: number; x: number } | null>(null);
  const ring = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const [held, setHeld] = useState(false);
  const [steered, setSteered] = useState(false);
  const off = hud.onCart !== hud.paper;
  const lean = Math.max(-1, Math.min(1, hud.tilt));
  const release = (e: React.PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    onSteer(0);
    if (ring.current) ring.current.style.opacity = "0";
  };
  const pad = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      if (drag.current) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { id: e.pointerId, x: e.clientX };
      const box = e.currentTarget.getBoundingClientRect();
      if (ring.current) Object.assign(ring.current.style, { left: `${e.clientX - box.left}px`, top: `${e.clientY - box.top}px`, opacity: "1" });
      if (knob.current) knob.current.style.transform = "translateX(0px)";
      setSteered(true);
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (drag.current?.id !== e.pointerId) return;
      const v = Math.max(-1, Math.min(1, (e.clientX - drag.current.x) / RANGE));
      onSteer(v);
      if (knob.current) knob.current.style.transform = `translateX(${v * 30}px)`;
    },
    onPointerUp: release,
    onPointerCancel: release,
  };
  const hold = (on: boolean) => (setHeld(on), onHold(on));
  const count = (label: string, n: number, mark?: boolean) => (
    <div className={`flex flex-col gap-0.5 bg-parchment px-3 py-1.5 text-ink shadow-[0_2px_0_#23272a] ${mark ? "border-l-4 border-wax" : ""}`}>
      <span className="label text-[length:calc(11px*var(--ts,1))] text-ink/75">{label}</span>
      <span className="font-type text-[length:calc(24px*var(--ts,1))] leading-none">{n}</span>
    </div>
  );
  return (
    <div className="pointer-events-none absolute inset-0 font-label text-parchment" style={{ textShadow: "0 1px 2px rgba(10,13,17,.85)" }}>
      {/* daylight behind white letters: the bottom of the picture falls into shadow */}
      <div className="absolute inset-x-0 bottom-0 h-[250px]" style={{ background: "linear-gradient(to top, rgba(10,13,17,.86), rgba(10,13,17,.62) 52%, rgba(10,13,17,.42) 74%, rgba(10,13,17,0))" }} />
      {!oneButton && (
        <div {...pad} role="slider" aria-label="Sturen: sleep naar links of rechts, waar je wilt op het scherm" aria-valuemin={-1} aria-valuemax={1} aria-valuenow={0} className="pointer-events-auto absolute inset-0 touch-none select-none">
          <div ref={ring} className="pointer-events-none absolute flex h-[88px] w-[88px] -translate-x-1/2 -translate-y-1/2 items-center justify-between rounded-full border border-parchment/45 bg-night/30 px-2.5 opacity-0 transition-opacity duration-150">
            <span className="text-[length:calc(11px*var(--ts,1))] text-parchment/70">◀</span>
            <span ref={knob} className="h-7 w-7 rounded-full border-2 border-ochre bg-ochre/25" />
            <span className="text-[length:calc(11px*var(--ts,1))] text-parchment/70">▶</span>
          </div>
        </div>
      )}
      <div className="absolute inset-x-4 top-[max(30px,env(safe-area-inset-top))] flex justify-between" style={{ textShadow: "none" }} role="status" aria-label={`Op de wagen ${hud.onCart} zakken, op de vrachtbrief ${hud.paper}`}>
        {count("Op de wagen", hud.onCart, off)}
        {count("Vrachtbrief", hud.paper)}
      </div>

      <div className="absolute inset-x-4 top-[calc(max(30px,env(safe-area-inset-top))+68px)] flex flex-col gap-1.5 bg-night/65 px-2.5 pb-2 pt-1.5">
        <div className="flex items-center justify-between gap-3 whitespace-nowrap">
          <span className="label min-w-0 overflow-hidden text-ellipsis text-[length:calc(11px*var(--ts,1))] text-parchment">Lading {hud.creak ? "· het touw kraakt" : ""}</span>
          <span className={`label flex-none px-1.5 text-[length:calc(11px*var(--ts,1))] ${hud.gait === "hard" ? "bg-wax text-parchment" : "text-parchment"}`}>{GAITS[hud.gait]}</span>
        </div>
        <div className="relative h-2 bg-parchment/25" role="meter" aria-label="Hoe scheef de lading ligt" aria-valuemin={-100} aria-valuemax={100} aria-valuenow={Math.round(lean * 100)}>
          <span className="absolute left-1/2 top-[-3px] h-3.5 w-0.5 -translate-x-1/2 bg-parchment" />
          <span
            className="absolute top-0 h-2"
            style={{ left: lean < 0 ? `${50 + lean * 50}%` : "50%", width: `${Math.abs(lean) * 50}%`, background: Math.abs(lean) > 0.6 ? "#d8483a" : "#e2a93a" }}
          />
        </div>
      </div>

      <p className="absolute inset-x-6 bottom-[calc(132px+env(safe-area-inset-bottom))] m-0 text-balance text-center font-fell text-[length:calc(16px*var(--ts,1))] italic leading-snug tracking-normal">{caption(hud)}</p>

      {!oneButton && (
        <span
          className={`absolute bottom-[calc(52px+env(safe-area-inset-bottom))] left-5 max-w-[190px] font-fell text-[length:calc(13px*var(--ts,1))] italic leading-snug tracking-normal text-bone transition-opacity duration-700 ${steered ? "opacity-50" : "opacity-100"}`}
        >
          ◀ Sleep waar je wilt over het scherm om te sturen ▶
        </span>
      )}
      <button
        type="button"
        aria-label="Inhouden (vasthouden)"
        aria-pressed={held}
        onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), hold(true))}
        onPointerUp={() => hold(false)}
        onPointerCancel={() => hold(false)}
        onContextMenu={(e) => e.preventDefault()}
        className={`pointer-events-auto absolute bottom-[calc(26px+env(safe-area-inset-bottom))] right-5 flex h-[88px] w-[88px] touch-none select-none flex-col items-center justify-center gap-1 rounded-full border-2 transition-[transform,background-color,border-color] duration-100 ${
          held ? "scale-95 border-ochre bg-ochre text-slate" : "border-parchment/50 bg-night/60 text-parchment"
        }`}
        style={{ textShadow: "none" }}
      >
        <ReinsIcon />
        <span className="label text-[length:calc(11px*var(--ts,1))] tracking-[0.18em]">Houd in</span>
      </button>
    </div>
  );
}
