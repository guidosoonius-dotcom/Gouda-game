"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { craning } from "@/components/canal/crane";
import { TUNING } from "@/game/tuning";
import { buzz } from "@/lib/buzz";
import { intensity } from "@/lib/music";
import { isFrozen } from "@/lib/pause";
import { sfx } from "@/lib/sound";
import { streetSfx, streetSound } from "@/lib/streetSound";
import { darkness, stirs } from "./arrive";
import type { BikeHudState } from "./BikeHud";
import { against, bikeDanger, inEarshot, peopleMissed, peopleSafe, STREET, stepBike, type BikeOutcome, type BikeSim } from "./sim";
import { stepStage, type Stage } from "./stage";
import { fireHeard } from "./street";

export interface Input {
  L: boolean;
  R: boolean;
  bell: boolean;
}

/** What the last pictures sound like: bricks pulled away by hand until something moves, and the doors falling shut. */
function useEndSounds() {
  const told = useRef({ next: 0, shut: false });
  return ({ end }: Stage) => {
    const o = told.current;
    if (!end.kind) return void Object.assign(o, { next: 0, shut: false });
    if (end.kind === "puin" && end.cut && end.t > o.next && stirs(end) === 0) (streetSfx.brick(), (o.next = end.t + 0.45 + Math.random() * 0.5));
    if (end.door < 0.12 && !o.shut) (streetSfx.doors(), (o.shut = true));
  };
}

/** Steps the game and everybody in the street, before anything is drawn: mount it first. */
export function BikeLoop({ sim, stage, input, shake, rung, dark, onHud, onEvent }: {
  sim: React.RefObject<BikeSim>;
  stage: React.RefObject<Stage>;
  input: React.RefObject<Input>;
  shake: React.RefObject<number>;
  /** When the bell last rang (`performance.now()`), for the ring on the street. */
  rung: React.RefObject<number>;
  /** The black over the picture, for the cut at the end. */
  dark: React.RefObject<HTMLDivElement | null>;
  onHud: (h: BikeHudState) => void;
  onEvent: (type: "dilemma" | "done" | "impact", outcome?: BikeOutcome) => void;
}) {
  const since = useRef(0);
  const endSounds = useEndSounds();
  useEffect(() => () => streetSound.stop(), []);
  useFrame((_, delta) => {
    const s = sim.current;
    const st = stage.current;
    const step = isFrozen() ? 0 : Math.min(delta, 0.05);
    const dt = craning() ? 0 : step;
    const bell = input.current.bell;
    input.current.bell = false;
    intensity(bikeDanger(s));
    for (const e of stepBike(s, { left: input.current.L, right: input.current.R, bell }, dt)) {
      if (e.type === "bell") (sfx.ring(), buzz(12), (rung.current = performance.now()));
      else if (e.type === "join") sfx.chime();
      else if (e.type === "bump") (sfx.settle(), buzz(30));
      else if (e.type === "whistle") sfx.fall();
      else if (e.type === "impact") (sfx.rumble(), buzz([90, 40, 60]), (shake.current = 1), onEvent("impact"));
      else if (e.type === "scatter") sfx.reject();
      else if (e.type === "dilemma") onEvent("dilemma");
      else if (e.type === "done") onEvent("done", e.outcome);
    }
    stepStage(st, s, step);
    endSounds(st);
    if (dark.current) dark.current.style.opacity = String(darkness(st.end));
    const you = st.riders[0];
    const fire = fireHeard(you.x, you.z);
    // you kneel right beside it while somebody reads: there it holds back
    if (st.end.kind === "puin" && st.end.cut) fire.near = Math.min(fire.near, TUNING.bike.end.fire);
    streetSound.hear(fire.near, fire.from, s.status === "ready" ? 0 : you.v / TUNING.bike.rideSpeed);
    since.current += dt;
    if (since.current <= 0.1) return;
    since.current = 0;
    onHud({
      timeLeft: s.timeLeft,
      safe: peopleSafe(s),
      behind: s.groups.reduce((n, g, i) => n + (g.state === "following" ? STREET.groups[i].n : 0), 0),
      warning: s.bombs.some((b) => Math.hypot(b.x - s.x, b.z - s.z) < TUNING.bike.bombRadius + 6),
      near: s.groups.some((g, i) => g.state === "scared" && inEarshot(s, i)) ? "schuilen" : s.groups.some((_, i) => inEarshot(s, i)) ? "wachten" : false,
      stuck: against(s),
      missed: peopleMissed(s),
      searching: s.choice === "zoeken",
      dist: s.z - (s.choice === "zoeken" ? STREET.ruin.z : STREET.shelterZ),
    });
  });
  return null;
}
