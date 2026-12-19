"use client";

import { useRef } from "react";
import { TUNING } from "@/game/tuning";

export interface RideHudState {
  onCart: number;
  paper: number;
  tilt: number;
  fast: boolean;
  /** What lies ahead: shown as the caption. */
  ahead: "zand" | "keien" | "brug" | "post" | "molen";
  dist: number;
  creak: boolean;
}

export const RIDE_HUD_START: RideHudState = { onCart: TUNING.ride.sacks, paper: TUNING.ride.sacks, tilt: 0, fast: false, ahead: "zand", dist: 0, creak: false };

function caption(h: RideHudState): string {
  if (Math.abs(h.tilt) > 0.6) return "De zakken schuiven! Houd in, dan zakt de lading terug.";
  if (h.ahead === "post") return "Daar is de brug met de wachtpost. Houd op tijd in en sta stil voor de boom.";
  if (h.ahead === "molen") return "Rustig de stad in, naar de molen.";
  if (h.ahead === "brug" && h.fast) return "Een brug: stapvoets eroverheen.";
  if (h.ahead === "keien" && h.fast) return "Keien. In draf gaan de zakken schuiven.";
  return "Stuur om de kuilen heen. Wie kalm rijdt, valt niet op.";
}

/** DOM overlay of the ride: the count on the cart and on the waybill, the load, a steering strip and the reins. */
export function RideHud({ hud, onSteer, onHold }: { hud: RideHudState; onSteer: (v: number) => void; onHold: (on: boolean) => void }) {
  const from = useRef<number | null>(null);
  const off = hud.onCart !== hud.paper;
  const lean = Math.max(-1, Math.min(1, hud.tilt));
  const steer = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      from.current = e.clientX;
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (from.current !== null) onSteer(Math.max(-1, Math.min(1, (e.clientX - from.current) / 70)));
    },
    onPointerUp: () => ((from.current = null), onSteer(0)),
    onPointerCancel: () => ((from.current = null), onSteer(0)),
  };
  const count = (label: string, n: number, mark?: boolean) => (
    <div className={`flex flex-col gap-0.5 bg-parchment px-3 py-1.5 text-ink shadow-[0_2px_0_#23272a] ${mark ? "border-l-4 border-wax" : ""}`}>
      <span className="label text-[length:calc(11px*var(--ts,1))] text-ash">{label}</span>
      <span className="font-type text-[length:calc(24px*var(--ts,1))] leading-none">{n}</span>
    </div>
  );
  return (
    <div className="pointer-events-none absolute inset-0 font-label text-parchment" style={{ textShadow: "0 1px 2px rgba(10,13,17,.85)" }}>
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-night/75 to-transparent" />
      <div className="absolute inset-x-4 top-[max(30px,env(safe-area-inset-top))] flex justify-between" style={{ textShadow: "none" }} role="status" aria-label={`Op de wagen ${hud.onCart} zakken, op de vrachtbrief ${hud.paper}`}>
        {count("Op de wagen", hud.onCart, off)}
        {count("Vrachtbrief", hud.paper)}
      </div>

      <div className="absolute inset-x-4 top-[calc(max(30px,env(safe-area-inset-top))+70px)] flex flex-col gap-1">
        <span className="label text-[length:calc(11px*var(--ts,1))] text-parchment">Lading {hud.creak ? "· het touw kraakt" : ""}</span>
        <div className="relative h-2.5 bg-night/40" role="meter" aria-label="Hoe scheef de lading ligt" aria-valuemin={-100} aria-valuemax={100} aria-valuenow={Math.round(lean * 100)}>
          <span className="absolute left-1/2 top-[-3px] h-4 w-0.5 bg-parchment" />
          <span
            className="absolute top-0 h-2.5"
            style={{ left: lean < 0 ? `${50 + lean * 50}%` : "50%", width: `${Math.abs(lean) * 50}%`, background: Math.abs(lean) > 0.6 ? "#9e2a2b" : "#d99b26" }}
          />
        </div>
      </div>

      <p className="absolute inset-x-8 bottom-[170px] m-0 text-center font-fell text-[length:calc(16px*var(--ts,1))] italic leading-snug tracking-normal">{caption(hud)}</p>

      <div className="absolute inset-x-4 bottom-[calc(24px+env(safe-area-inset-bottom))] flex items-stretch gap-2.5">
        <div
          {...steer}
          role="slider"
          aria-label="Sturen: sleep naar links of rechts"
          aria-valuemin={-1}
          aria-valuemax={1}
          aria-valuenow={0}
          className="pointer-events-auto flex min-h-[72px] flex-1 touch-none select-none items-center justify-center border border-dashed border-parchment/60 bg-night/35"
        >
          <span className="label text-[length:calc(12px*var(--ts,1))] tracking-[0.14em]">◀ Sleep om te sturen ▶</span>
        </div>
        <button
          type="button"
          aria-label="Inhouden (vasthouden)"
          onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), onHold(true))}
          onPointerUp={() => onHold(false)}
          onPointerCancel={() => onHold(false)}
          onContextMenu={(e) => e.preventDefault()}
          className="pointer-events-auto w-[118px] touch-none select-none bg-parchment text-ink active:bg-ochre"
          style={{ textShadow: "none" }}
        >
          <span className="label text-[length:calc(14px*var(--ts,1))] tracking-[0.14em]">Houd in</span>
        </button>
      </div>
    </div>
  );
}
