"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { AnimatePresence } from "motion/react";
import * as THREE from "three";
import { echoesFor } from "@/game/choices";
import { rideStars } from "@/game/stars";
import { TUNING } from "@/game/tuning";
import { useGameStore } from "@/store/useGameStore";
import { ambience, sfx, unlockAudio } from "@/lib/sound";
import { rideSfx } from "@/lib/rideSound";
import { craning, wakeUp } from "@/components/canal/crane";
import { buzz } from "@/lib/buzz";
import { intensity } from "@/lib/music";
import { isFrozen, useRelease } from "@/lib/pause";
import { prefersStill } from "@/lib/still";
import { Cinema, Night } from "@/components/canal/Night";
import { PauseLayer } from "@/components/ui/PauseLayer";
import { Contact } from "@/components/canal/Contact";
import { GameCanvas, type Grade } from "@/components/canal/GameCanvas";
import { arrive, arrived, yardView } from "./arrive";
import { DriveIn } from "./DriveIn";
import { SUN } from "./land";
import { RideCamera } from "./RideCamera";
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
/** Clear February weather with a low sun: warm light, blue shade, a little haze over the fields. */
const GRADE: Grade = { contrast: 1.18, saturate: 1.04, split: 0.55, lift: [0.018, 0.020, 0.026], air: { mist: 0.0016, height: 2.2, mistColor: "#cfcac0", sun: SUN, glow: "#ffdca6", scatter: 0.55, focus: 4 } };
/** The middle of the shadows once the camera is down in the yard of the mill. */
const YARD = new THREE.Vector3(-6, 0, ROAD.millZ - 13);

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
    const dt = isFrozen() || craning() ? 0 : Math.min(delta, 0.05);
    if (!running.current && s.status === "play") return;
    arrive(s, dt);
    intensity(rideDanger(s));
    if (s.status === "control") {
      counting.current += dt / TUNING.ride.countTime;
      if (counting.current >= 1) onEvent("counted", resolveControl(s));
    }
    const i = input.current;
    const keys = (i.keys.R ? 1 : 0) - (i.keys.L ? 1 : 0);
    // one-button setting: the horse keeps to the middle of the road by itself; you only rein in
    const steer = oneButton ? Math.max(-1, Math.min(1, -s.x * 0.9)) : keys || i.steer;
    for (const e of stepRide(s, { steer, hold: i.hold }, dt)) {
      if (e.type === "knock") {
        if (e.what === "kuil") rideSfx.pothole(e.strength);
        else rideSfx.bang(e.strength, e.what === "boom");
        buzz(Math.round(30 + e.strength * 60));
      } else if (e.type === "fall") (sfx.settle(), sfx.reject(), buzz([40, 30, 40]));
      else if (e.type === "gift") (sfx.settle(), buzz(30));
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
        gait: s.v < 0.3 ? "stil" : s.v > safeSpeed(surfaceAt(s.z)) + 0.1 ? "hard" : s.v > TUNING.ride.walk + 0.5 ? "draf" : "stap",
        ahead,
        dist: s.checked ? s.z - ROAD.millZ : toPost,
        creak: creak.current > 0,
        said: s.answer && s.t < s.answer.t + TUNING.ride.gift.say ? { ...s.answer, ago: s.t - s.answer.t } : null,
      });
    }
  });
  return null;
}

