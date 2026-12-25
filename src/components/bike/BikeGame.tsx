"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { AnimatePresence } from "motion/react";
import { TUNING } from "@/game/tuning";
import { echoesFor } from "@/game/choices";
import { bikeStars } from "@/game/stars";
import { useGameStore } from "@/store/useGameStore";
import { ambience, sfx, unlockAudio } from "@/lib/sound";
import { streetSound } from "@/lib/streetSound";
import { OverScene } from "@/components/ui/OverScene";
import { Briefing, Ending, Rules } from "@/components/ui/Briefing";
import { Cinema, Night } from "@/components/canal/Night";
import { PauseLayer } from "@/components/ui/PauseLayer";
import { Contact } from "@/components/canal/Contact";
import { GameCanvas, type Grade } from "@/components/canal/GameCanvas";
import { Dilemma } from "@/components/dossier/Dilemma";
import { BikeActors } from "./BikeActors";
import { BikeHud, BIKE_HUD_START, type BikeHudState } from "./BikeHud";
import { BikeWorld } from "./BikeWorld";
import { fireHeard } from "./street";
import { bikeEnding } from "./endings";
import { against, STREET, bikeDanger, createBike, inEarshot, peopleBrought, peopleMissed, peopleSafe, resolveDilemma, stepBike, type BikeOutcome, type BikeSim } from "./sim";
import { craning, endCrane, wakeUp } from "@/components/canal/crane";
import { buzz } from "@/lib/buzz";
import { intensity } from "@/lib/music";
import { isFrozen, useRelease } from "@/lib/pause";

interface Input {
  L: boolean;
  R: boolean;
  bell: boolean;
}

const CAMERA = { fov: 54, near: 0.5, far: 420, position: [0, 5.8, 11.4] as [number, number, number] };
/** Split toning (warm highlights, cold shadows) used to be two blended CSS layers over the canvas. */
const GRADE: Grade = { contrast: 1.08, saturate: 1.05, split: 1, lift: [0.01, 0.006, 0.006], air: { mist: 0.011, height: 4.5, mistColor: "#4b3634", sun: [0, 0.08, -1], glow: "#b0603c", scatter: 0.55, focus: 9 } };
const MOON: [number, number, number] = [-5, 11, -30];

function Loop({ sim, input, shake, rung, onHud, onEvent }: {
  sim: React.RefObject<BikeSim>;
  input: React.RefObject<Input>;
  shake: React.RefObject<number>;
  /** When the bell last rang (`performance.now()`), for the ring on the street. */
  rung: React.RefObject<number>;
  onHud: (h: BikeHudState) => void;
  onEvent: (type: "dilemma" | "done" | "impact", outcome?: BikeOutcome) => void;
}) {
  const since = useRef(0);
  useEffect(() => () => streetSound.stop(), []);
  useFrame((_, delta) => {
    const s = sim.current;
    const dt = isFrozen() || craning() ? 0 : Math.min(delta, 0.05);
    const bell = input.current.bell;
    input.current.bell = false;
    intensity(bikeDanger(s));
    const fire = fireHeard(s.x, s.z);
    streetSound.hear(fire.near, fire.from, s.status === "play" ? s.v / TUNING.bike.rideSpeed : 0);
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
    since.current += dt;
    if (since.current > 0.1) {
      since.current = 0;
      const goal = s.choice === "zoeken" ? STREET.ruin.z : STREET.shelterZ;
      onHud({
        timeLeft: s.timeLeft,
        safe: peopleSafe(s),
        behind: s.groups.reduce((n, g, i) => n + (g.state === "following" ? STREET.groups[i].n : 0), 0),
        warning: s.bombs.some((b) => Math.hypot(b.x - s.x, b.z - s.z) < TUNING.bike.bombRadius + 6),
        near: s.groups.some((g, i) => g.state === "scared" && inEarshot(s, i)) ? "schuilen" : s.groups.some((_, i) => inEarshot(s, i)) ? "wachten" : false,
        stuck: against(s),
        missed: peopleMissed(s),
        searching: s.choice === "zoeken",
        dist: s.z - goal,
      });
    }
  });
  return null;
}

