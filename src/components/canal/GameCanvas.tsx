"use client";

import { memo, Suspense, useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame, useThree, type CanvasProps } from "@react-three/fiber";
import { useIsPresent } from "motion/react";
import * as THREE from "three";
import { DetailMaps } from "./DetailMaps";
import { applyAir } from "./air";
import { setCurtain, useCurtain, warmAlso, warmJobs } from "./curtain";
import { applyGrade, type Grade } from "./grade";
import { Painter } from "./paint";
import type { SceneId } from "./quality";
import { TUNING } from "@/game/tuning";
import { usePaused } from "@/lib/pause";
import { letGo } from "@/lib/sound";
import { useGameStore } from "@/store/useGameStore";

export type { Grade };
const G = TUNING.gfx;

/** Draws the scene, plain or with the extras for fast phones, at a resolution this phone can keep up with (`paint.ts`). */
function Picture({ id, grade, by }: { id: SceneId; grade: Grade; by: RefObject<Painter | null> }) {
  const { gl, setDpr } = useThree();
  const extra = useGameStore((s) => s.settings.extra);
  const hifi = useGameStore((s) => s.settings.hifi);
  const [painter] = useState(() => new Painter(gl, id, grade, setDpr));
  useEffect(() => painter.choose(extra, hifi), [painter, extra, hifi]);
  useEffect(() => {
    const off = warmAlso(() => painter.warm());
    by.current = painter;
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __painter: painter });
    return () => (off(), painter.dispose());
  }, [painter, by]);
  // a priority above 0: from now on this draws the picture, not the library
  useFrame(({ scene, camera }, dt) => painter.paint(scene, camera as THREE.PerspectiveCamera, dt), 1);
  return null;
}

/**
 * Compiles every shader the scene will need before the first frame, including those of things that are
 * hidden until later (a bomb, a flash, a fallen star), so no material compiles in the middle of the
 * action. Uses parallel compilation where the browser has it: the page stays quick meanwhile.
 */
function Warmup({ onBuilt }: { onBuilt: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let gone = false;
    const hidden: THREE.Object3D[] = [];
    scene.traverse((o) => {
      if (!o.visible && !(o as THREE.Light).isLight) {
        hidden.push(o);
        o.visible = true;
      }
    });
    // compile() collects the materials synchronously, so the hidden objects can go away again at once
    const done = gl.compileAsync(scene, camera);
    hidden.forEach((o) => (o.visible = false));
    const late = setTimeout(onBuilt, G.curtainMax * 1000);
    done
      .then(async () => {
        for (const job of warmJobs()) if (!gone) await job(gl);
      })
      .catch(() => undefined)
      .then(() => !gone && onBuilt());
    return () => ((gone = true), clearTimeout(late));
  }, [gl, scene, camera, onBuilt]);
  return null;
}

/**
 * The canvas of the 3D minigames: one place for resolution, antialiasing, shadows, the grade, the
 * extras for fast phones and the shader warm-up. Memoised: give it memoised children so that the HUD,
 * which updates ten times a second, never re-renders the scene.
 */
export const GameCanvas = memo(function GameCanvas({ id, camera, grade, children }: { id: SceneId; camera: CanvasProps["camera"]; grade: Grade; children: ReactNode }) {
  // the grade must be in place before the first shader compiles
  useState(() => (applyGrade(grade), applyAir(grade.air)));
  // a siren or an aircraft does not follow you to the map
  useEffect(() => letGo, []);
  // paused: keep the last picture, draw nothing (the clock and the battery both rest)
  const paused = usePaused();
  // on the way out too: a still picture fades smoothly, also on a slow phone
  const present = useIsPresent();
  // nothing is drawn until the shaders are there, or until it has taken too long
  const [built, setBuilt] = useState(false);
  const onBuilt = useCallback(() => setBuilt(true), []);
  // a phone short of memory takes the picture away (often while another app is in front): build a new one behind
  // the curtain; the game itself is kept outside the canvas and goes on where it was
  const [life, setLife] = useState(0);
  const painter = useRef<Painter>(null);
  useEffect(() => {
    const lost = () => (painter.current?.lost(), setCurtain(false), setBuilt(false), setLife((n) => n + 1));
    document.addEventListener("webglcontextlost", lost, true);
    return () => (document.removeEventListener("webglcontextlost", lost, true), setCurtain(false));
  }, []);
  return (
    <>
      <Canvas
        key={life}
        frameloop={paused || !present || !built ? "never" : "always"}
        shadows="percentage"
        dpr={typeof window === "undefined" ? 1 : Math.min(G.dprStart, window.devicePixelRatio || 1)}
        camera={camera}
        gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.CustomToneMapping }}
        // Checking each shader for errors waits for it to finish compiling, which turns parallel
        // compilation back into a stall. Development keeps the check; players do not need it.
        onCreated={({ gl }) => void (gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production")}
      >
        <Suspense fallback={null}>
          <DetailMaps />
          {children}
          <Picture id={id} grade={grade} by={painter} />
          <Warmup onBuilt={onBuilt} />
        </Suspense>
      </Canvas>
      <Cloth />
    </>
  );
});

/** The curtain itself: a cloth that fades away. (A canvas that is faded in instead can show holes in Chrome.) */
function Cloth() {
  const open = useCurtain();
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 bg-slate ${open ? "invisible opacity-0" : ""}`}
      style={{ transition: open ? `opacity ${G.curtainFade}s ease-out, visibility 0s ${G.curtainFade}s` : "none" }}
    />
  );
}
