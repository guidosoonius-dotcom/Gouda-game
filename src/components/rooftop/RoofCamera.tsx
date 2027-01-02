"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { crane, endCrane } from "@/components/canal/crane";
import { TUNING } from "@/game/tuning";
import { prefersStill } from "@/lib/still";
import { endView, textView } from "./arrive";
import { RIDGE_Z, ridgeAt } from "./layout";
import type { RoofSim } from "./sim";

const C = TUNING.rooftop.camera;
const V = THREE.Vector3;
const TMP = new V();
const GOAL = new V();
const LOOK = new V();

/** Dev aid: /?roof=1&cam=wide looks at the row from the street (ignored in production builds). */
const WIDE = process.env.NODE_ENV !== "production" && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("cam") === "wide";

/**
 * Right behind you and a little above: what you see is what you can know. It follows the body, not the feet; where the
 * roof drops away it comes down later than you do. In the last stretch it opens up; when somebody has seen you it shakes.
 */
export function RoofCamera({ sim }: { sim: React.RefObject<RoofSim> }) {
  const { camera } = useThree();
  const eye = useRef(new V(0, 0, 999));
  const look = useRef(new V());
  const lens = useRef(0);

  useFrame((_, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    const cam = eye.current;
    const { x, z, me } = s;
    const y = me.walk.y;
    const k = (rate: number) => 1 - Math.exp(-rate * dt);
    // the first picture, or a start further along: there at once
    const far = cam.z > 900 || Math.abs(cam.x + C.back - x) > 25;
    if (far && x > 30) endCrane();
    GOAL.set(x - C.back, Math.max(y + C.up, ridgeAt(x - C.back * 0.6) + (z - RIDGE_Z < 2.6 ? 1.1 : -2)), z + C.beside);
    const gutter = THREE.MathUtils.smoothstep(z - RIDGE_Z, 3.2, 4.7);
    TMP.set(x + C.ahead, y + C.high - C.street[1] * gutter, RIDGE_Z + (z - RIDGE_Z) * C.along + C.street[0] * gutter);
    if (far) (cam.copy(GOAL), look.current.copy(TMP));
    cam.x += (GOAL.x - cam.x) * k(7);
    cam.y += (GOAL.y - cam.y) * k(3.4);
    cam.z += (GOAL.z - cam.z) * k(3);
    look.current.x += (TMP.x - look.current.x) * k(7);
    look.current.y += (TMP.y - look.current.y) * k(3.4);
    look.current.z += (TMP.z - look.current.z) * k(2.6);
    // the opening: close behind them, looking down a little: they and the lights ahead stay clear of the card below
    const up = crane(s.status === "ready", dt);
    const now = performance.now();
    const drift = prefersStill() ? 0 : Math.sin(now / 4600) * 0.25;
    camera.position.set(x - 3.5 + drift, y + 1.75, z + 1.5 - drift * 0.6).lerp(cam, up);
    camera.position.y += Math.sin(up * Math.PI) * 0.7;
    LOOK.set(x + 3, y - 1.25, z - 0.1).lerp(look.current, up);
    // somebody has seen you: the hand that holds the camera is no longer steady
    if (s.hide > 0 && s.status === "play" && !prefersStill()) {
      const wild = C.shake * Math.min(1, s.hide / TUNING.rooftop.seen.grace) ** 2;
      camera.position.y += Math.sin(now / 41) * wild;
      camera.position.z += Math.sin(now / 53 + 1) * wild;
    }
    camera.lookAt(LOOK);
    // the run is over: round to the skylight, or into the alley
    const e = s.end;
    if (e && (e.kind !== "steeg" || e.cut)) {
      const v = endView(e);
      camera.position.lerp(TMP.set(...v.from), v.k);
      camera.lookAt(LOOK.lerp(GOAL.set(...v.to), v.k));
      // and up a little, to leave room for the text below
      camera.rotateX(-0.2 * textView(e));
    }
    // in the last stretch the roofs fly past
    const rush = s.raid !== null && s.status === "play" && !prefersStill() ? Math.min(1, me.walk.speed / 4.5) : 0;
    lens.current += (rush - lens.current) * k(2);
    const fov = C.fov + C.rush * lens.current - (e ? C.close * endView(e).k : 0);
    const p = camera as THREE.PerspectiveCamera;
    if (Math.abs(p.fov - fov) > 0.01) ((p.fov = fov), p.updateProjectionMatrix());
    if (WIDE) {
      camera.position.set(x, 15, 15);
      camera.lookAt(x, 9, -1.2);
    }
  });
  return null;
}