export function BikeGame() {
  const { go, finishTask, advance, decide, scoreGame } = useGameStore();
  const flags = useGameStore((s) => s.flags);
  const kees = flags["ch2.kees"] === "mee";
  const cast = echoesFor(5, flags, "cast")[0]?.text;
  const sim = useRef<BikeSim>(createBike());
  const input = useRef<Input>({ L: false, R: false, bell: false });
  const shake = useRef(0);
  const rung = useRef(-9999);
  const [phase, setPhase] = useState<"intro" | "play" | "dilemma" | "done">("intro");
  const oneButton = useGameStore((s) => s.settings.oneButton);
  const [hud, setHud] = useState<BikeHudState>(BIKE_HUD_START);
  const [outcome, setOutcome] = useState<BikeOutcome>("allen");
  const [brought, setBrought] = useState(0);
  const [flash, setFlash] = useState(false);

  const steer = useCallback((side: "L" | "R", down: boolean) => {
    if (down) wakeUp();
    input.current[side] = down;
  }, []);
  const bell = useCallback(() => (wakeUp(), void (input.current.bell = true)), []);
  const release = useCallback(() => void (input.current = { L: false, R: false, bell: false }), []);
  useRelease(release);

  useEffect(() => {
    const key = (e: KeyboardEvent, down: boolean) => {
      if (e.key === "ArrowLeft") steer("L", down);
      if (e.key === "ArrowRight") steer("R", down);
      if (e.code === "Space" && down && !e.repeat) bell();
    };
    const kd = (e: KeyboardEvent) => key(e, true);
    const ku = (e: KeyboardEvent) => key(e, false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => (window.removeEventListener("keydown", kd), window.removeEventListener("keyup", ku), ambience.stop());
  }, [steer, bell]);

  const start = () => {
    unlockAudio();
    sfx.paper();
    ambience.start();
    sfx.siren();
    sim.current = createBike();
    sim.current.status = "play";
    // Dev aid: /?z=-60 starts further down the street (ignored in production builds).
    const z = process.env.NODE_ENV !== "production" ? Number(new URLSearchParams(window.location.search).get("z")) : 0;
    if (z < 0) (sim.current.z = z), endCrane();
    // Dev aid: /?bomb=1 drops a bomb a few metres ahead at once (to see the impact).
    if (process.env.NODE_ENV !== "production" && new URLSearchParams(window.location.search).has("bomb")) {
      sim.current.nextBomb = 0.01;
    }
    // dev aid: scripts can pose the scene
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __sim: sim.current });
    release();
    setHud(BIKE_HUD_START);
    setPhase("play");
  };

  const onEvent = useCallback(
    (type: "dilemma" | "done" | "impact", result?: BikeOutcome) => {
      if (type === "impact") {
        setFlash(true);
        window.setTimeout(() => setFlash(false), 90);
      }
      if (type === "dilemma") setPhase("dilemma");
      if (type === "done" && result) {
        const along = peopleBrought(sim.current);
        setOutcome(result);
        setBrought(along);
        finishTask("ch5.task", result);
        scoreGame(5, bikeStars(result, along));
        setPhase("done");
      }
    },
    [finishTask, scoreGame],
  );

  const pick = (key: "A" | "B") => {
    decide("ch5.puin", key);
    resolveDilemma(sim.current, key === "A" ? "zoeken" : "groep");
    release();
    setPhase("play");
  };

  const ending = bikeEnding(outcome, flags["ch5.puin"] === "zoeken", brought);
  // Memoised so the HUD (10 updates a second) never re-renders the 3D scene.
  const scene = useMemo(
    () => (
      <>
        <color attach="background" args={["#352a35"]} />
        <fog attach="fog" args={["#3d2d38", 22, 330]} />
        {/* the low sun behind the burning yard rakes down the street: long shadows toward the camera */}
        <Night
          moon={MOON}
          focus={(out) => out.set(sim.current.x * 0.4, 0, sim.current.z - 12)}
          extent={34}
          keyColor="#ffb274"
          keyIntensity={3.0}
          fillColor="#8492b4"
          fillIntensity={1.5}
          skyEnv={false}
        />
        <BikeWorld sim={sim} />
        <BikeActors sim={sim} kees={kees} shake={shake} rung={rung} />
        <Contact />
        <Loop sim={sim} input={input} shake={shake} rung={rung} onHud={setHud} onEvent={onEvent} />
      </>
    ),
    [kees, onEvent],
  );

  return (
    <div className="absolute inset-0 touch-none overflow-hidden bg-night">
      <GameCanvas camera={CAMERA} grade={GRADE}>
        {scene}
      </GameCanvas>
      <Cinema warm grain={0.08} />
      <PauseLayer active={phase === "play"} title="Vluchtspoor bij het Station" onRestart={start} />
      <div className="pointer-events-none absolute inset-0 transition-opacity duration-300" style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,230,190,.95), rgba(255,160,70,.6) 60%, rgba(255,120,40,.3))", opacity: flash ? 0.85 : 0, transitionDuration: flash ? "40ms" : "500ms" }} />
      {phase === "play" && (
        <BikeHud hud={hud} onSteer={steer} onBell={bell} onBrake={oneButton ? (on) => (steer("L", on), steer("R", on)) : undefined} />
      )}

      <AnimatePresence>
        {phase === "dilemma" && (
          <OverScene key="dilemma">
            <div className="-rotate-1 bg-parchment px-5 py-4 text-ink shadow-[0_14px_30px_rgba(0,0,0,.55)]">
              <p className="m-0 font-type text-[length:calc(14.5px*var(--ts,1))] leading-[1.55]">Een man springt voor je wiel en grijpt je stuur. Zijn handen zijn grijs van het stof.</p>
              <p className="m-0 mt-2 font-news text-[length:calc(17px*var(--ts,1))] italic leading-[1.4]">‘Verderop, ons huis. Mijn vrouw ligt eronder!’ Achter je roept Gerrit dat de groep nú de kelder in moet.</p>
            </div>
            <Dilemma id="ch5.puin" ready onPick={pick} />
          </OverScene>
        )}
        {(phase === "intro" || phase === "done") && (
          <Briefing
            key={phase}
            earned={phase === "done" ? { id: 5, got: bikeStars(outcome, brought) } : undefined}
            label={phase === "intro" ? "26 november 1944 · 16:44" : ending.label}
            title={phase === "intro" ? <>Vluchtspoor <span className="italic text-ochre">bij het station</span></> : ending.title}
            main={phase === "intro" ? { label: "OP DE FIETS", onClick: start } : { label: "LEES DE KRANT", onClick: () => (sfx.paper(), advance()) }}
            other={phase === "intro" ? { label: "TERUG NAAR HET DOSSIER", onClick: () => go("dossier") } : { label: "NOG EEN KEER", onClick: start }}
          >
            {phase === "intro" ? (
              <Rules
                lines={[
                  "Stuur met links en rechts om het puin heen. Beide vasthouden is remmen.",
                  "Bel bij mensen langs de straat: wie je hoort, loopt achter je aan.",
                  "Hoor je het fluiten, blijf dan uit het rode vlak. Anders stuift iedereen uiteen.",
                  "Breng ze naar de schuilkelder voordat de aanval voorbij is.",
                  cast,
                ]}
              />
            ) : (
              <Ending>{ending.body}</Ending>
            )}
          </Briefing>
        )}
      </AnimatePresence>
    </div>
  );
}
