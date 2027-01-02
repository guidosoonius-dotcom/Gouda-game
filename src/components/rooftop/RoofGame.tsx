"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { TUNING } from "@/game/tuning";
import { roofStars } from "@/game/stars";
import { useGameStore } from "@/store/useGameStore";
import { prefersStill } from "@/lib/still";
import { roofSfx } from "@/lib/roofSound";
import { ambience, sfx, unlockAudio } from "@/lib/sound";
import { Briefing, Ending, Rules } from "@/components/ui/Briefing";
import { RoofActors } from "./RoofActors";
import { Drag } from "./Drag";
import { Marks } from "./Marks";
import { Contact } from "@/components/canal/Contact";
import { RoofCamera } from "./RoofCamera";
import { RoofHud } from "./RoofHud";
import { ROOF_HUD_START, type RoofHudState } from "./words";
import { HendrikKnows } from "./HendrikKnows";
import { RoofLoop, type RoofPull } from "./RoofLoop";
import { ALLEY, settle } from "./arrive";
import { heroLight } from "./heroLight";
import { RoofWorld } from "./RoofWorld";
import { Cinema, Night } from "@/components/canal/Night";
import { Sky } from "@/components/canal/Sky";
import { RoofSkyline } from "./RoofSkyline";
import { PauseLayer } from "@/components/ui/PauseLayer";
import { GameCanvas, type Grade } from "@/components/canal/GameCanvas";
import { useWindowGlow } from "@/components/canal/Kit";
import { RoofLife } from "./RoofLife";
import { START } from "./course";
import { RIDGE_Z, ridgeAt } from "./layout";
import { createRoof, place, type RoofEvent, type RoofOutcome, type RoofSim } from "./sim";
import { endCrane, wakeUp } from "@/components/canal/crane";
import { useRelease } from "@/lib/pause";

const ENDINGS: Record<RoofOutcome, { title: string; body: string }> = {
  ongezien: { title: "Niemand keek omhoog", body: "Je tikt op het dakraam. Hendrik kijkt op van de pers en begrijpt het meteen." },
  gezien: { title: "Gezien, maar op tijd", body: "Beneden klinkt een fluit. Je laat je door het dakraam zakken. ‘Controle,’ zeg je. Meer is niet nodig." },
  telaat: { title: "De klok slaat acht", body: "Te laat voor de daken. Je neemt de steeg en bonst op de achterdeur, terwijl aan de voorkant al wordt aangebeld." },
};

/** Seen three times: the clock has not run out, but the roofs are no longer safe. */
const DRIVEN_OFF = { title: "De daken zijn niet meer veilig", body: "Alle lichten zoeken nu naar jou. Je laat je zakken in een steeg, wacht tot de laarzen voorbij zijn en bonst op de achterdeur, terwijl aan de voorkant al wordt aangebeld." };

/** Mist fills the streets below the roofs and glows toward the moon. */
const GRADE: Grade = {
  contrast: 1.12, saturate: 1.06, night: 0.55, lift: [0.012, 0.016, 0.026],
  air: { mist: 0.045, height: 2.4, mistColor: "#33465c", sun: [1, 0.12, -0.25], glow: "#6f8aa8", scatter: 0.4, focus: 5 },
};
/** Ahead of the courier and a little to the right: the wet tiles shine toward the camera. */
const MOON: [number, number, number] = [17, 22, 7];

/** Keys: which way, and with shift or space at a run. */
const KEYS: Record<string, [number, number]> = { ArrowUp: [1, 0], KeyW: [1, 0], ArrowDown: [-1, 0], KeyS: [-1, 0], ArrowLeft: [0, -1], KeyA: [0, -1], ArrowRight: [0, 1], KeyD: [0, 1] };
const DEV = process.env.NODE_ENV !== "production";

