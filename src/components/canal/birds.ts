import { COURSE } from "./sim";

/** Where the ducks spend the night: a few small flocks near the quays. */
const FLOCKS = [
  { x: -2.7, z: -7, n: 2 },
  { x: 2.6, z: -27, n: 3 },
  { x: -2.5, z: -46, n: 2 },
  { x: 2.7, z: -76, n: 2 },
  { x: -2.2, z: -96, n: 3 },
  { x: 2.4, z: -119, n: 2 },
];
/** A pair of swans at the reeds near the bridge, and one at the far end. */
const SWANS = [
  { x: 1.9, z: -43.5, n: 1 },
  { x: 2.7, z: -45, n: 1 },
  { x: -2.6, z: -112, n: 1 },
];
const EDGE = COURSE.halfWidth - 0.5;
/** This far from the middle of the boat (m) a drake, a duck or a swan is clear of the oars, once it swims alongside. */
const CLEAR = [3.25, 3.25, 3.45];
/** And this far from one another (m). */
const ROOM = [0.8, 0.8, 1.6];
/** They see the boat coming from this far (m), and come back when it is this far past. */
const SIGHT = 12;
const PAST = 3;

/** kind: 0 drake, 1 duck, 2 swan. `side`: which way it goes around the boat, 0 when nothing is the matter. */
export interface Bird { kind: number; hx: number; hz: number; x: number; z: number; vx: number; vz: number; yaw: number; seed: number; side: number }

export const createBirds = (): Bird[] =>
  [...FLOCKS, ...SWANS].flatMap((f, fi) =>
    Array.from({ length: f.n }, (_, j) => {
      const x = f.x + (j - 1) * 0.55 * Math.sign(-f.x), z = f.z + j * 0.9;
      return { kind: fi >= FLOCKS.length ? 2 : j % 2, hx: x, hz: z, x, z, vx: 0, vz: 0, yaw: fi + j * 2, seed: fi * 3.1 + j * 1.7, side: 0 };
    }),
  );

/** The birds doze around their own spot, and make way in good time: past the tips of the oars, or close along the quay. */
export function stepBirds(birds: Bird[], s: { x: number; z: number }, t: number, dt: number) {
  for (const d of birds) {
    // drift around home, slowly
    let ax = (d.hx + Math.sin(t * 0.13 + d.seed) * 0.9 - d.x) * 0.22;
    let az = (d.hz + Math.cos(t * 0.11 + d.seed * 1.7) * 1.3 - d.z) * 0.22;
    const ahead = s.z - d.z; // the boat goes toward -z
    const clear = CLEAR[d.kind];
    let short = 0;
    if (ahead < SIGHT && ahead > -PAST) {
      const near = Math.sign(d.x - s.x || d.hx);
      // to the nearest side, unless there is no room left between the oars and that quay
      d.side ||= near * s.x > EDGE - clear && ahead > 5 ? -near : near;
      short = Math.max(0, Math.min(EDGE, d.side * s.x + clear) - d.side * d.x);
      ax = d.side * 4 * Math.min(1, short / 0.8); // home can wait
      if (ahead > 0) az -= 1.2 * Math.min(1, short);
    } else d.side = 0;
    // not on top of one another: one hangs back, the other goes ahead
    for (const o of birds) {
      const room = (ROOM[d.kind] + ROOM[o.kind]) / 2;
      const apart = Math.hypot(d.x - o.x, d.z - o.z);
      if (o !== d && apart < room) az += Math.sign(d.z - o.z || d.seed - o.seed) * 5 * (1 - apart / room);
    }
    const damp = Math.exp(-(d.side && !short ? 3 : 1.4) * dt); // (clear: it brakes)
    d.vx = (d.vx + ax * dt) * damp;
    d.vz = (d.vz + az * dt) * damp;
    const speed = Math.hypot(d.vx, d.vz);
    const top = d.side ? 1.8 : 1.3;
    if (speed > top) (d.vx *= top / speed), (d.vz *= top / speed);
    d.x = Math.max(-EDGE, Math.min(EDGE, d.x + d.vx * dt));
    d.z += d.vz * dt;
    if (d.side || speed > 0.06) {
      // the beak (model +Z) turns toward where the bird swims, the short way round; clear of the boat it swims
      // along with it, so that no tail lies under an oar and no beak in the quay
      const own = 0.18 * Math.sin(t * 0.8 + d.seed * 2.3);
      const want = d.side ? Math.atan2(d.side * Math.min(1, short / 0.8), -0.6) + own : Math.atan2(d.vx, d.vz);
      const diff = Math.atan2(Math.sin(want - d.yaw), Math.cos(want - d.yaw));
      d.yaw += diff * (1 - Math.exp(-3 * dt));
    }
  }
}
