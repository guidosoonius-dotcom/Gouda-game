"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { AnimatePresence } from "motion/react";
import type * as THREE from "three";
import { echoesFor } from "@/game/choices";
import { rideStars } from "@/game/stars";
import { useGameStore } from "@/store/useGameStore";
import { sfx, unlockAudio } from "@/lib/sound";
import { rideSfx } from "@/lib/rideSound";
import { intensity } from "@/lib/music";
import { isFrozen } from "@/lib/pause";
import { Cinema, Night } from "@/components/canal/Night";
import { PauseLayer } from "@/components/ui/PauseLayer";
import { GameCanvas, type Grade } from "@/components/canal/GameCanvas";
import { RideCart } from "./RideCart";
import { RideHud, RIDE_HUD_START, type RideHudState } from "./RideHud";
import { RidePeople } from "./RidePeople";
import { RideWorld } from "./RideWorld";
import { RideOverlay, type RidePhase } from "./RideOverlay";
import { ROAD, createRide, resolveAsk, resolveControl, rideDanger, safeSpeed, stepRide, surfaceAt, type RideOutcome, type RideSim } from "./sim";

interface Input {
  steer: number;
  hold: boolean;
  keys: { L: boolean; R: boolean };
}

const CAMERA = { fov: 42, near: 0.5, far: 460, position: [4.5, 15, 15] as [number, number, number] };
/** A cold, slightly faded February day. */
const GRADE: Grade = { contrast: 1.07, saturate: 0.88, split: 0.45, lift: [0.034, 0.029, 0.023], air: { mist: 0.0055, height: 2.6, mistColor: "#c3c4be", sun: [9, 6, -26], glow: "#f0dcb8", scatter: 0.6, focus: 4 } };
/** A low winter sun at twenty past twelve: south (ahead, the road runs south to Gouda), a little west, about 25° up. */
const SUN: [number, number, number] = [9, 13, -26];
/** Seconds the soldier takes to count the load. */
const COUNT_TIME = 4.2;

function Loop({ sim, input, counting, running, oneButton, onHud, onEvent }: {
  sim: React.RefObject<RideSim>;
  /** False while a card is open over the road: the horse stands. */
  running: React.RefObject<boolean>;
  input: React.RefObject<Input>;
  counting: React.RefObject<number>;
  oneButton: boolean;
  onHud: (h: RideHudState) => void;
  onEvent: (type: "ask" | "control" | "counted" | "done", outcome?: RideOutcome) => void;
}) {
  const since = useRef(0);
  const creak = useRef(0);
  useFrame((_, delta) => {
    const s = sim.current;
    const dt = isFrozen() ? 0 : Math.min(delta, 0.05);
    if (!running.current && s.status === "play") return;
    intensity(rideDanger(s));
    if (s.status === "control") {
      counting.current += dt / COUNT_TIME;
      if (counting.current >= 1) onEvent("counted", resolveControl(s));
    }
    const i = input.current;
    const keys = (i.keys.R ? 1 : 0) - (i.keys.L ? 1 : 0);
    // one-button setting: the horse keeps to the middle of the road by itself; you only rein in
    const steer = oneButton ? Math.max(-1, Math.min(1, -s.x * 0.9)) : keys || i.steer;
    for (const e of stepRide(s, { steer, hold: i.hold }, dt)) {
      if (e.type === "knock") e.what === "kuil" ? rideSfx.pothole(e.strength) : rideSfx.bang(e.strength, e.what === "boom");
      else if (e.type === "fall") (sfx.settle(), sfx.reject());
      else if (e.type === "creak") (rideSfx.creak(e.lean), (creak.current = 0.9));
      else if (e.type === "ask") onEvent("ask");
      else if (e.type === "control") onEvent("control");
      else if (e.type === "done") onEvent("done", e.outcome);
    }
    creak.current = Math.max(0, creak.current - dt);
    since.current += dt;
    if (since.current > 0.1) {
      since.current = 0;
      const toPost = s.checked ? Infinity : s.z - ROAD.stopFrom;
      const ahead = s.checked && s.z < ROAD.barrierZ - 6 ? "molen" : toPost < 30 ? "post" : surfaceAt(s.z - 8) === "zand" ? surfaceAt(s.z) : surfaceAt(s.z - 8);
      onHud({
        onCart: s.onCart,
        paper: s.paper,
        tilt: s.tilt,
        fast: s.v > Math.min(safeSpeed("keien"), safeSpeed("brug")) - 0.1,
        ahead,
        dist: s.checked ? s.z - ROAD.millZ : toPost,
        creak: creak.current > 0,
      });
    }
  });
  return null;
}

/** With large text the two counts need the full width: the pause button then sits under the load bar. */
const PAUSE_LOW = "right-4 top-[calc(max(30px,env(safe-area-inset-top))+112px)]";