/** What the thumb or the keys ask for; it all stops when the phone is locked or the game is paused. */
function usePull(pull: React.RefObject<RoofPull>) {
  const held = useRef(new Set<string>());
  const release = useCallback(() => {
    held.current.clear();
    pull.current = { ahead: 0, side: 0, hold: false };
  }, [pull]);
  useRelease(release);
  useEffect(() => {
    const keys = held.current;
    const steer = () => {
      const fast = ["ShiftLeft", "ShiftRight", "Space"].some((k) => keys.has(k));
      let [ahead, side] = [0, 0];
      for (const k of keys) (ahead += KEYS[k]?.[0] ?? 0), (side += KEYS[k]?.[1] ?? 0);
      const far = Math.hypot(ahead, side) || 1;
      const much = fast ? 1 : 0.5;
      pull.current = { ahead: (ahead / far) * much, side: (side / far) * much, hold: fast || ahead > 0 };
    };
    const change = (down: boolean) => (e: KeyboardEvent) => {
      if (!KEYS[e.code] && !/^Shift|^Space/.test(e.code)) return;
      // (a focused button keeps its space bar)
      if (e.code === "Space" && (e.target as HTMLElement | null)?.tagName === "BUTTON") return;
      e.preventDefault();
      if (down) (keys.add(e.code), wakeUp());
      else keys.delete(e.code);
      steer();
    };
    const [kd, ku] = [change(true), change(false)];
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => (window.removeEventListener("keydown", kd), window.removeEventListener("keyup", ku));
  }, [pull]);
  return release;
}

