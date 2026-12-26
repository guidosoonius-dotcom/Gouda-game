import * as THREE from "three";
import type { Figure } from "@/components/canal/Figure";
import { crouch, stand } from "@/components/canal/poses";
import { ALLEY, OPEN, SKYLIGHT, glance, knock, type RoofEnd } from "./arrive";
import { HOUSES, RIDGE_Z, houseAt, roofAt } from "./layout";
import { bang, kneel, lower } from "./poses";

const { smoothstep } = THREE.MathUtils;
const A = new THREE.Vector3();
const B = new THREE.Vector3();
const C = new THREE.Vector3();
const steep = HOUSES[houseAt(SKYLIGHT.x)].slope;
const pitch = Math.atan(steep);
/** The upper face of the casement, straight up from the tiles (m). */
const GLASS = 0.34;
/** How far they step out on the tiles, compared with a run. */
const STEP = 0.6;
/** A point on the skylight: metres to the right of its middle, metres nearer to the street, metres above the tiles there. */
const on = (out: THREE.Vector3, x: number, z: number, high: number) => out.set(SKYLIGHT.x + x, roofAt(SKYLIGHT.x, SKYLIGHT.down + z) + high, RIDGE_Z + SKYLIGHT.down + z);

/** On the side of the casement while it goes up, `side` 1 right: the hand slides along it toward the hinge. */
function onCasement(out: THREE.Vector3, side: number, up: number) {
  const r = 1.3 - 0.7 * up;
  const along = r * Math.cos(OPEN * up) - SKYLIGHT.l / 2;
  const above = GLASS - 0.06 + r * Math.sin(OPEN * up);
  return on(out, side * SKYLIGHT.w * 0.47, 0, 0).add(C.set(0, above * Math.cos(pitch) - along * Math.sin(pitch), above * Math.sin(pitch) + along * Math.cos(pitch)));
}

/** The courier (0) and Kees (1) in the last pictures: down the tiles, beside the glass, through it, or at the back door. */
export function finale(group: THREE.Object3D, fig: Figure, e: RoofEnd, i: 0 | 1) {
  const w = e.who[i];
  group.visible = w.on;
  if (!w.on) return;
  group.position.set(w.x, w.y, w.z);
  group.rotation.y = w.yaw;
  fig.root.rotation.x = 0;
  fig.root.position.y = 0;
  group.updateMatrixWorld(true);
  fig.begin();
  const far = knock(e);
  if (e.kind === "steeg") {
    if (i === 1) return stand(fig);
    A.set(ALLEY.door.x - 0.14 - 0.24 * far, 1.4 + 0.08 * far, ALLEY.door.z + 0.12);
    B.set(ALLEY.door.x - 0.17, 1.2, ALLEY.door.z - 0.5);
    return bang(fig, A, B, glance(e));
  }
  // you to the right of the glass, he to the left; the street side is on your left and on his right
  const side = i ? -1 : 1;
  fig.clip("run", fig.steps("run", w.walked, STEP), STEP * w.going * (1 - w.knee));
  fig.blend(0.6 * (1 - w.knee) * (1 - w.hang), crouch);
  on(A, side * SKYLIGHT.w * 0.5, 0.34, GLASS);
  if (i) on(B, side * SKYLIGHT.w * 0.5, -0.3, GLASS);
  else if (e.kind === "klep") onCasement(B, side, e.casement);
  else on(B, side * (0.3 + 0.12 * far), -0.12, GLASS + 0.03 + 0.2 * far);
  fig.blend(w.knee, (f) => kneel(f, side * -steep, A, B, glance(e), !i && e.kind === "raam"));
  if (w.hang <= 0) return;
  // and through it: a hand on the lower and on the upper edge, until the shoulders are under it and the arms come along
  const under = smoothstep(roofAt(w.x, w.z - RIDGE_Z) - w.y, 0.55, 1.1);
  on(A, side * 0.1, side * 0.74, GLASS).lerp(C.set(w.x, w.y + 2.3, w.z + side * 0.12), under);
  on(B, side * 0.1, side * -0.74, GLASS).lerp(C.set(w.x, w.y + 2.3, w.z - side * 0.12), under);
  fig.blend(w.hang, (f) => lower(f, A, B));
}
