import * as THREE from "three";
import { preload, suspend } from "suspend-react";
import { loadLayers } from "@/components/canal/library";
import { asset } from "@/lib/asset";
import { TUNING } from "@/game/tuning";
import { useGameStore } from "@/store/useGameStore";
import { ROAD } from "./sim";

export const HW = ROAD.halfWidth;
export const BRIDGE = ROAD.stretches.find((s) => s.kind === "brug")!;
/** Where the town begins, just past the guard post. */
export const TOWN = BRIDGE.to - 10;
/** Pavements in town: how wide on either side, how high, and where the left one stops (the yard of the mill). */
export const WALK = { left: 2.5, right: 4.6, high: 0.11, kerb: 0.17, leftTo: ROAD.millZ + 12 };
const smooth = (x: number, from: number, to: number) => THREE.MathUtils.smoothstep(x, from, to);
/** How high the ground lies: someone who steps onto a pavement goes up with it. */
export const level = (x: number, z: number) => WALK.high * smooth(Math.abs(x), HW - 0.25, HW + 0.05) * smooth(TOWN + 0.35 - z, 0, 0.35);
/** The middle of the mill, left of the road past the finish: the wagon stops at its doors (`arrive.ts`). */
export const MILL = { x: -HW - 9.4, z: ROAD.millZ - 22 };
/** The gable of the mill house: its loading doors look out on the road, with the hoist above them. */
export const DOORS = { x: MILL.x + 3.5, z: MILL.z + 7.9 };
/** Ditches between the fields, to the right of the road: where they run (z). */
export const DITCHES = [-12, -64, -112, -164];
/** A low winter sun after noon: ahead and 30° to the right (the road runs south to Gouda), 25° up. */
export const SUN: [number, number, number] = [15.4, 14.4, -26.7];

/** The ground's own materials (`assets/textures/ride.py`): sand road, winter grass, setts. */
const KEY = "ride-ground";
const load = (_: string, hifi: boolean) => loadLayers((name) => asset(`/img/rit/${name}.webp`), TUNING.ride.look.ground, "grond", hifi);
export const useLand = (hifi: boolean) => suspend(load, [KEY, hifi]);
export function preloadLand() {
  if (typeof window !== "undefined") preload(load, [KEY, useGameStore.getState().settings.hifi]);
}

export const sunFlat = new THREE.Vector2(SUN[0], SUN[2]).normalize();
/** Metres of shadow per metre of height. */
export const SHADOW = Math.hypot(SUN[0], SUN[2]) / SUN[1];
