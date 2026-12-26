import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Figure } from "./Figure";
import { kitBox } from "./kitBox";
import { sit } from "./poses";

/** Where a rider touches the bicycle (`fiets.glb`), in the bicycle's own frame (it points toward -Z). */
const SADDLE = new THREE.Vector3(0, 1.05, 0.46);
const CRANK = { y: 0.31, z: 0.2, r: 0.165, x: 0.11 };
/** The wrist: a palm's length behind the grip (which is at y 1.09, z -0.07) and above it. */
const GRIP = { x: 0.3, y: 1.185, z: 0.02 };
/** The bar beside the stem, for who holds the bicycle from the front. */
const BAR = { x: 0.14, y: 1.115, z: -0.34 };
/** The left foot and the right one. The rider looks toward -Z, so the left side of the bicycle is at -X. */
const FEET: [THREE.Vector3, THREE.Vector3] = [new THREE.Vector3(), new THREE.Vector3()];
const SEAT = new THREE.Vector3();
const HAND = new THREE.Vector3();
const POLE = new THREE.Vector3();
const UPRIGHT: [THREE.Vector3, THREE.Vector3] = [new THREE.Vector3(), new THREE.Vector3()];

/** Standing astride: off the saddle, one foot on the pedal and the left one flat on the ground. */
const ASTRIDE = new THREE.Vector3(-0.1, 0.95, 0.24);
const GROUND = new THREE.Vector3(-0.3, 0.1, 0.16);
/** How far the pedals turn for every metre ridden (radians): one turn takes a roadster some four and a half metres. */
export const PEDAL = 1.4;

/**
 * On an old Dutch bicycle: on the saddle, hands on the bars, feet going round on the pedals. The figure stands where
 * the bicycle (`frame`) stands, turned half a turn (it looks toward +Z by itself). `down`, 0 to 1: standing still, with a foot on the ground.
 */
export function cycle(fig: Figure, frame: THREE.Object3D, turn: number, lean = 0.9, down = 0) {
  frame.updateMatrixWorld(true);
  fig.begin();
  frame.getObjectByName("Cranks")?.rotation.set(-turn, 0, 0);
  // the ankles ride a little above and behind the pedals, half a turn apart; at the top a foot goes forward (-Z)
  FEET.forEach((foot, i) => {
    const a = turn + (1 - i) * Math.PI; // the crank on the right (+X) is up at 0
    frame.localToWorld(foot.set((i ? 1 : -1) * CRANK.x, CRANK.y + Math.cos(a) * CRANK.r + 0.09, CRANK.z - Math.sin(a) * CRANK.r + 0.06));
  });
  if (down > 0) FEET[0].lerp(frame.localToWorld(POLE.copy(GROUND)).setY(frame.position.y + GROUND.y), down);
  sit(fig, frame.localToWorld(SEAT.copy(SADDLE).lerp(ASTRIDE, down)), FEET, lean * (1 - down * 0.45));
  for (const side of ["Left", "Right"] as const) {
    const out = side === "Left" ? 1 : -1;
    // the figure faces -Z, so its left hand is on the bar at -X
    fig.reach("Arm", side, frame.localToWorld(HAND.set(-out * GRIP.x, GRIP.y, GRIP.z)), fig.dir(out, -1, -0.3, POLE));
    // the palm on the grip: the hand goes on where the sleeve points, a little down over the bar
    fig.turn(`${side}Hand`, fig.dir(1, 0, 0, POLE), 0.42);
  }
}

/** Where somebody who stands before the bicycle at `b` holds its handlebars; `side`: 1 for their left hand, -1 for the right. */
export function barAt(b: { x: number; z: number; yaw: number }, side: number, out: THREE.Vector3) {
  const [x, z, c, s] = [side * BAR.x, BAR.z, Math.cos(b.yaw), Math.sin(b.yaw)];
  return out.set(b.x + x * c + z * s, BAR.y, b.z - x * s + z * c);
}

/** Someone on the luggage carrier behind the rider: upright, knees apart, hands on the saddle or around the rider. */
export function pillion(fig: Figure, frame: THREE.Object3D) {
  fig.begin();
  UPRIGHT.forEach((foot, i) => frame.localToWorld(foot.set((i ? 1 : -1) * 0.24, 0.42, 0.72)));
  sit(fig, frame.localToWorld(SEAT.set(0, 0.9, 0.86)), UPRIGHT, 0.15);
  for (const side of ["Left", "Right"] as const) {
    const out = side === "Left" ? 1 : -1;
    fig.reach("Arm", side, frame.localToWorld(HAND.set(-out * 0.13, 1.12, 0.52)), fig.dir(out, -1, -0.3, POLE));
  }
}

/** Two canvas bags over the carrier, with their flaps. */
export function usePanniers() {
  const g = useMemo(() => {
    const parts = [kitBox(0.3, 0.02, 0.34, "#5a4a34", "cloth").translate(0, 0.755, 0.7)];
    for (const x of [-1, 1]) {
      parts.push(kitBox(0.1, 0.27, 0.36, "#6b5a3f", "cloth").translate(x * 0.165, 0.6, 0.7));
      parts.push(kitBox(0.025, 0.15, 0.37, "#54452f", "cloth").translate(x * 0.222, 0.67, 0.7));
      for (const z of [-0.09, 0.09]) parts.push(kitBox(0.012, 0.13, 0.03, "#33271b", "cloth").translate(x * 0.238, 0.63, 0.7 + z));
    }
    return mergeGeometries(parts)!;
  }, []);
  useEffect(() => () => g.dispose(), [g]);
  return g;
}
