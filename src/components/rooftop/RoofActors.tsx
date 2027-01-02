"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { spotCaster } from "@/components/canal/Kit";
import { type Figure, useFigure } from "@/components/canal/Figure";
import { crouch, hang, leap, prone, teeter } from "@/components/canal/poses";
import { crane } from "@/components/canal/crane";
import { TUNING } from "@/game/tuning";
import { nightSfx } from "@/lib/nightSound";
import { endView, textView } from "./arrive";
import { finale } from "./finale";
import { HOUSES, RIDGE_Z, hideAt, houseAt, ridgeAt, roofAt, stride } from "./layout";
import { SHOT, film } from "./moves/film";
import { ROOF, speedOf, type Leap, type RoofSim } from "./sim";

interface Runner {
  group: THREE.Group | null;
  /** Height of the feet, smoothed a little for the camera. */
  y: number;
  air: number;
  /** Seconds into the run clip. */
  phase: number;
  run: number;
  flat: number;
  /** Offset from the ridge line to the dark side of the chimney, eased. */
  hide: { x: number; z: number };
}
const dark = { x: 0, z: 0 };
const runner = (): Runner => ({ group: null, y: ridgeAt(0), air: 0, phase: 0, run: 0, flat: 0, hide: { x: 0, z: 0 } });
/** Lying flat, the courier slides this far down the front slope, out of sight of the towers. */
const FLAT_DZ = 0.5;
/** Feet on the ridge tiles, not in them. */
const SOLE = 0.06;
/** Who crouches on the far side of a chimney drops off the left edge of a narrow screen: the view turns that way (m to
 *  the left at the point it looks at, for every metre they are aside). With Kees along, and he keeps farther aside, more. */
const ASIDE = { alone: 1.6, kees: 2.3, behind: 0.9 };

const WIDE = process.env.NODE_ENV !== "production" && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("cam") === "wide";

