import * as THREE from "three";
import { TUNING } from "@/game/tuning";
import { prefersStill } from "@/lib/still";

/** How far the opening shot has come: 0 while the briefing is open, 1 when the view you play from is reached. */
const shot = { at: 1, hurry: false };

/**
 * The opening of a 3D game. While the briefing is open the camera holds a shot of its own; once play begins
 * it swings to the view you play from. Returns 0 to 1, eased. Under "minder beweging" there is no such shot,
 * and a second attempt starts at once.
 */
export function crane(ready: boolean, dt: number) {
  if (prefersStill()) shot.at = 1;
  else if (ready) (shot.at = 0), (shot.hurry = false);
  else shot.at = Math.min(1, shot.at + (dt / TUNING.gfx.crane) * (shot.hurry ? 1.8 : 1));
  return THREE.MathUtils.smootherstep(shot.at, 0, 1);
}

/** True while the camera is still on its way: clocks and dangers wait until you can see them, or until you act. */
export const craning = () => shot.at < 0.8 && !shot.hurry;
/** The player's first move: the game answers at once and the camera hurries after it. */
export const wakeUp = () => void (shot.hurry = true);
/** For a dev start further along, and when a scene goes. */
export const endCrane = () => void (shot.at = 1);
