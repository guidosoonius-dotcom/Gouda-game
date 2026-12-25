import { TUNING } from "@/game/tuning";
import type { RideSim } from "./sim";

/**
 * After the finish the horse knows the way: it turns off the road into the yard of the mill by itself and
 * stops at the doors. Nothing can go wrong any more, and nothing here counts.
 */
const T = TUNING.ride.arrive;
const [X, Z] = T.stop;
/** From the front axle, which follows the horse, to the back one, which follows the front (m). */
const WHEELBASE = 2.46;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smooth = (v: number) => {
  const k = clamp(v, 0, 1);
  return k * k * k * (k * (k * 6 - 15) + 10);
};
const follow = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/** The way off the road, one bend from the finish (0) to the doors (1): where it runs, and in what direction. */
function bend(o: RideSim["out"], u: number, into = { x: 0, z: 0, dx: 0, dz: 0 }) {
  const [ax, az, bx, bz] = [o.x, o.z - T.straight, X + Math.sin(T.turn) * T.last, Z + Math.cos(T.turn) * T.last];
  const v = 1 - u;
  const mix = (p: number, a: number, b: number, q: number) => v * v * v * p + 3 * v * v * u * a + 3 * v * u * u * b + u * u * u * q;
  const speed = (p: number, a: number, b: number, q: number) => 3 * v * v * (a - p) + 6 * v * u * (b - a) + 3 * u * u * (q - b);
  return Object.assign(into, { x: mix(o.x, ax, bx, X), z: mix(o.z, az, bz, Z), dx: speed(o.x, ax, bx, X), dz: speed(o.z, az, bz, Z) });
}
const WAY = { x: 0, z: 0, dx: 0, dz: 0 };

/** The ride is over: the horse walks on by itself. */
export const arriving = (s: RideSim) => s.status === "done";
/** How far the camera has come down into the yard, 0 to 1. */
export const yardView = (s: RideSim) => (arriving(s) ? smooth(s.out.t / T.down) : 0);
/** And how far it has made room for the text after that. */
export const textView = (s: RideSim) => (s.out.text > 0 ? smooth((s.out.t - s.out.text) / T.back) : 0);
/** Time for the text: the wagon is as good as there. */
export const atDoor = (s: RideSim) => s.out.text > 0;
/** The horse and the front wheels turn first, this much more than the wagon (radians). */
export const lead = (s: RideSim) => (arriving(s) ? s.out.front - s.yaw : 0);

/** One step of the way into the yard. */
export function arrive(s: RideSim, dt: number) {
  if (!arriving(s) || dt <= 0) return;
  const o = s.out;
  s.t += dt;
  o.t += dt;
  // the load settles, the horse drops to a walk and stops at the doors
  s.tilt *= 1 - follow(1.2, dt);
  const left = Math.hypot(X - s.x, Z - s.z);
  const want = Math.min(T.walk, left * T.brake);
  s.v += (want - s.v) * follow(want < s.v ? 2.4 : 1.2, dt);
  if (left < 0.04) s.v = 0;
  if (s.v > 0) {
    // along the bend: the horse and the front wheels point where it runs, the back wheels follow them
    let way = bend(o, o.u, WAY);
    o.u = Math.min(1, o.u + (s.v * dt) / Math.hypot(way.dx, way.dz));
    way = bend(o, o.u, WAY);
    s.x = way.x;
    s.z = way.z;
    o.front += (Math.atan2(-way.dx, -way.dz) - o.front) * follow(4, dt);
    s.yaw += Math.sin(o.front - s.yaw) * follow(s.v / WHEELBASE, dt);
  }
  if (!o.text && left < T.near) o.text = o.t;
}

/** Whoever taps does not have to wait: the text comes now, the wagon rolls on behind it. */
export const readNow = (s: RideSim) => void (s.out.text ||= Math.max(s.out.t, 1e-3));

/** Straight to the end, for whoever wants less motion: the wagon stands at the doors. */
export function arrived(s: RideSim) {
  if (!arriving(s)) return;
  Object.assign(s, { x: X, z: Z, v: 0, yaw: T.turn - 0.4, tilt: 0 });
  Object.assign(s.out, { t: 99, u: 1, front: T.turn, text: 1 });
}
