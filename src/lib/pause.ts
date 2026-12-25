"use client";

import { useEffect, useSyncExternalStore } from "react";
import { isWalkBlocked } from "./walk";

/**
 * One pause for the whole game. A minigame is paused by its pause button, by the phone's back
 * button, or by the page going to the background (a call, another app). While paused the game
 * clock stands still and the sound is suspended.
 */
let paused = false;
const listeners = new Set<() => void>();

export const isPaused = () => paused;

export function setPaused(value: boolean) {
  if (paused === value) return;
  paused = value;
  listeners.forEach((f) => f());
}

export function usePaused() {
  return useSyncExternalStore(
    (f) => (listeners.add(f), () => void listeners.delete(f)),
    () => paused,
    () => false,
  );
}

/**
 * A phone on its side; every screen here is made for one that stands up (`ui/Upright.tsx`). The width tells it from
 * an upright phone with its keyboard open, which some browsers also report as low and wide.
 */
export const SIDEWAYS = "(orientation: landscape) and (min-width: 500px) and (max-height: 480px) and (pointer: coarse)";
let sideways = false;
export function setSideways(value: boolean) {
  sideways = value;
  listeners.forEach((f) => f());
}

/** The game clock stands still: paused, on its side, the page hidden, or (location mode) the player walking. */
export const isFrozen = () => paused || sideways || isWalkBlocked() || (typeof document !== "undefined" && document.hidden);

/**
 * Lets go of every button a game holds down when it pauses or its window loses focus: the finger's or the
 * key's "up" never arrives then. `release` must be stable (`useCallback`).
 */
export function useRelease(release: () => void) {
  useEffect(() => {
    const onPause = () => (paused || sideways) && release();
    listeners.add(onPause);
    window.addEventListener("blur", release);
    return () => (listeners.delete(onPause), window.removeEventListener("blur", release));
  }, [release]);
}

/**
 * What the phone's back button does in the current screen, if not the default. A minigame
 * registers "pause, or resume when paused"; it returns true when it handled the press.
 */
let backOverride: (() => boolean) | null = null;
export const setBackOverride = (f: (() => boolean) | null) => void (backOverride = f);
export const handleBackOverride = () => backOverride?.() ?? false;
