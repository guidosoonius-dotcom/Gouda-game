import { TUNING } from "@/game/tuning";
import { ROAD, type Gift } from "./sim";

/**
 * A sack changes hands. It goes over the side board to the road; the man takes it on his shoulder to his handcart, the
 * woman alone gets down beside it. Pure: `Askers.tsx` draws it, `tests/gift.test.ts` tests it.
 */
const T = TUNING.ride.gift;
/** Where the man stands beside the horse to ask, and where she does, in metres from the driver: she holds on to the shaft. */
export const BESIDE = [{ x: 1.55, z: -2.9 }, { x: 1.08, z: -2.95 }] as const;
/** The handcart of the man and the girl, and where he stands to lay a sack in it. */
export const CART = { x: ROAD.askers[0].x + 0.1, z: ROAD.askers[0].z - 2.6, yaw: 0.15 };
const BEHIND = { x: CART.x + 0.25, z: CART.z + 1.45 };
/** She waits on the other side of it. */
const GIRL = { x: CART.x - 1.05, z: CART.z + 1 };
/** How far from the middle of a sack somebody stands who bends over it (m), on the side away from the wagon. */
const REACH = 0.62;

export interface Taker {
  x: number;
  z: number;
  yaw: number;
  /** Metres walked (for the steps), and how much of a walk it is, 0 to 1. */
  gone: number;
  walk: number;
  /** Bent down to the sack; the sack on its way from the road to the shoulder; and from there into the cart: 0 to 1 each. */
  down: number;
  up: number;
  laid: number;
}
export const taker = (x: number, z: number): Taker => ({ x, z, yaw: Math.PI, gone: 0, walk: 0, down: 0, up: 0, laid: 0 });

const smooth = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const round = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Walks toward a place, `far` m off or less is there; looks where they go, and once there at `eye`. */
export function walkTo(me: Taker, to: { x: number; z: number }, eye: { x: number; z: number }, pace: number, dt: number): boolean {
  const far = Math.hypot(to.x - me.x, to.z - me.z);
  const step = Math.min(far, pace * dt);
  if (far > 0.05) (me.x += ((to.x - me.x) / far) * step), (me.z += ((to.z - me.z) / far) * step), (me.gone += step);
  const going = far > 0.12;
  me.walk += ((going ? 1 : 0) - me.walk) * (1 - Math.exp(-7 * dt));
  const want = going ? Math.atan2(to.x - me.x, to.z - me.z) : Math.atan2(eye.x - me.x, eye.z - me.z);
  me.yaw += round(want - me.yaw) * (1 - Math.exp(-(going ? 6 : 4) * dt));
  return !going;
}

/** Whoever got the sack: up to it, and then what they can do with it. `wagon`: what they look after when it is done. */
export function take(me: Taker, g: Gift, wagon: { x: number; z: number }, dt: number) {
  const side = Math.sign(ROAD.askers[g.who].x);
  const sack = { x: g.x, z: g.z };
  if (!me.up) {
    if (!walkTo(me, { x: g.x + side * REACH, z: g.z }, sack, T.hurry, dt) || g.t < T.fall) return;
    me.down = Math.min(1, me.down + dt / T.bend);
    // a full sack is too much for her alone: she stays with it
    if (me.down === 1 && g.who === 0) me.up = 1e-6;
    return;
  }
  if (me.up < 1) {
    me.up = Math.min(1, me.up + dt / T.lift);
    me.down = 1 - me.up;
    return;
  }
  if (walkTo(me, BEHIND, me.laid < 1 ? CART : wagon, T.carry, dt) || me.laid) me.laid = Math.min(1, me.laid + dt / T.lay);
}

/** The girl goes ahead to the cart. */
export const goAhead = (me: Taker, man: { x: number; z: number }, dt: number) => void walkTo(me, GIRL, man, T.hurry, dt);

/** The sack on its way over the side board, 0 to 1, and how high it is then as a part of where it came from. */
export const fall = (g: Gift) => Math.min(1, Math.max(0, g.t / T.fall));
export const height = (k: number) => 1 - k * k;
/** How far it is from the road to the shoulder, and from the shoulder into the cart. */
export const raised = (me: Taker) => smooth(me.up);
export const stowed = (me: Taker) => smooth(me.laid);
