"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { craning } from "@/components/canal/crane";
import { TUNING } from "@/game/tuning";
import { buzz } from "@/lib/buzz";
import { intensity } from "@/lib/music";
import { nightSfx } from "@/lib/nightSound";
import { isFrozen } from "@/lib/pause";
import { roofSfx } from "@/lib/roofSound";
import { sfx } from "@/lib/sound";
import { darkness, stepEnd, type EndEvent } from "./arrive";
import { autoInput } from "./auto";
import { groundAt } from "./steer";
import { RIDGE_Z } from "./layout";
import { roofDanger, stepRoof, type Noise, type RoofEvent, type RoofOutcome, type RoofSim } from "./sim";
import { boots, vanX } from "./street";
import { hudOf, type RoofHudState } from "./words";

const T = TUNING.rooftop;

/** The thumb: how far forward and to the side (-1 to 1), and with one button only whether it is held. */
export interface RoofPull {
  ahead: number;
  side: number;
  hold: boolean;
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

/** What you hear of your own feet and hands (and of Kees, softer). */
function sound(e: Noise) {
  const near = e.kees ? 0.6 : 1;
  if (e.type === "step") return groundAt(e.x, e.z - RIDGE_Z) === "gutter" ? roofSfx.zinc(e.loud) : nightSfx.step(near * (0.45 + 4 * e.loud));
  if (e.type === "jump") return sfx.leap();
  if (e.type === "land") return (nightSfx.land(near * (0.5 + e.loud)), void (e.kees || buzz(14)));
  if (e.type === "catch") return (nightSfx.scramble(near), void (e.kees || buzz([20, 40, 20])));
  if (e.type === "top") return nightSfx.land(near * 0.4);
  if (e.type === "slip") return (roofSfx.break(), void (e.kees || buzz([30, 30, 60])));
  if (e.type === "tile" || e.type === "creak") return (roofSfx.creak(), void (e.kees || buzz(10)));
  if (e.type === "birds") return (roofSfx.wings(), sfx.flutter(), buzz(25));
}

/** Steps the game once per picture: the rules, their sounds, the HUD, and after the run the last pictures. */
export function RoofLoop({ sim, pull, oneButton, dark, onHud, onEvent, marks }: {
  sim: React.RefObject<RoofSim>;
  pull: React.RefObject<RoofPull>;
  oneButton: React.RefObject<boolean>;
  /** Drawn over the scene around the cut to the alley. */
  dark: React.RefObject<HTMLDivElement | null>;
  onHud: (h: RoofHudState) => void;
  onEvent: (type: "seen" | "hide" | "raid" | "done", outcome?: RoofOutcome) => void;
  /** Everything that made a noise in this picture, for what is drawn of it (`Marks.tsx`). */
  marks: React.RefObject<RoofEvent[]>;
}) {
  const since = useRef(0);
  const beat = useRef(0);
  const was = useRef<number | null>(null);

  useFrame((_, delta) => {
    const s = sim.current;
    const dt = isFrozen() || craning() ? 0 : Math.min(delta, 0.05);
    const p = pull.current;
    const events = stepRoof(s, oneButton.current ? autoInput(s, p.hold) : p, dt);
    for (const e of events) {
      if (e.type === "done") {
        // driven off before the hour: no clock strikes
        if (e.outcome !== "telaat") sfx.chime();
        else if (s.timeLeft <= 0) sfx.bell();
        onEvent("done", e.outcome);
      } else if (e.type === "seen") (sfx.whistle(), buzz([60, 50, 120]), (since.current = 1), onEvent("seen"));
      else if (e.type === "hide") onEvent("hide");
      else if (e.type === "raid") onEvent("raid");
      else if (e.type === "heard") buzz(18);
      else if (e.type === "shine") nightSfx.click();
      else if ("loud" in e) sound(e);
    }
    marks.current.push(...events);
    for (const e of stepEnd(s, dt)) HEARD[e]();
    if (dark.current) dark.current.style.opacity = String(darkness(s));

    // the street: boots as they come down, louder the lower you are; and the van
    const { patrol } = s;
    const off = patrol.x - s.x;
    if (s.status === "play" && was.current !== null && Math.abs(patrol.x - was.current) < 1 && Math.abs(off) < T.patrol.near * 2 && boots(was.current, patrol.x)) {
      const low = Math.max(0, Math.min(1, (s.z - RIDGE_Z) / 4));
      roofSfx.boot((1 - Math.abs(off) / (T.patrol.near * 2)) * (0.3 + 0.7 * low), off / T.patrol.near);
    }
    was.current = patrol.x;
    roofSfx.motor(dt === 0 || s.raid === null || s.raid > T.raid.time + 1.5 ? 0 : 0.25 + 0.75 * Math.max(0, 1 - Math.abs(vanX(s.raid) - s.x) / 50));

    // the heart: it beats while somebody is looking your way
    const fear = s.status === "play" ? (s.hide > 0 ? 1 : s.seen) : 0;
    beat.current += dt;
    if (fear > 0.1 && beat.current > 1.05 - 0.4 * fear) ((beat.current = 0), roofSfx.heart());

    intensity(roofDanger(s));
    nightSfx.ready("roof");
    roofSfx.ready();
    since.current += dt;
    if (since.current > 0.09) ((since.current = 0), onHud(hudOf(s, oneButton.current)));
  });
  return null;
}
