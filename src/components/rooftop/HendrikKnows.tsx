"use client";

import { useEffect, useState } from "react";
import { TapOn } from "@/components/ui/TapOn";
import { TUNING } from "@/game/tuning";
import { readNow, type RoofEnd } from "./arrive";
import type { RoofSim } from "./sim";
import { lateLine } from "./words";

const E = TUNING.rooftop.end;

/** What is said while the last pictures play; `late`: why you have to leave the roofs. */
function words(e: RoofEnd, late: string) {
  if (e.kind === "raam") {
    if (e.t > E.lamp) return "Dan gaat het licht uit.";
    if (e.t > E.hush) return "De pers staat stil.";
    return e.t > E.taps[0] ? "Drie tikken op het glas." : "Onder de pannen draait de pers.";
  }
  if (e.kind === "klep") return e.casement > 0.5 || e.t > E.lift + 1 ? "Naar binnen. Nu." : "Beneden klinkt een fluit.";
  if (!e.cut) return late;
  return e.t > E.cut + E.stir ? "Achter de deur gaat een grendel." : "Achterom, door de steeg. Je bonst op de deur.";
}

/** The run is over and the last pictures play by themselves: a line with them, and a tap to go on. */
export function HendrikKnows({ sim, onDone }: { sim: React.RefObject<RoofSim>; onDone: () => void }) {
  const [line, setLine] = useState("");
  useEffect(() => {
    // the scene keeps the time, so the words wait along when the game is paused
    const id = setInterval(() => {
      const e = sim.current.end;
      if (!e) return;
      setLine(words(e, lateLine(sim.current)));
      if (e.text > 0) onDone();
    }, 100);
    return () => clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <TapOn onTap={() => (readNow(sim.current), onDone())}>{line}</TapOn>;
}
