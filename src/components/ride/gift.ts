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

/** Walks toward a place; looks where they go, and once there at `eye`. Whoever has to turn round does that first. */
export function walkTo(me: Taker, to: { x: number; z: number }, eye: { x: number; z: number }, pace: number, dt: number): boolean {
  const far = Math.hypot(to.x - me.x, to.z - me.z);
  const going = far > 0.12;
  const off = round((going ? Math.atan2(to.x - me.x, to.z - me.z) : Math.atan2(eye.x - me.x, eye.z - me.z)) - me.yaw);
  // slower with a sack on the shoulder, as they walk slower with it
  const turn = Math.sign(off) * Math.min(Math.abs(off) * (1 - Math.exp(-(going ? 6 : 4) * dt)), pace * T.turn * dt);
  me.yaw += turn;
  const step = Math.min(far, pace * dt * (going ? Math.max(0, Math.cos(off)) : 1));
  if (far > 0.05) (me.x += ((to.x - me.x) / far) * step), (me.z += ((to.z - me.z) / far) * step);
  // the feet go along with a turn too
  me.gone += (far > 0.05 ? step : 0) + (going ? Math.abs(turn) * 0.2 : 0);
  me.walk += ((going ? 1 : 0) - me.walk) * (1 - Math.exp(-7 * dt));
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

/** Which way a sack lies on the road (rad), and half its thickness (m): in his arms it goes by its middle. */
export const LIES = Math.PI / 2 + 0.18;
export const HALF = 0.16;
/** Its middle on his shoulder, in metres to his right, up and ahead; and the point it swings around on the way there and off again. */
const SHOULDER = { right: 0.24, up: 1.55, ahead: -0.02 };
const AROUND = { right: 0.82, up: 0.96, ahead: 0.54 };
/** On his shoulder its inner edge is up, against his neck, and so is its front end, a little (rad). */
const TIP = -0.75;
const NOSE = 0.1;

export interface Lie {
  x: number;
  y: number;
  z: number;
  /** Which way its length lies, how far it is tipped about its length, and how far its front end is up. */
  yaw: number;
  tip: number;
  nose: number;
}

/**
 * The sack from the road to his shoulder, on it, and into the cart. It swings around his right side: straight up, it would
 * go through his head.
 */
export function held(me: Taker, g: Gift, out: Lie): Lie {
  const laid = stowed(me);
  // how far it is from his shoulder, toward the cart or toward the road
  const k = laid || 1 - raised(me);
  const [x, y, z, yaw] = laid ? [CART.x - 0.03, 0.69 + HALF, CART.z - 0.2, CART.yaw] : [g.x, HALF, g.z, Math.sign(ROAD.askers[g.who].x) * LIES];
  const [a, b, c] = [(1 - k) * (1 - k), 2 * k * (1 - k), k * k];
  const [sin, cos] = [Math.sin(me.yaw), Math.cos(me.yaw)];
  const right = a * SHOULDER.right + b * AROUND.right;
  const ahead = a * SHOULDER.ahead + b * AROUND.ahead;
  out.x = (a + b) * me.x - cos * right + sin * ahead + c * x;
  out.y = a * SHOULDER.up + b * AROUND.up + c * y;
  out.z = (a + b) * me.z + sin * right + cos * ahead + c * z;
  // along the way he goes, from across it
  const along = me.yaw + Math.PI / 2;
  out.yaw = along + round(yaw - along) * k;
  out.tip = TIP * (1 - k * k);
  out.nose = NOSE * (1 - k);
  return out;
}
