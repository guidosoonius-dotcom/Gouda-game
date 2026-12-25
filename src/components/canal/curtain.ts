"use client";

import { useSyncExternalStore } from "react";
import type * as THREE from "three";

/**
 * The curtain in front of a 3D scene. Behind it the shaders compile (side by side, where the browser can) and
 * the first frames are drawn, with their shadows, textures and baked reflections. Only then does the picture
 * fade in and can the game start. Without it the first frame held the whole page for seconds, on black.
 */
let open = false;
const listeners = new Set<() => void>();

export function setCurtain(value: boolean) {
  if (open === value) return;
  open = value;
  listeners.forEach((f) => f());
}

export function useCurtain() {
  return useSyncExternalStore(
    (f) => (listeners.add(f), () => void listeners.delete(f)),
    () => open,
    () => false,
  );
}

/** Materials that are also drawn for something else than the camera (a baked reflection) need a second set of shaders. */
type Job = (gl: THREE.WebGLRenderer) => Promise<unknown>;
const jobs = new Set<Job>();
/** For an effect: adds the job, and returns what takes it away. */
export const warmAlso = (job: Job) => (jobs.add(job), () => void jobs.delete(job));
export const warmJobs = () => [...jobs];
