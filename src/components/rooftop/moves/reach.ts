import * as THREE from "three";
import { AT, BODY, SIDES, hand, shoulder, type Pose } from "./pose";
import { ease } from "./spring";

const ARM = (BODY.arm.upper + BODY.arm.lower) * 0.985;
const S = new THREE.Vector3();

/** A hand that holds on to something stays there: when the arm is too short, the body comes to the hand (`sure`: how firm the grip is). */
export function reach(p: Pose, sure = 1) {
  for (let n = 0; n < 3; n++) {
    for (const side of SIDES) {
      const i = hand(side);
      const holds = Math.min(1, p[i + 6]) * sure;
      if (holds < 0.02) continue;
      shoulder(p, side, S);
      const [x, y, z] = [p[i] - S.x, p[i + 1] - S.y, p[i + 2] - S.z];
      const far = Math.hypot(x, y, z);
      if (far <= ARM) continue;
      // what is much too far away is not held at all
      const k = (1 - ARM / far) * holds * ease(ARM + 0.45, ARM + 0.2, far) * 0.8;
      p[AT.hips] += x * k;
      p[AT.hips + 1] += y * k;
      p[AT.hips + 2] += z * k;
    }
  }
  return p;
}
