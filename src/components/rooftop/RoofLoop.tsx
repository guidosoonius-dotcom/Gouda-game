"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { craning } from "@/components/canal/crane";
import { TUNING } from "@/game/tuning";
import { buzz } from "@/lib/buzz";
import { intensity } from "@/lib/music";
import { nightSfx } from "@/lib/nightSound";
import { isFrozen } from "@/lib/pause";
import { sfx } from "@/lib/sound";
import { darkness, stepEnd, type EndEvent } from "./arrive";
import type { RoofHudState } from "./RoofHud";
import { alleyAfter, roofDanger, stepRoof, whispers, type RoofOutcome, type RoofSim } from "./sim";

/** The one thumb of the player. */
export interface RoofPress {
  tap: boolean;
  downAt: number;
}

/** 0 when the jump window opens, 1 at the take-off point; the clean stretch is the last part. */
function jumpProgress(s: RoofSim) {
  const al = alleyAfter(s.cover);
  if (!al || s.leap !== "open") return 0;
  return Math.max(0, Math.min(1, 1 - (al.takeoff - s.x) / TUNING.rooftop.jumpWindow));
}

/** What the last pictures sound like. */
const HEARD: Record<EndEvent, () => void> = {
  press: nightSfx.press,
  tap: nightSfx.tap,
  curtain: nightSfx.curtain,
  lamp: nightSfx.click,
  lift: nightSfx.click,
  climb: nightSfx.land,
  shut: nightSfx.casement,
  bang: () => (nightSfx.bang(), buzz(12)),
  stir: nightSfx.click,
};

/** Steps the game once per picture: the rules, their sounds, the HUD, and after the run the last pictures. */
export function RoofLoop({ sim, input, dark, onHud, onEvent }: {
  sim: React.RefObject<RoofSim>;
  input: React.RefObject<RoofPress>;
  /** Drawn over the scene around the cut to the alley. */
  dark: React.RefObject<HTMLDivElement | null>;
  onHud: (h: RoofHudState) => void;
  onEvent: (type: "caught" | "respawn" | "done", outcome?: RoofOutcome) => void;
}) {
  const since = useRef(0);
  useFrame((_, delta) => {
    const s = sim.current;
    const dt = isFrozen() || craning() ? 0 : Math.min(delta, 0.05);
    const hold = input.current.downAt > 0 && performance.now() - input.current.downAt > 170;
    const tap = input.current.tap;
    input.current.tap = false;
    for (const e of stepRoof(s, { tap, hold }, dt)) {
      if (e.type === "arrive") sfx.settle();
      else if (e.type === "jumpCue") sfx.cue();
      else if (e.type === "jump") sfx.leap();
      else if (e.type === "scramble") (nightSfx.scramble(), buzz([20, 40, 20]));
      else if (e.type === "caught") (sfx.whistle(), buzz([60, 50, 120]), (since.current = 1), onEvent("caught"));
      else if (e.type === "respawn") onEvent("respawn");
      else if (e.type === "done") {
        // driven off before the hour: no clock strikes
        if (e.outcome !== "telaat") sfx.chime();
        else if (s.timeLeft <= 0) sfx.bell();
        onEvent("done", e.outcome);
      }
    }
    for (const e of stepEnd(s, dt)) HEARD[e]();
    if (dark.current) dark.current.style.opacity = String(darkness(s));
    intensity(roofDanger(s));
    nightSfx.ready("roof");
    since.current += dt;
    // the jump bar must move smoothly: refresh the HUD every frame while it shows
    if (since.current > 0.1 || s.leap === "open") {
      since.current = 0;
      onHud({
        timeLeft: s.timeLeft, cover: s.cover, moving: s.moving, flat: s.flat, lit: s.lit,
        exposure: s.exposure / TUNING.rooftop.exposureLimit, kees: s.kees, safe: whispers(s), caught: s.caught,
        leap: s.leap, hang: s.hang > 0, jump: jumpProgress(s),
      });
    }
  });
  return null;
}
