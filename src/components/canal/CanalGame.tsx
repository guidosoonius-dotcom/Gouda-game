"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { TUNING } from "@/game/tuning";
import { canalStars } from "@/game/stars";
import { useGameStore } from "@/store/useGameStore";
import { ambience, sfx, unlockAudio } from "@/lib/sound";
import { prefersStill } from "@/lib/still";
import { Briefing, Ending, Rules } from "@/components/ui/Briefing";
import { Spotted } from "@/components/ui/Spotted";
import { CanalActors, type Fx } from "./CanalActors";
import { CAMERA_HEIGHT, CanalCamera } from "./CanalCamera";
import { CanalHud, HUD_START, type HudState } from "./CanalHud";
import { CanalGuards } from "./CanalGuards";
import { CanalLife } from "./CanalLife";
import { CanalLoop, type Input } from "./CanalLoop";
import { CanalWorld } from "./CanalWorld";
import { CAUSES, ENDINGS } from "./endings";
import { Cinema, Night } from "./Night";
import { Sky } from "./Sky";
import { PauseLayer } from "@/components/ui/PauseLayer";
import { GameCanvas, type Grade } from "./GameCanvas";
import { useWindowGlow } from "./Kit";
import { sailed } from "./outro";
import { Lock } from "./River";
import { SailOut } from "./SailOut";
import { COURSE, createSim, type Outcome, type Side, type Sim } from "./sim";
import { endCrane, wakeUp } from "./crane";
import { useRelease } from "@/lib/pause";

const CAMERA = { fov: 64, near: 0.5, far: 175, position: [0, CAMERA_HEIGHT, 13] as [number, number, number] };
const GRADE: Grade = { contrast: 1.07, saturate: 1.1, night: 0.3, lift: [0.012, 0.016, 0.026], air: { mist: 0.05, height: 1.1, mistColor: "#40566e", sun: [-13, 12, -30], glow: "#7f9cc0", scatter: 0.55, focus: 5 } };
/** Ahead and to the left, where the painted sky has it: its light comes over the water to the boat. */
const MOON: [number, number, number] = [-5, 23, -24];

