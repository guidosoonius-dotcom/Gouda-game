"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { crane } from "./crane";
import { GAP, lastView, lowView, sailing } from "./outro";
import { COURSE, type Sim } from "./sim";

/** The view you row from looks down on the boat from this height. */
export const CAMERA_HEIGHT = 11.5;
/** Near the lock it lifts its eyes a little, to what lies behind it. */
const LIFT = { from: COURSE.lockZ + 17, to: COURSE.lockZ + 5, back: 1, ahead: 4 };
/** The last view: over the gates, out across the river; and lower, with the boat above the text, once that has come. */
const view = (y: number, pitch: number) => ({ eye: new THREE.Vector3(GAP + 0.6, y, COURSE.lockZ + 7), at: new THREE.Vector3(GAP + 0.6, y - 40 * Math.tan(pitch), COURSE.lockZ - 33) });
const HIGH = view(9.4, 0.28);
const LOW = view(5.8, 0.34);

const TMP = new THREE.Vector3();

/** Follows the boat over the canal, and stays behind when it sails out of the lock. */
export function CanalCamera({ sim }: { sim: React.RefObject<Sim> }) {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(0, 0, -4.7));
  const eye = useRef(new THREE.Vector3(0, CAMERA_HEIGHT, 13));
  const aim = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    const now = performance.now();
    const cam = eye.current;
    const lift = THREE.MathUtils.smoothstep(LIFT.from - s.z, 0, LIFT.from - LIFT.to);
    const [back, ahead] = [13 + lift * LIFT.back, 4.7 + lift * LIFT.ahead];
    // a new start, or a dev start further along: be there at once instead of gliding over half the canal
    const ease = Math.abs(cam.z - s.z - back) > 40 ? 1 : 1 - Math.exp(-3.2 * dt);
    // while the gate opens it stands so that whoever pushes it is in the picture
    const side = sailing(s) ? GAP - 0.5 : s.x * 0.3;
    cam.x += (side - cam.x) * ease;
    cam.z += (s.z + back - cam.z) * ease;
    look.current.x += (side - look.current.x) * ease;
    look.current.z += (s.z - ahead - look.current.z) * ease;
    // the opening: just above the water beside the boat, looking down the canal to the bridge
    const up = crane(s.status === "ready", dt);
    const drift = Math.sin(now / 4800) * 0.35;
    const [last, low] = [lastView(s), lowView(s)];
    camera.position.set(s.x + 1.9 + drift, 1.25 + Math.sin(now / 2100) * 0.04, s.z + 6.2).lerp(cam, up).lerp(TMP.lerpVectors(HIGH.eye, LOW.eye, low), last);
    camera.position.x += drift * last;
    camera.lookAt(aim.current.set(s.x - 1.1, -3, s.z - 9).lerp(look.current, up).lerp(TMP.lerpVectors(HIGH.at, LOW.at, low), last));
  });
  return null;
}
