"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { buzz } from "@/lib/buzz";
import { intensity } from "@/lib/music";
import { isFrozen } from "@/lib/pause";
import { nightSfx } from "@/lib/nightSound";
import { sfx } from "@/lib/sound";
import type { Fx } from "./CanalActors";
import type { HudState } from "./CanalHud";
import { craning } from "./crane";
import { darkness, sail } from "./outro";
import { COURSE, canalDanger, coastIsClear, patience, step, type Outcome, type Side, type Sim } from "./sim";

export interface Input {
  strokes: Side[];
  held: Record<Side, number>;
  /** The single "lie still" button of the one-button setting: the same as holding both oars. */
  still?: boolean;
}

function clock(t: number) {
  const minutes = 19 * 60 + 45 + Math.floor(t / 10);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Runs the simulation inside the render loop and reports to the DOM at 10 Hz. */
export function CanalLoop({ sim, fx, input, dark, onHud, onEvent }: {
  sim: React.RefObject<Sim>;
  fx: React.RefObject<Fx>;
  input: React.RefObject<Input>;
  /** Drawn over the scene around the cut to the river, after a detour. */
  dark: React.RefObject<HTMLDivElement | null>;
  onHud: (h: HudState) => void;
  onEvent: (type: "caught" | "respawn" | "done", outcome?: Outcome) => void;
}) {
  const sinceHud = useRef(0);
  useFrame((_, delta) => {
    const s = sim.current;
    const dt = isFrozen() || craning() ? 0 : Math.min(delta, 0.05);
    const now = performance.now();
    const { L, R } = input.current.held;
    const holdBoth = !!input.current.still || (L > 0 && R > 0 && now - Math.max(L, R) > 220);
    intensity(canalDanger(s));
    nightSfx.ready("water");
    for (const e of step(s, { strokes: input.current.strokes.splice(0), holdBoth }, dt)) {
      if (e.type === "stroke") {
        // Steering left means pulling the right oar, and the other way round.
        const oar: Side = e.side === "L" ? "R" : "L";
        // the wilder you row, the further it carries; under the bells of the Sint-Jan hardly at all
        nightSfx.oar(oar === "L" ? -1 : 1, e.masked ? 0.12 : 0.4 + 0.6 * s.noise);
        fx.current.oar[oar] = s.t;
        const sx = (oar === "L" ? -1 : 1) * 1.7;
        fx.current.rings.push({
          x: s.x + Math.cos(s.heading) * sx,
          z: s.z + Math.sin(s.heading) * sx + 0.4,
          loud: e.masked ? 0.1 : 0.6,
        });
      } else if (e.type === "bump") (sfx.settle(), buzz(25));
      else if (e.type === "toll") sfx.bell();
      else if (e.type === "alert") sfx.reject();
      else if (e.type === "caught") (sfx.whistle(), buzz([60, 50, 120]), (sinceHud.current = 1), onEvent("caught"));
      else if (e.type === "respawn") onEvent("respawn");
      else if (e.type === "done") (sfx.chime(), onEvent("done", e.outcome));
    }
    const out = sail(s, dt);
    if (out === "gate") nightSfx.gate();
    if (out === "stroke") {
      for (const side of [-1, 1]) nightSfx.oar(side, 0.3);
      fx.current.oar = { L: s.t, R: s.t };
      for (const side of [-1.7, 1.7]) fx.current.rings.push({ x: s.x + Math.cos(s.heading) * side, z: s.z + Math.sin(s.heading) * side + 0.4, loud: 0.3 });
    }
    if (dark.current) dark.current.style.opacity = String(darkness(s));
    sinceHud.current += dt;
    if (sinceHud.current > 0.1) {
      sinceHud.current = 0;
      onHud({
        noise: s.noise,
        dist: s.z - COURSE.lockZ - 4,
        clock: clock(s.t),
        bellActive: s.bell.active,
        bellIn: Math.max(0, s.bell.next - s.t),
        hidden: s.hidden,
        lit: s.lit,
        exposure: s.exposure / patience(s),
        alerted: s.t < s.alertUntil,
        underBridge: s.underBridge,
        z: s.z,
        caught: s.caught,
        cause: s.cause,
        clear: s.hidden && coastIsClear(s),
      });
    }
  });
  return null;
}
