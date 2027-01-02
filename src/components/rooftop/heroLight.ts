import * as THREE from "three";
import { ALLEY, SKYLIGHT, underDoor } from "./arrive";
import { RIDGE_Z, roofAt } from "./layout";
import type { RoofSim } from "./sim";

const COOL = new THREE.Color("#a9c0e8");
const WARM = new THREE.Color("#ffb873");
const glass = new THREE.Vector3(SKYLIGHT.x, roofAt(SKYLIGHT.x, SKYLIGHT.down) + 0.62, RIDGE_Z + SKYLIGHT.down + 0.2);

/**
 * The one lamp near the courier (`Night`): cool and faint while they run. In the last pictures it is what falls out of the
 * skylight when the curtain goes, or past the paper over the back door. One light that changes its job: a second one would cost
 * every surface of the whole run.
 */
export function heroLight(s: RoofSim, out: THREE.Vector3, light: THREE.PointLight) {
  const e = s.end;
  const you = e?.who[0];
  light.color.copy(COOL);
  light.intensity = 11;
  if (!e || !you || (e.kind === "steeg" && !e.cut)) {
    // beside them, toward the street: it follows the body, so they stay readable on the dark side too
    out.set(s.x - 0.55, s.me.walk.y + 1.55, s.z + 1.9);
    return true;
  }
  if (e.kind === "steeg") {
    out.set(ALLEY.door.x - 0.42, 2.32, ALLEY.door.z + 0.1);
    light.color.copy(WARM);
    light.intensity = 3.2 * underDoor(e);
    return true;
  }
  const lit = e.kind === "raam" ? e.curtain * e.lamp : 0;
  if (lit > 0.35) {
    out.copy(glass);
    light.color.copy(WARM);
    light.intensity = 8 * (lit - 0.35) / 0.65;
  } else {
    out.set(you.x - 0.4, roofAt(you.x, you.z - RIDGE_Z) + 2.2, you.z + 1.4);
    light.intensity = 7 * (1 - lit / 0.35);
  }
  return true;
}
