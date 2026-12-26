import { TUNING } from "@/game/tuning";
import { BESIDE } from "./gift";
import { ROAD, type RideSim } from "./sim";

/**
 * The moments on the road that are about people, seen from close by. Whoever asks for a sack looks up at you on the
 * box; after a gift the camera draws back over the load until the sack is in good hands. The soldier counts along the
 * side of the wagon. Then it goes up again to the view you drive from. Pure: `RideCamera.tsx` uses it,
 * `tests/closeup.test.ts` tests it.
 */
const T = TUNING.ride.close;
type P = readonly [x: number, y: number, z: number];
interface Point {
  set(x: number, y: number, z: number): unknown;
}
/** The count at the barrier, after the two who ask. */
const COUNT = ROAD.askers.length;
/**
 * In metres from the driver; x counts toward whoever it is about. The faces come in the upper half, above the card. The
 * man and the girl over the driver's shoulder; the woman, her hand on the shaft, with the bridge and the guard post
 * behind her; the soldier along the load, with the driver who waits above him and the closed barrier ahead.
 */
const VIEWS: readonly { eye: P; at: P }[] = [
  { eye: [-0.7, 3.5, 2.9], at: [1.4, 0.5, -2.8] },
  { eye: [1.05, 2.35, 0.35], at: [0.86, 0.85, -2.9] },
  { eye: [2.85, 1.85, 4.5], at: [1.36, 1.3, 0.3] },
];
const BACK: P = [-0.2, 4.6, 4.2];

export interface CloseUp {
  /** Whom it is about; how far the camera is down (0 to 1, in time) and how far back over the load; seconds since the answer. */
  who: number;
  near: number;
  back: number;
  ago: number;
  /** How far (m) whoever asks still is from their place beside the horse, or how far the soldier is along the load. */
  pan: number;
}
export const closeUp = (): CloseUp => ({ who: -1, near: 0, back: 0, ago: 0, pan: 0 });
/** Whom the camera goes along with (`Askers.tsx` and `Soldier.tsx` keep this): the man and the woman across the road, the soldier along the load. */
export const people = { askers: ROAD.askers.map((a): number => a.x), along: 0, guard: { x: 0, z: 0 } };

/** Whom the driver looks at: whoever asks, the sack that goes over the side, the soldier who counts. False: at the road. */
export function whom(s: RideSim, out: Point): boolean {
  const g = s.gifts[s.gifts.length - 1];
  if (s.status === "ask") out.set(people.askers[s.asking], 1.5, s.z + BESIDE[s.asking].z);
  else if (s.status === "control") out.set(people.guard.x, 1.5, people.guard.z);
  else if (g && g.t < T.watch) out.set(g.x, 0.4, g.z);
  else return false;
  return true;
}

const smooth = (k: number) => k * k * k * (k * (6 * k - 15) + 10);
const clamp = (k: number) => Math.min(1, Math.max(0, k));
const sideOf = (who: number) => Math.sign(ROAD.askers[who]?.x ?? 1);

/** Moves on; gives how much of the picture is the close one. */
export function stepClose(c: CloseUp, s: RideSim, dt: number): number {
  const now = s.status === "ask" ? s.asking : s.status === "control" ? COUNT : -1;
  // a new ride starts from the view you drive from
  if (now < 0 && !s.answer && !s.checked) return Object.assign(c, closeUp()), 0;
  const fresh = now >= 0 && c.who !== now;
  if (fresh) Object.assign(c, { who: now, back: 0 });
  if (c.who < 0) return 0;
  c.ago = now >= 0 ? 0 : c.ago + dt;
  const gave = now < 0 && c.who !== COUNT && !!s.answer?.gave;
  const stay = now >= 0 || c.ago < (c.who === COUNT ? T.verdict : gave ? T.hold : 0);
  c.near = clamp(c.near + (stay ? dt / T.down : -dt / T.up));
  if (gave) c.back = clamp(c.back + dt / T.back);
  const to = c.who === COUNT ? (now < 0 ? c.pan : people.along) : stay ? Math.max(0, sideOf(c.who) * (people.askers[c.who] - s.x) - BESIDE[c.who].x) : 0;
  c.pan += (to - c.pan) * (fresh ? 1 : 1 - Math.exp(-T.follow * dt));
  if (!c.near && now < 0) c.who = -1;
  return smooth(c.near);
}

/** Where the close camera stands and what it looks at. */
export function closeView(c: CloseUp, s: RideSim, eye: Point, at: Point) {
  const { eye: from, at: to } = VIEWS[c.who];
  if (c.who === COUNT) return eye.set(s.x + from[0], from[1], s.z + from[2] + c.pan), void at.set(s.x + to[0], to[1], s.z + to[2] + c.pan);
  const side = sideOf(c.who);
  const k = smooth(c.back);
  const mix = (a: number, b: number) => a + (b - a) * k;
  const g = s.gifts.find((one) => one.who === c.who);
  eye.set(s.x + side * mix(from[0], BACK[0]), mix(from[1], BACK[1]), s.z + mix(from[2], BACK[2]));
  at.set(mix(s.x + side * (to[0] + c.pan), g ? g.x + side * 0.3 : 0), mix(to[1], 0.35), mix(s.z + to[2], g ? g.z : 0));
}
