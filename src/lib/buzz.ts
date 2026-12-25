import { useGameStore } from "@/store/useGameStore";

/** Phones that can vibrate from a web page: Android. iOS has no `navigator.vibrate`. */
export const canBuzz = () => typeof navigator !== "undefined" && typeof navigator.vibrate === "function";

/**
 * A short tap in the hand on top of a sound and something on screen, never instead of them. Milliseconds,
 * or a pattern of on and off. Off in the settings ("Trillen").
 */
export function buzz(pattern: number | number[]) {
  if (!canBuzz() || !useGameStore.getState().settings.buzz) return;
  navigator.vibrate(pattern);
}
