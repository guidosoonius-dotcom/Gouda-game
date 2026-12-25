import * as THREE from "three";
import { TUNING } from "@/game/tuning";
import { prefersStill } from "@/lib/still";

/** How far the opening shot has come: 0 while the briefing is open, 1 when the view you play from is reached. */
const shot = { at: 1 };

/**
 * The opening of a 3D game. While the briefing is open the camera holds a shot of its own; once play begins
 * it swings to the view you play from. Returns 0 to 1, eased. Under "minder beweging" there is no such shot,
 * and a second attempt starts at once.
 */
export function crane(ready: boolean, dt: number) {
  if (prefersStill()) shot.at = 1;
  else shot.at = ready ? 0 : Math.min(1, shot.at + dt / TUNING.gfx.crane);
  return THREE.MathUtils.smootherstep(shot.at, 0, 1);
}

/** True while the camera is still on its way: clocks and dangers wait until you can see them. */
export const craning = () => shot.at < 0.8;
/** For a dev start further along, and when a scene goes. */
export const endCrane = () => void (shot.at = 1);