export function RideGame() {
  const { go, finishTask, advance, scoreGame } = useGameStore();
  const flags = useGameStore((s) => s.flags);
  const oneButton = useGameStore((s) => s.settings.oneButton);
  const cast = echoesFor(7, flags, "cast").map((e) => e.text);
  const sim = useRef<RideSim>(createRide());
  const input = useRef<Input>({ steer: 0, hold: false, keys: { L: false, R: false } });
  const counting = useRef(0);
  const running = useRef(false);
  const barrier = useRef<THREE.Group>(null);
  const [phase, setPhase] = useState<RidePhase>("intro");
  const [hud, setHud] = useState<RideHudState>(RIDE_HUD_START);
  const [result, setResult] = useState({ outcome: "klopt" as RideOutcome, kept: 0, counted: 0, onCart: 0, given: 0, fallen: 0 });

  const steer = useCallback((v: number) => {
    if (v) wakeUp();
    input.current.steer = v;
  }, []);
  const hold = useCallback((on: boolean) => {
    if (on) wakeUp();
    input.current.hold = on;
  }, []);

  const release = useCallback(() => void (input.current = { steer: 0, hold: false, keys: { L: false, R: false } }), []);
  useRelease(release);

  useEffect(() => {
    const key = (e: KeyboardEvent, down: boolean) => {
      if (down) wakeUp();
      if (e.key === "ArrowLeft") input.current.keys.L = down;
      if (e.key === "ArrowRight") input.current.keys.R = down;
      if (e.code === "Space" || e.key === "ArrowDown") (e.preventDefault(), (input.current.hold = down));
    };
    const kd = (e: KeyboardEvent) => key(e, true);
    const ku = (e: KeyboardEvent) => key(e, false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => (window.removeEventListener("keydown", kd), window.removeEventListener("keyup", ku), ambience.stop());
  }, []);

  const start = () => {
    unlockAudio();
    sfx.paper();
    ambience.start(); // the road runs along the Gouwe
    sim.current = createRide();
    sim.current.status = "play";
    // Dev aid: /?z=-150 starts further down the road (ignored in production builds).
    const z = process.env.NODE_ENV !== "production" ? Number(new URLSearchParams(window.location.search).get("z")) : 0;
    if (z < 0) (sim.current.z = z), (sim.current.asked = ROAD.askers.map((a) => a.z > z)), (sim.current.checked = z < ROAD.barrierZ);
    // dev aid: scripts can pose the scene
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __sim: sim.current });
    counting.current = 0;
    release();
    setHud(RIDE_HUD_START);
    running.current = true;
    setPhase("play");
  };

  const onEvent = useCallback(
    (type: "ask" | "control" | "counted" | "done", outcome?: RideOutcome) => {
      const s = sim.current;
      // the HUD goes, and with it the finger's "up"
      release();
      running.current = false;
      if (type === "ask") setPhase(s.asking === 0 ? "ask0" : "ask1");
      if (type === "control") (sfx.paper(), (counting.current = 0), setPhase("control"));
      if (type === "counted") (sfx.stamp(), setResult((r) => ({ ...r, kept: s.kept, counted: s.onCart + s.kept, outcome: s.outcome ?? "klopt" })), setPhase("counted"));
      if (type === "done" && outcome) {
        const gave = s.given === 0 ? "geen" : s.given === 1 ? "een" : "twee";
        finishTask("ch6.task", outcome);
        finishTask("ch6.gegeven", gave);
        scoreGame(7, rideStars(s.fallen.length));
        setResult((r) => ({ ...r, outcome, kept: s.kept, onCart: s.onCart, given: s.given, fallen: s.fallen.length }));
        // into the yard of the mill first; the story follows when the wagon stands at the doors
        if (prefersStill()) (arrived(s), setPhase("done"));
        else setPhase("arrive");
      }
    },
    [finishTask, scoreGame, release],
  );

  const answer = (give: boolean) => {
    resolveAsk(sim.current, give);
    sfx.paper();
    running.current = true;
    setPhase("play");
  };

  // Memoised so the HUD (10 updates a second) never re-renders the 3D scene.
  const scene = useMemo(
    () => (
      <>
        <color attach="background" args={["#b9bcbc"]} />
        <fog attach="fog" args={["#bfc0ba", 40, 260]} />
        <Night
          moon={SUN}
          focus={(out) => out.set(sim.current.x, 0, sim.current.z - 6).lerp(YARD, yardView(sim.current))}
          extent={26}
          keyColor="#ffdcac"
          keyIntensity={5}
          fillColor="#9fb8d8"
          fillIntensity={0.5}
          ambient={["#b9c8dd", 0.38]}
          hemi={["#bfd1ea", "#8a7b63", 1.7]}
          skyEnv={false}
        />
        <RideWorld sim={sim} barrier={barrier} />
        <RideCart sim={sim} />
        <RideCamera sim={sim} />
        <RidePeople sim={sim} barrier={barrier} />
        <Contact />
        <Loop sim={sim} input={input} counting={counting} running={running} oneButton={oneButton} onHud={setHud} onEvent={onEvent} />
      </>
    ),
    [onEvent, oneButton],
  );

  return (
    <div className="absolute inset-0 touch-none overflow-hidden bg-slate">
      <GameCanvas id="ride" camera={CAMERA} grade={GRADE}>
        {scene}
      </GameCanvas>
      <Cinema vignette={0.42} shade="30,24,18" grain={0.09} />
      {/* the HUD first: its drag area fills the screen, and the pause button must stay on top of it */}
      {phase === "play" && <RideHud hud={hud} oneButton={oneButton} onSteer={steer} onHold={hold} />}
      <PauseLayer active={phase === "play" || phase === "arrive"} title="De rit naar de molen" onRestart={start} />
      <AnimatePresence>
        {phase === "arrive" && <DriveIn key="arrive" sim={sim} onDone={() => setPhase("done")} />}
        {phase !== "play" && phase !== "arrive" && (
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
