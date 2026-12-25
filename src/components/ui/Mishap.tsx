"use client";

import { Component, type ReactNode } from "react";
import { goOnWithout } from "@/game/without";
import { useGameStore } from "@/store/useGameStore";
import { Arrow } from "./icons";

/**
 * What the player sees when a part of the game does not arrive (a weak signal in the street) or cannot be shown
 * (a phone without 3D). The story never stops there: try again, or read on without this game.
 */
export class Safe extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    return this.state.error ? <Mishap error={this.state.error} /> : this.props.children;
  }
}

export function Mishap({ error }: { error: Error }) {
  const inGame = useGameStore((s) => s.view === "task");
  const go = useGameStore((s) => s.go);
  const flat = /webgl/i.test(error.message); // three.js: "Error creating WebGL context"
  const again = { label: "PROBEER OPNIEUW", onClick: () => window.location.reload() };
  const on = { label: "LEES VERDER ZONDER DIT SPEL", onClick: goOnWithout };
  const dossier = { label: "TERUG NAAR HET DOSSIER", onClick: () => go("dossier") };
  const map = { label: "TERUG NAAR DE KAART", onClick: () => go("map") };
  const [main, other] = !inGame ? [again, map] : flat ? [on, dossier] : [again, on];
  return (
    <div className="absolute inset-0 overflow-y-auto bg-night text-parchment" role="alert">
      <div className="flex min-h-full flex-col justify-end gap-5 px-[22px] pb-[calc(26px+env(safe-area-inset-bottom))] pt-[max(30px,env(safe-area-inset-top))]">
        <h1 className="m-0 font-fell text-[length:calc(32px*var(--ts,1))] font-normal leading-[1.06]">
          {flat ? <>Geen 3D <span className="italic text-ochre">op dit toestel</span></> : <>Er is iets <span className="italic text-ochre">niet aangekomen</span></>}
        </h1>
        <div className="-rotate-1 bg-parchment px-5 py-4 font-type text-[length:calc(14.5px*var(--ts,1))] leading-[1.55] text-ink shadow-[0_14px_30px_rgba(0,0,0,.55)]">
          <p className="m-0">
            {flat
              ? "Deze telefoon of browser kan het 3D-beeld niet laten zien. Een andere browser helpt soms. Het verhaal kun je gewoon verder lezen."
              : "Een deel van het spel kwam niet binnen. Vaak is het bereik even weg. Probeer het zo nog eens."}
          </p>
          <p className="m-0 mt-2">Wat je al gedaan hebt, is bewaard.</p>
        </div>
        <div className="flex flex-col gap-2.5">
          <button type="button" onClick={main.onClick} className="flex min-h-[54px] items-center justify-between gap-3 bg-ochre px-[18px] py-2 text-left font-label text-[length:calc(14px*var(--ts,1))] font-bold tracking-[0.17em] text-slate">
            {main.label}
            <Arrow color="#14181d" />
          </button>
          <button type="button" onClick={other.onClick} className="flex min-h-12 items-center justify-between gap-3 border border-parchment/45 px-[18px] py-2 text-left font-label text-[length:calc(13px*var(--ts,1))] font-bold tracking-[0.17em] text-parchment">
            {other.label}
            <Arrow color="#ede6d6" />
          </button>
        </div>
      </div>
    </div>
  );
}