export function RideGame() {
  const { go, finishTask, advance, scoreGame } = useGameStore();
  const flags = useGameStore((s) => s.flags);
  const oneButton = useGameStore((s) => s.settings.oneButton);
  const largeText = useGameStore((s) => s.textScale > 1);
  const cast = echoesFor(7, flags, "cast").map((e) => e.text);
  const sim = useRef<RideSim>(createRide());
  const input = useRef<Input>({ steer: 0, hold: false, keys: { L: false, R: false } });
  const counting = useRef(0);
  const running = useRef(false);
  const barrier = useRef<THREE.Group>(null);
  const [phase, setPhase] = useState<RidePhase>("intro");
  const [hud, setHud] = useState<RideHudState>(RIDE_HUD_START);
  const [result, setResult] = useState({ outcome: "klopt" as RideOutcome, kept: 0, onCart: 0, given: 0, fallen: 0 });

  const steer = useCallback((v: number) => void (input.current.steer = v), []);
  const hold = useCallback((on: boolean) => void (input.current.hold = on), []);

  useEffect(() => {
    const key = (e: KeyboardEvent, down: boolean) => {
      if (e.key === "ArrowLeft") input.current.keys.L = down;
      if (e.key === "ArrowRight") input.current.keys.R = down;
      if (e.code === "Space" || e.key === "ArrowDown") (e.preventDefault(), (input.current.hold = down));
    };
    const kd = (e: KeyboardEvent) => key(e, true);
    const ku = (e: KeyboardEvent) => key(e, false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => (window.removeEventListener("keydown", kd), window.removeEventListener("keyup", ku));
  }, []);

  const start = () => {
    unlockAudio();
    sfx.paper();
    sim.current = createRide();
    sim.current.status = "play";
    // Dev aid: /?z=-150 starts further down the road (ignored in production builds).
    const z = process.env.NODE_ENV !== "production" ? Number(new URLSearchParams(window.location.search).get("z")) : 0;
    if (z < 0) (sim.current.z = z), (sim.current.asked = ROAD.askers.map((a) => a.z > z)), (sim.current.checked = z < ROAD.barrierZ);
    counting.current = 0;
    input.current = { steer: 0, hold: false, keys: { L: false, R: false } };
    setHud(RIDE_HUD_START);
    running.current = true;
    setPhase("play");
  };

  const onEvent = useCallback(
    (type: "ask" | "control" | "counted" | "done", outcome?: RideOutcome) => {
      const s = sim.current;
      input.current.hold = false;
      running.current = false;
      if (type === "ask") setPhase(s.asking === 0 ? "ask0" : "ask1");
      if (type === "control") (sfx.paper(), (counting.current = 0), setPhase("control"));
      if (type === "counted") (sfx.stamp(), setResult((r) => ({ ...r, kept: s.kept, outcome: s.outcome ?? "klopt" })), setPhase("counted"));
      if (type === "done" && outcome) {
        const gave = s.given === 0 ? "geen" : s.given === 1 ? "een" : "twee";
        finishTask("ch6.task", outcome);
        finishTask("ch6.gegeven", gave);
        scoreGame(7, rideStars(s.fallen.length));
        setResult({ outcome, kept: s.kept, onCart: s.onCart, given: s.given, fallen: s.fallen.length });
        setPhase("done");
      }
    },
    [finishTask, scoreGame],
  );

  const answer = (give: boolean) => {
    resolveAsk(sim.current, give);
    if (give) sfx.settle();
    running.current = true;
    setPhase("play");
  };

  // Memoised so the HUD (10 updates a second) never re-renders the 3D scene.
  const scene = useMemo(
    () => (
      <>
        <color attach="background" args={["#a9aaa6"]} />
        <fog attach="fog" args={["#acaca6", 34, 230]} />
        <Night
          moon={SUN}
          focus={(out) => out.set(sim.current.x, 0, sim.current.z - 6)}
          extent={26}
          keyColor="#ffe6c2"
          keyIntensity={2.7}
          fillColor="#a9bccf"
          fillIntensity={0.55}
          ambient={["#c4ccd4", 0.32]}
          hemi={["#d3dce6", "#857a62", 1.35]}
          skyEnv={false}
        />
        <RideWorld barrier={barrier} />
        <RideCart sim={sim} />
        <RidePeople sim={sim} counting={counting} barrier={barrier} />
        <Loop sim={sim} input={input} counting={counting} running={running} oneButton={oneButton} onHud={setHud} onEvent={onEvent} />
      </>
    ),
    [onEvent, oneButton],
  );

  return (
    <div className="absolute inset-0 touch-none overflow-hidden bg-slate">
      <GameCanvas camera={CAMERA} grade={GRADE}>
        {scene}
      </GameCanvas>
      <Cinema vignette={0.42} shade="30,24,18" grain={0.09} />
      {/* the HUD first: its drag area fills the screen, and the pause button must stay on top of it */}
      {phase === "play" && <RideHud hud={hud} oneButton={oneButton} onSteer={steer} onHold={hold} />}
      <PauseLayer active={phase === "play"} title="De rit naar de molen" onRestart={start} at={largeText ? PAUSE_LOW : undefined} />
      <AnimatePresence>
        {phase !== "play" && (
          <RideOverlay
            key={phase}
            phase={phase}
            hud={hud}
            result={result}
            cast={cast}
            onStart={start}
            onBack={() => go("dossier")}
            onAnswer={answer}
            onRideOn={() => ((running.current = true), setPhase("play"))}
            onNext={() => (sfx.paper(), advance())}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
