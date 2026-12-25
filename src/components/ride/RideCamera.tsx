"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { crane, endCrane } from "@/components/canal/crane";
import { prefersStill } from "@/lib/still";
import { textView, yardView } from "./arrive";
import { ROAD, type RideSim } from "./sim";

const V = THREE.Vector3;
/** The last views: from the road at eye level, the wagon driving into the picture toward the mill; then from
 *  farther back, with the whole mill and the wagon above the text. */
const YARD = { eye: new V(3.3, 1.7, ROAD.millZ + 13), at: new V(-9.7, 4.4, ROAD.millZ - 24) };
const TEXT = { eye: new V(3.8, 3, ROAD.millZ + 39), at: new V(-11.8, -4.75, ROAD.millZ - 22) };
const TMP = new V();

/** High behind the wagon while you drive; low beside it in the opening and in the yard of the mill. */
export function RideCamera({ sim }: { sim: React.RefObject<RideSim> }) {
  const { camera } = useThree();
  const look = useRef(new V());
  const eye = useRef(new V(0, 0, 999));
  const aim = useRef(new V());

  useFrame((_, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    const now = performance.now();
    // high three-quarter view from behind and to the right, a little ahead of the cart
    const cam = eye.current;
    const far = Math.abs(cam.z - s.z) > 40; // first frame, or a dev start further on
    const ease = far ? 1 : 1 - Math.exp(-2.6 * dt);
    const sway = prefersStill() ? 0 : Math.sin(now / 900) * 0.04;
    // near the guard post, frame a little to the right so the soldier and the barrier's post are in view
    const post = Math.max(0, 1 - Math.abs(s.z - ROAD.barrierZ) / 30) * 2.6;
    // between the houses it swings over the road, so the gables on the right stay out of the picture
    const town = Math.min(1, Math.max(0, (ROAD.barrierZ - 2 - s.z) / 12));
    cam.x += (s.x * 0.5 + 3.9 - town * 2.7 + post - cam.x) * ease;
    cam.y = 16.2 + sway;
    cam.z += (s.z + 16 - cam.z) * ease;
    look.current.x += (s.x * 0.6 + post - look.current.x) * ease;
    look.current.z += (s.z - 2.5 - look.current.z) * ease;
    // the opening: low behind the wagon, looking into the sun; up it goes once the horse walks
    if (far && s.z < -9) endCrane();
    const up = crane(s.status === "ready", dt);
    const drift = Math.sin(now / 5200) * 0.35;
    camera.position.set(s.x - 3.9 + drift, 1.5 + sway * 0.5, s.z + 6.6).lerp(cam, up);
    camera.position.y += Math.sin(up * Math.PI) * 1.6;
    aim.current.set(s.x + 3.1, 1.95, s.z - 6.8).lerp(look.current, up);
    // the end: down to the yard of the mill, and back again to make room for the text
    const [yard, text] = [yardView(s), textView(s)];
    camera.position.lerp(TMP.lerpVectors(YARD.eye, TEXT.eye, text), yard);
    camera.position.x += drift * yard * 0.6;
    camera.lookAt(aim.current.lerp(TMP.lerpVectors(YARD.at, TEXT.at, text), yard));
  });
  return null;
}