export function CanalGame() {
  const { go, finishTask, advance, scoreGame } = useGameStore();
  const crew = useGameStore((s) => (s.flags["ch4.broer"] === "mee" ? 3 : 2));
  const sim = useRef<Sim>(createSim(crew));
  // A dim lamp behind a few blackout curtains.
  useWindowGlow(0.55);
  const fx = useRef<Fx>({ rings: [], oar: { L: -9, R: -9 } });
  const input = useRef<Input>({ strokes: [], held: { L: 0, R: 0 } });
  const dark = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"intro" | "play" | "caught" | "sail" | "done">("intro");
  const oneButton = useGameStore((s) => s.settings.oneButton);
  const [hud, setHud] = useState<HudState>(HUD_START);
  const [outcome, setOutcome] = useState<Outcome>("stil");

  const down = useCallback((side: Side) => {
    wakeUp();
    input.current.held[side] = performance.now();
    input.current.strokes.push(side);
  }, []);
  const up = useCallback((side: Side) => {
    input.current.held[side] = 0;
  }, []);
  const release = useCallback(() => void (input.current = { strokes: [], held: { L: 0, R: 0 } }), []);
  useRelease(release);

  useEffect(() => {
    const key = (e: KeyboardEvent, pressed: boolean) => {
      const side: Side | null = e.key === "ArrowLeft" ? "L" : e.key === "ArrowRight" ? "R" : null;
      if (!side || e.repeat) return;
      if (pressed) down(side);
      else up(side);
    };
    const kd = (e: KeyboardEvent) => key(e, true);
    const ku = (e: KeyboardEvent) => key(e, false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => (window.removeEventListener("keydown", kd), window.removeEventListener("keyup", ku));
  }, [down, up]);

  useEffect(() => () => ambience.stop(), []);

  const start = () => {
    unlockAudio();
    sfx.paper();
    ambience.start();
    release();
    sim.current = createSim(crew);
    sim.current.status = "play";
    // Dev aid: /?z=-60&x=3 starts further down the canal (ignored in production builds).
    const q = process.env.NODE_ENV !== "production" ? new URLSearchParams(window.location.search) : null;
    const [z, x] = [Number(q?.get("z")), Number(q?.get("x"))];
    if (z < 0) (Object.assign(sim.current, { z, x, graceUntil: 4, checkpoint: { x, z, reed: -1 } }), endCrane());
    // dev aid: scripts can pose the scene
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __sim: sim.current });
    setHud(HUD_START);
    setPhase("play");
  };

  const onEvent = useCallback(
    (type: "caught" | "respawn" | "done", result?: Outcome) => {
      if (type === "caught") setPhase("caught");
      if (type === "respawn") setPhase("play");
      if (type === "done" && result) {
        setOutcome(result);
        finishTask("ch4.task", result);
        scoreGame(4, canalStars(result));
        // out onto the river first, through the lock or round by a ditch; the story follows when the boat is there
        if (prefersStill()) (sailed(sim.current), setPhase("done"));
        else setPhase("sail");
      }
    },
    [finishTask, scoreGame],
  );

  // Memoised so the HUD (10 updates a second) never re-renders the 3D scene.
  const scene = useMemo(
    () => (
      <>
        <color attach="background" args={["#0f2232"]} />
        <fogExp2 attach="fog" args={["#0f2232", 0.013]} />
        <Night moon={MOON} focus={(out) => out.set(sim.current.x * 0.3, 0, Math.max(sim.current.z - 12, COURSE.lockZ - 14))} extent={32} skyEnv={false} />
        <Sky from="canal" turn={0.08} dist={122} width={130} height={126} y={30} env={0.95} tint="#7f9cc6" sat={0.35} haze="#22384c" hazeFrom={0.16} hazeTop={0.5} follow={0.9} />
        <CanalWorld moon={MOON} />
        <CanalLife sim={sim} />
        <CanalGuards sim={sim} />
        <Lock sim={sim} />
        <CanalActors sim={sim} fx={fx} />
        <CanalCamera sim={sim} />
        <CanalLoop sim={sim} fx={fx} input={input} dark={dark} onHud={setHud} onEvent={onEvent} />
      </>
    ),
    [onEvent],
  );

  return (
    <div className="absolute inset-0 touch-none overflow-hidden bg-night">
      <GameCanvas id="canal" camera={CAMERA} grade={GRADE}>
        {scene}
      </GameCanvas>

      <Cinema grain={0.1} />
      <div ref={dark} className="pointer-events-none absolute inset-0 bg-night opacity-0" />
      <PauseLayer active={phase === "play" || phase === "caught" || phase === "sail"} title="Nachtvaart naar de Havensluis" onRestart={start} />
      {(phase === "play" || phase === "caught") && (
        <CanalHud hud={hud} onDown={down} onUp={up} onStill={oneButton ? (on) => void (input.current.still = on) : undefined} />
      )}

      <AnimatePresence>
        {phase === "sail" && <SailOut key="sail" sim={sim} onDone={() => setPhase("done")} />}
        {phase === "caught" && <Spotted key="caught" why={CAUSES[hud.cause]} then={hud.caught >= TUNING.canal.maxCaught ? "‘Zo lukt het niet,’ fluistert Marie." : "Terug naar het laatste riet."} />}
        {(phase === "intro" || phase === "done") && (
          <Briefing
            key={phase}
            earned={phase === "done" ? { id: 4, got: canalStars(outcome) } : undefined}
            label={phase === "intro" ? "Oktober 1944 · 19:45" : "Op de Hollandse IJssel"}
            title={phase === "intro" ? <>Nachtvaart <span className="italic text-ochre">naar de Havensluis</span></> : ENDINGS[outcome].title}
            main={phase === "intro" ? { label: "AFVAREN", onClick: start } : { label: "LEES DE KRANT", onClick: () => (sfx.paper(), advance()) }}
            other={phase === "intro" ? { label: "TERUG NAAR HET DOSSIER", onClick: () => go("dossier") } : { label: "NOG EEN KEER VAREN", onClick: start }}
          >
            {phase === "intro" ? (
              <Rules
                lines={[
                  "Tik links en rechts om de beurt om te roeien.",
                  "Elke slag maakt lawaai. Wordt de meter rood, dan komt het licht naar je toe.",
                  "In het riet en onder de brug ben je onzichtbaar. Marie fluistert wanneer je verder kunt.",
                  "Slaat de Sint-Jan, dan hoort niemand je riemen.",
                  crew === 3 && "Jaap roeit mee: zwaarder en luider, maar in de maat gaat het hard.",
                ]}
              />
            ) : (
              <Ending>{ENDINGS[outcome].body}</Ending>
            )}
          </Briefing>
        )}
      </AnimatePresence>
    </div>
  );
}