/** The courier (and Kees), running the ridges, jumping the alleys, ducking and lying flat. */
export function RoofActors({ sim }: { sim: React.RefObject<RoofSim> }) {
  const me = useFigure("koerier");
  const kees = useFigure("koerier", 0.84);
  const a = useRef(runner());
  const b = useRef(runner());
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(7, ridgeAt(0) + 0.3, RIDGE_Z));
  const eye = useRef(new THREE.Vector3(0, 0, 4.2));
  const aim = useRef(new THREE.Vector3());
  const spot = useRef(new THREE.Vector3());
  const goal = useRef(new THREE.Vector3());

  const animate = (r: Runner, fig: Figure, x: number, moving: boolean, flat: boolean, dt: number, steps: boolean, leapState: Leap = "none", hanging = 0, chimney: number | null = null, behind = 1) => {
    // hesitating at an edge or hanging from one is not running
    const running = moving && !flat && leapState !== "balk" && hanging <= 0;
    const pace = speedOf(sim.current);
    const stretch = fig.stretch("run", pace);
    if (running) {
      // two footfalls per cycle of the clip; none in the air
      const half = fig.duration("run") / 2;
      const before = Math.floor(r.phase / half);
      r.phase += fig.steps("run", pace * dt, stretch);
      if (steps && r.air < 0.05 && Math.floor(r.phase / half) !== before) nightSfx.step();
    }
    const k = 1 - Math.exp(-12 * dt);
    r.run += ((running ? 1 : 0) - r.run) * k;
    r.flat += ((flat ? 1 : 0) - r.flat) * k;
    const st = stride(x);
    if (steps && r.air > 0.3 && st.air === 0) nightSfx.land();
    r.air = st.air;
    // waiting at a chimney: on the side the searchlight does not reach
    if (chimney === null) dark.x = dark.z = 0;
    else hideAt(chimney, sim.current.t, dark);
    const ease = 1 - Math.exp(-(chimney === null ? 9 : 5) * dt);
    r.hide.x += (dark.x * behind + (chimney === null ? 0 : chimney - x) - r.hide.x) * ease;
    r.hide.z += (dark.z * behind - r.hide.z) * ease;
    const dz = FLAT_DZ * r.flat + r.hide.z;
    const feet = st.air > 0 ? st.y : roofAt(x + r.hide.x, dz);
    r.y += (feet - r.y) * (1 - Math.exp(-20 * dt));
    // hanging from the far edge after a jump that came too early: pulled up as `hanging` runs out
    const h = Math.min(1, hanging / TUNING.rooftop.scramble);
    const edge = HOUSES[houseAt(x)].x0;
    const hx = h > 0 ? edge - 0.1 + (x - edge + 0.1) * (1 - h) ** 2 : x;
    r.group?.position.set(hx + r.hide.x, feet + SOLE - 0.85 * h * h, RIDGE_Z + dz);
    fig.root.rotation.x = r.flat * 1.42;
    fig.root.position.y = r.flat * 0.16;
    fig.begin();
    fig.clip("run", r.phase, r.run * stretch);
    // in the air over an alley: legs split, arms out
    fig.blend(st.air * r.run, (f) => leap(f, Math.min(1, st.gap / 2)));
    // crouched behind the chimney, upright while running, prone when lying flat
    fig.blend((1 - r.run) * (1 - r.flat), crouch);
    fig.blend(r.flat, prone);
    if (leapState === "balk") fig.blend(1, (f) => teeter(f, performance.now() / 1000));
    if (h > 0) fig.blend(Math.min(1, h * 1.6), hang);
  };

  useFrame((_, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    if (SHOT) return a.current.group && film(me.bone, me.root, a.current.group, camera as THREE.PerspectiveCamera, s, dt);
    const at = ROOF.covers[s.cover];
    const chimney = !s.moving && Math.abs(s.x - at) < 0.3 ? at : null;
    const e = s.end && (s.end.kind !== "steeg" || s.end.cut) ? s.end : null;
    if (e) {
      if (a.current.group) finale(a.current.group, me, e, 0);
      if (b.current.group) finale(b.current.group, kees, e, 1);
    } else {
      for (const [r, there] of [[a, true], [b, s.kees]] as const) if (r.current.group) Object.assign(r.current.group, { visible: there }).rotation.y = Math.PI / 2;
      animate(a.current, me, s.x, s.moving, s.flat, dt, true, s.leap, s.hang, chimney);
      if (s.kees) animate(b.current, kees, s.x - (s.moving ? TUNING.rooftop.keesGap : 0.9), s.moving, s.flat, dt, false, "none", 0, chimney, 1.75);
    }

    // Camera: behind and above the courier, looking along the roofs toward the next chimneys.
    const ease = 1 - Math.exp(-2.8 * dt);
    const ridge = a.current.y;
    const cam = eye.current;
    cam.x += (s.x - 12 - cam.x) * ease;
    // above whatever roof lies between the camera and the courier
    const over = Math.max(ridge, ridgeAt(s.x - 4) - 0.6, ridgeAt(s.x - 9) - 1.2);
    // far behind (a dev start further along): jump there instead of gliding over half the town
    if (cam.y === 0 || Math.abs(s.x - 12 - cam.x) > 25) {
      cam.set(s.x - 12, over + 5.2, cam.z);
      look.current.set(s.x + 7, ridge + 0.3, RIDGE_Z);
    }
    cam.y += (over + 5.2 - cam.y) * ease;
    look.current.x += (s.x + 7 - look.current.x) * ease;
    look.current.y += (ridge + 0.3 - look.current.y) * ease;
    const aside = Math.max(0, -a.current.hide.z) * (s.kees ? ASIDE.kees : ASIDE.alone) + (s.kees ? ASIDE.behind : 0);
    look.current.z += (RIDGE_Z - aside - look.current.z) * ease;
    // the opening: close behind the courier at the chimney, with the towers and the church ahead
    const up = crane(s.status === "ready", dt);
    const drift = Math.sin(performance.now() / 4600) * 0.3;
    camera.position.set(s.x - 6.6 + drift, ridge + 1.2, RIDGE_Z + 0.95 - drift * 0.5).lerp(cam, up);
    camera.position.y += Math.sin(up * Math.PI) * 1.2;
    // (a little to the left when Kees is there, or he is cut off by the edge)
    camera.lookAt(aim.current.set(s.x + 8, ridge - 1.9, RIDGE_Z - (s.kees ? 2.2 : 1.25)).lerp(look.current, up));
    // the run is over: round to the skylight, or into the alley
    if (e) {
      const v = endView(e);
      camera.position.lerp(spot.current.set(...v.from), v.k);
      goal.current.set(...v.to);
      camera.lookAt(aim.current.lerp(goal.current, v.k));
      // and up a little, to leave room for the text below
      camera.rotateX(-0.2 * textView(e));
    }
    // Dev aid: /?roof=1&cam=wide looks at the row from the street (ignored in production builds).
    if (WIDE) {
      camera.position.set(s.x, 13, 13);
      camera.lookAt(s.x, 10, -1.2);
    }
  });

  return (
    <>
      <group ref={(g) => (spotCaster(g), void (a.current.group = g))} rotation-y={Math.PI / 2}>
        <primitive object={me.root} />
      </group>
      <group ref={(g) => (spotCaster(g), void (b.current.group = g))} rotation-y={Math.PI / 2} visible={false}>
        <primitive object={kees.root} />
      </group>
    </>
  );
}