export function RoofGame() {
  const { go, finishTask, advance, scoreGame } = useGameStore();
  const kees = useGameStore((s) => s.flags["ch2.kees"] === "mee");
  const oneButton = useGameStore((s) => s.settings.oneButton);
  // Willem's key to the church attic (chapter 1): you start two roofs further.
  const from = useGameStore((s) => (s.flags["ch1.pass"] === "glazen" ? 1 : 0));
  const sim = useRef<RoofSim>(createRoof(kees, from));
  // A dim lamp behind a few blackout curtains.
  useWindowGlow(0.55);
  const pull = useRef<RoofPull>({ ahead: 0, side: 0, hold: false });
  const one = useRef(oneButton);
  const marks = useRef<RoofEvent[]>([]);
  const dark = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"intro" | "play" | "arrive" | "done">("intro");
  const [hud, setHud] = useState<RoofHudState>(ROOF_HUD_START);
  const [outcome, setOutcome] = useState<RoofOutcome>("ongezien");
  const release = usePull(pull);
  useEffect(() => void (one.current = oneButton), [oneButton]);
  useEffect(() => () => (ambience.stop(), roofSfx.stop()), []);

  const onPull = useCallback((ahead: number, side: number) => void (pull.current = { ahead, side, hold: false }), []);
  const onHold = useCallback((hold: boolean) => {
    if (hold) wakeUp();
    pull.current = { ahead: 0, side: 0, hold };
  }, []);

  const start = () => {
    unlockAudio();
    sfx.paper();
    ambience.start();
    release();
    sim.current = createRoof(kees, from);
    sim.current.status = "play";
    // Dev aid: /?roof=1&x=78&dz=2 starts further along, so many metres below the ridge (ignored in production builds).
    const q = new URLSearchParams(DEV ? window.location.search : "");
    if (q.has("x")) (place(sim.current, Number(q.get("x")), Number(q.get("dz") ?? 0.1)), endCrane());
    if (DEV) Object.assign(window, { __sim: sim.current, __pull: pull });
    setHud({ ...ROOF_HUD_START });
    setPhase("play");
  };

  const onEvent = useCallback(
    (type: "seen" | "hide" | "raid" | "done", result?: RoofOutcome) => {
      if (type !== "done" || !result) return;
      setOutcome(result);
      finishTask("ch2.task", result);
      scoreGame(2, roofStars(result));
      // the last pictures first; the story follows when they have been seen
      if (prefersStill()) (settle(sim.current), setPhase("done"));
      else setPhase("arrive");
    },
    [finishTask, scoreGame],
  );

  const ending = outcome === "telaat" && hud.caught >= TUNING.rooftop.maxCaught ? DRIVEN_OFF : ENDINGS[outcome];
  const x0 = START[from];
  const camera = useMemo(() => ({ fov: TUNING.rooftop.camera.fov, near: 0.3, far: 420, position: [x0 - 5, ridgeAt(x0) + 3, RIDGE_Z + 1] as [number, number, number] }), [x0]);
  // Memoised so the HUD (10 updates a second) never re-renders the 3D scene.
  const scene = useMemo(
    () => (
      <>
        <color attach="background" args={["#1a2430"]} />
        <fogExp2 attach="fog" args={["#1a2430", 0.0065]} />
        <Night moon={MOON} focus={(out) => out.set((sim.current.end?.cut ? ALLEY.x : sim.current.x) + 9, ridgeAt(sim.current.x), 0)} subject={(out, light) => heroLight(sim.current, out, light)} extent={34} keyIntensity={3} skyEnv={false} />
        <Sky from="rooftop" yaw={-Math.PI / 2} turn={0.1} dist={380} width={420} height={281} y={92} env={0.9} tint="#8fa9cf" sat={0.4} haze="#2a3c50" hazeTop={0.3} />
        <RoofSkyline />
        <RoofWorld sim={sim} />
        <RoofLife sim={sim} />
        {/* first the rules, then who and what they move, and the camera last: it follows what it sees */}
        <RoofLoop sim={sim} pull={pull} oneButton={one} dark={dark} onHud={setHud} onEvent={onEvent} marks={marks} />
        <RoofActors sim={sim} />
        <Marks sim={sim} events={marks} />
        <RoofCamera sim={sim} />
        <Contact />
      </>
    ),
    [onEvent],
  );
  return (
    <div className="absolute inset-0 touch-none overflow-hidden bg-night">
      <GameCanvas id="roof" camera={camera} grade={GRADE}>
        {scene}
      </GameCanvas>

      <Cinema grain={0.1} />
      <div ref={dark} className="pointer-events-none absolute inset-0 bg-night opacity-0" />
      <PauseLayer active={phase === "play" || phase === "arrive"} title="Over de daken" onRestart={start} at="right-4 top-[calc(max(30px,env(safe-area-inset-top))+54px*var(--ts,1)+74px)]" />
      {phase === "play" && !oneButton && <Drag onPull={onPull} onDown={wakeUp} />}
      {phase === "play" && <RoofHud hud={hud} oneButton={oneButton} onHold={onHold} />}

      <AnimatePresence>
        {phase === "arrive" && <HendrikKnows key="arrive" sim={sim} onDone={() => setPhase("done")} />}
        {(phase === "intro" || phase === "done") && (
          <Briefing
            key={phase}
            earned={phase === "done" ? { id: 2, got: roofStars(outcome) } : undefined}
            label={phase === "intro" ? "November 1942 · 19:52" : outcome === "telaat" ? "Bij de achterdeur" : "Bij het dakraam"}
            title={phase === "intro" ? <>Over <span className="italic text-ochre">de daken</span></> : ending.title}
            main={phase === "intro" ? { label: "HET DAK OP", onClick: start } : { label: "LEES DE KRANT", onClick: () => (sfx.paper(), advance()) }}
            other={phase === "intro" ? { label: "TERUG NAAR HET DOSSIER", onClick: () => go("dossier") } : { label: "NOG EEN KEER", onClick: start }}
          >
            {phase === "intro" ? (
              <Rules
                lines={[
                  oneButton ? "Houd de knop vast om te gaan. Je zoekt zelf het donker en springt zelf." : "Sleep met je duim. Een klein stukje is sluipen, ver is rennen.",
                  "Laat los en je duikt weg. Wie stil ligt, lijkt een schoorsteen.",
                  "Rennen is snel, maar ze horen je. Dan komt het zoeklicht kijken.",
                  kees ? "Kees gaat voorop. Hij trekt je op bij de breedste steeg, maar twee maken meer lawaai dan één." : "Je bent alleen. Stil, maar niemand helpt je over de breedste steeg.",
                  from > 0 && "Willems sleutel van de kerkzolder: je begint twee daken verder.",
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
