"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { TUNING } from "@/game/tuning";
import { roofStars } from "@/game/stars";
import { useGameStore } from "@/store/useGameStore";
import { prefersStill } from "@/lib/still";
import { ambience, sfx, unlockAudio } from "@/lib/sound";
import { Briefing, Ending, Rules } from "@/components/ui/Briefing";
import { Spotted } from "@/components/ui/Spotted";
import { RoofActors } from "./RoofActors";
import { RoofHud, ROOF_HUD_START, type RoofHudState } from "./RoofHud";
import { HendrikKnows } from "./HendrikKnows";
import { RoofLoop, type RoofPress } from "./RoofLoop";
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
import { HOUSES, ridgeAt } from "./layout";
import { ROOF, createRoof, type RoofOutcome, type RoofSim } from "./sim";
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
  air: { mist: 0.2, height: 2.9, mistColor: "#33465c", sun: [1, 0.12, -0.25], glow: "#6f8aa8", scatter: 0.4, focus: 5 },
};
/** Ahead of the courier and a little to the right: the wet tiles shine toward the camera. */
const MOON: [number, number, number] = [17, 22, 7];

export function RoofGame() {
  const { go, finishTask, advance, scoreGame } = useGameStore();
  const kees = useGameStore((s) => s.flags["ch2.kees"] === "mee");
  // Willem's key to the church attic (chapter 1): you start two roofs further.
  const startCover = useGameStore((s) => (s.flags["ch1.pass"] === "glazen" ? 2 : 0));
  const sim = useRef<RoofSim>(createRoof(kees, startCover));
  // A dim lamp behind a few blackout curtains.
  useWindowGlow(0.55);
  const input = useRef<RoofPress>({ tap: false, downAt: 0 });
  const dark = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"intro" | "play" | "caught" | "arrive" | "done">("intro");
  const [hud, setHud] = useState<RoofHudState>(ROOF_HUD_START);
  const [outcome, setOutcome] = useState<RoofOutcome>("ongezien");

  const down = useCallback(() => {
    wakeUp();
    input.current.tap = true;
    input.current.downAt = performance.now();
  }, []);
  const up = useCallback(() => void (input.current.downAt = 0), []);
  const release = useCallback(() => void (input.current = { tap: false, downAt: 0 }), []);
  useRelease(release);

  useEffect(() => {
    const kd = (e: KeyboardEvent) => e.code === "Space" && !e.repeat && down();
    const ku = (e: KeyboardEvent) => e.code === "Space" && up();
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => (window.removeEventListener("keydown", kd), window.removeEventListener("keyup", ku), ambience.stop());
  }, [down, up]);

  const start = () => {
    unlockAudio();
    sfx.paper();
    ambience.start();
    release();
    sim.current = createRoof(kees, startCover);
    sim.current.status = "play";
    // Dev aid: /?cover=7 starts further along the roofs (ignored in production builds).
    const c = process.env.NODE_ENV !== "production" ? Number(new URLSearchParams(window.location.search).get("cover")) : 0;
    if (c > 0 && c < ROOF.covers.length - 1) (Object.assign(sim.current, { cover: c, x: ROOF.covers[c] }), endCrane());
    // dev aid: scripts can pose the courier (e.g. halfway over an alley, with status "ready")
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __sim: sim.current, __houses: HOUSES });
    setHud({ ...ROOF_HUD_START, kees });
    setPhase("play");
  };

  const onEvent = useCallback(
    (type: "caught" | "respawn" | "done", result?: RoofOutcome) => {
      if (type === "caught") setPhase("caught");
      if (type === "respawn") setPhase("play");
      if (type === "done" && result) {
        setOutcome(result);
        finishTask("ch2.task", result);
        scoreGame(2, roofStars(result));
        // the last pictures first; the story follows when they have been seen
        if (prefersStill()) (settle(sim.current), setPhase("done"));
        else setPhase("arrive");
      }
    },
    [finishTask, scoreGame],
  );

  const ending = outcome === "telaat" && hud.caught >= TUNING.rooftop.maxCaught ? DRIVEN_OFF : ENDINGS[outcome];
  const x0 = ROOF.covers[startCover];
  const camera = useMemo(() => ({ fov: 58, near: 0.5, far: 420, position: [x0 - 12, ridgeAt(x0) + 5.2, 4.2] as [number, number, number] }), [x0]);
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
        <RoofActors sim={sim} />
        <RoofLoop sim={sim} input={input} dark={dark} onHud={setHud} onEvent={onEvent} />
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
      <PauseLayer active={phase === "play" || phase === "caught" || phase === "arrive"} title="Over de daken" onRestart={start} at="right-4 top-[calc(max(30px,env(safe-area-inset-top))+90px)]" />
      {(phase === "play" || phase === "caught") && <RoofHud hud={hud} onDown={down} onUp={up} />}

      <AnimatePresence>
        {phase === "arrive" && <HendrikKnows key="arrive" sim={sim} onDone={() => setPhase("done")} />}
        {phase === "caught" && <Spotted key="caught" why="Te lang in het licht." then={hud.caught >= TUNING.rooftop.maxCaught ? "De daken zijn niet meer veilig." : "Terug achter de schoorsteen."} />}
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
                  "Tik om naar de volgende schoorsteen te rennen.",
                  "Achter een schoorsteen ziet niemand je. Wacht tot het zoeklicht weg is.",
                  "Komt het licht toch: houd vast en ga plat op de pannen liggen.",
                  "Om acht uur begint de spertijd. Dan moet Hendrik gewaarschuwd zijn.",
                  kees && "Kees loopt achter je aan en fluistert wanneer het veilig is.",
                  startCover > 0 && "Willems sleutel van de kerkzolder: je begint twee daken verder.",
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
