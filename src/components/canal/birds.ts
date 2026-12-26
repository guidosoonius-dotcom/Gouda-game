import { openTo } from "./oars";

/** Where the ducks spend the night: a few small flocks near the quays. */
const FLOCKS = [
  { x: -2.7, z: -7, n: 2 },
  { x: 2.6, z: -31.5, n: 3 },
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
/** Half the length and half the width (m) of a drake, a duck and a swan as they lie on the water. */
export const SIZE = [[0.39, 0.14], [0.39, 0.14], [0.66, 0.35]] as const;
/** This far from the middle of the boat (m) a drake, a duck or a swan is clear of the oars, once it swims alongside. */
const CLEAR = [3.25, 3.25, 3.45];
/** And this far from one another (m). */
const ROOM = [0.8, 0.8, 1.6];
/** They see the boat coming from this far (m), and come back when it is this far past. */
const SIGHT = 12;
const PAST = 3.4;
/** How fast they paddle at their ease and at their fastest, half running over the water (m/s). */
const EASY = 0.9;
const FAST = 3.8;
/** How fast the water before the bow can carry them (m/s): faster than any boat rows. */
const SHOVE = 6;

/** Our boat seen from above: half its beam at so many metres from amidships, stern to bow (`build_schouw.py`). */
const HULL = [[-2, 0.52], [-1.2, 0.66], [0.2, 0.7], [1.2, 0.56], [1.85, 0.24], [2.2, 0]];
export function beamAt(f: number): number {
  const i = HULL.findIndex(([y]) => y >= f);
  if (i < 1) return i === 0 && f > HULL[0][0] - 0.01 ? HULL[0][1] : 0;
  const [[y0, b0], [y1, b1]] = [HULL[i - 1], HULL[i]];
  return b0 + ((b1 - b0) * (f - y0)) / (y1 - y0);
}

export interface Boat { x: number; z: number; heading: number; v: number }
/** kind: 0 drake, 1 duck, 2 swan. `lane`: where across the canal it wants to be when the boat comes by, null when nothing is the matter. */
export interface Bird { kind: number; hx: number; hz: number; x: number; z: number; vx: number; vz: number; yaw: number; seed: number; lane: number | null }

export const createBirds = (): Bird[] =>
  [...FLOCKS, ...SWANS].flatMap((f, fi) =>
    Array.from({ length: f.n }, (_, j) => {
      const x = f.x + (j - 1) * 0.55 * Math.sign(-f.x), z = f.z + j * 0.9;
      return { kind: fi >= FLOCKS.length ? 2 : j % 2, hx: x, hz: z, x, z, vx: 0, vz: 0, yaw: fi + j * 2, seed: fi * 3.1 + j * 1.7, lane: null };
    }),
  );

/** How far a bird sticks out from its middle in the direction (x, z). */
const sticksOut = (d: Bird, x: number, z: number) => {
  const along = Math.sin(d.yaw) * x + Math.cos(d.yaw) * z;
  return Math.hypot(SIZE[d.kind][0] * along, SIZE[d.kind][1] * Math.sqrt(Math.max(0, 1 - along * along)));
};

/** How much too close (m) a bird at `x` is to the hull of a boat that comes by at `at`. */
const underBow = (d: Bird, x: number, at: number) => Math.max(0, 1.05 + SIZE[d.kind][1] - Math.abs(x - at));
/** Under the hull is out of the question, under an oar unwelcome, even at its tip. */
const danger = (d: Bird, x: number, at: number) => {
  const oar = Math.max(0, CLEAR[d.kind] - Math.abs(x - at));
  return underBow(d, x, at) * 12 + oar * 1.5 + Math.min(1, oar / 0.3) * 3.5;
};

/** Where the boat will be across the canal by the time it reaches the bird. */
const passes = (d: Bird, s: Boat) => Math.max(-4.3, Math.min(4.3, s.x + Math.tan(s.heading) * Math.min(4, Math.max(0, s.z - d.z))));
/** The furthest a bird can lie toward the quay, or toward a moored boat, on that side. */
const edgeFor = (d: Bird, side: 1 | -1) => openTo(d.z, side, 1.6) - sticksOut(d, 1, 0) + 0.05;

/** Picks the place across the canal where the boat will bother this bird least, and that it can still reach. */
function choose(d: Bird, s: Boat, eta: number) {
  const at = passes(d, s);
  const [left, right] = [-1, 1].map((side) => side * (openTo(d.z, side as 1 | -1, 1.6) - SIZE[d.kind][1] - 0.12));
  const cost = (x: number) =>
    danger(d, x, at) * 0.7 + danger(d, x, s.x) * 0.3 + Math.abs(x - d.x) * 0.4 +
    // before the bow to the other side: only with time to spare
    ((x - at) * (d.x - at) < 0 ? 1.5 + Math.max(0, (Math.abs(x - d.x) - 0.8) / (FAST * 0.8) - eta) * 60 : 0);
  let best = d.lane === null ? d.x : Math.max(left, Math.min(right, d.lane)), least = cost(best) - 0.5; // (not too fickle)
  const clear = CLEAR[d.kind] + 0.05;
  for (const x of [left, right, at - clear, at + clear, s.x - clear, s.x + clear, at - 1.6, at + 1.6]) {
    if (x >= left && x <= right && cost(x) < least) (best = x), (least = cost(x));
  }
  return best;
}

/** Whatever happens, no bird ends up in the boat: the bow wave carries it off, to the side or ahead, whichever is nearer. */
function shove(d: Bird, s: Boat, dt: number) {
  const c = Math.cos(s.heading), n = Math.sin(s.heading), most = SHOVE * dt;
  const dx = d.x - s.x, dz = d.z - s.z;
  const f = dx * n - dz * c, q = dx * c + dz * n, side = Math.sign(q || d.hx);
  const long = sticksOut(d, n, -c);
  if (f > 2.2 + long || f < -2 - long) return;
  const beam = Math.max(beamAt(f), beamAt(Math.min(2.2, f + long)), beamAt(Math.max(-2, f - long)));
  const aside = beam + sticksOut(d, c, n) + 0.1 - Math.abs(q), on = 2.3 + long - f;
  if (aside <= 0) return;
  // between the boat and the quay there is no room to go aside
  const pinned = side * d.x > 0 && Math.abs(d.x) + aside > edgeFor(d, side as 1 | -1);
  if (on < aside || (pinned && f > 0)) (d.x += n * Math.min(on, most)), (d.z -= c * Math.min(on, most));
  else (d.x += side * c * Math.min(aside, most)), (d.z += side * n * Math.min(aside, most) + (pinned ? most : 0));
}

/** The birds doze around their own spot, and make way in good time: past the tips of the oars, or close along the quay. */
export function stepBirds(birds: Bird[], s: Boat, t: number, dt: number) {
  for (const d of birds) {
    const ahead = s.z - d.z; // the boat goes toward -z
    let ux: number, uz: number, quick = 1.2, short = 0;
    if (ahead < SIGHT && ahead > -PAST) {
      const eta = Math.max(0, ahead - 2.4) / Math.max(0.6, s.v * Math.cos(s.heading));
      d.lane = choose(d, s, eta);
      short = Math.abs(d.lane - d.x);
      const pace = Math.min(FAST, Math.max(EASY, (short / Math.max(0.3, eta)) * 1.3));
      ux = Math.sign(d.lane - d.x) * Math.min(pace, short * 2.5);
      // and a little ahead of the boat; as fast as it can when it is caught between the boat and the quay
      const stuck = Math.min(1, underBow(d, d.lane, passes(d, s)) * 3) * (ahead > 0 ? 1 : 0);
      uz = ahead > 0 ? -Math.max(Math.min(1, short) * Math.min(1, pace * 0.5), stuck * Math.min(FAST + 1, s.v + 0.8)) : 0;
      quick = 2 + pace + stuck * 3;
    } else {
      d.lane = null;
      // drift around home, slowly
      ux = (d.hx + Math.sin(t * 0.13 + d.seed) * 0.9 - d.x) * 0.16;
      uz = (d.hz + Math.cos(t * 0.11 + d.seed * 1.7) * 1.3 - d.z) * 0.16;
      const calm = Math.min(1, EASY / Math.max(0.01, Math.hypot(ux, uz)));
      (ux *= calm), (uz *= calm);
    }
    // not on top of one another: one hangs back, the other goes ahead
    for (const o of birds) {
      const room = (ROOM[d.kind] + ROOM[o.kind]) / 2;
      const apart = Math.hypot(d.x - o.x, d.z - o.z);
      if (o !== d && apart < room) uz += Math.sign(d.z - o.z || d.seed - o.seed) * 2.6 * (1 - apart / room);
    }
    const k = 1 - Math.exp(-quick * dt);
    d.vx += (ux - d.vx) * k;
    d.vz += (uz - d.vz) * k;
    d.x += d.vx * dt;
    d.z += d.vz * dt;
    if (Math.abs(ahead) < 4) shove(d, s, dt);
    const over = Math.abs(d.x) - edgeFor(d, Math.sign(d.x) as 1 | -1);
    if (over > 0) d.x -= Math.sign(d.x) * Math.min(over, 2 * dt);
    const speed = Math.hypot(d.vx, d.vz);
    if (d.lane !== null || speed > 0.06) {
      // the beak (model +Z) turns toward where the bird swims, the short way round; clear of the boat it swims
      // along with it, so that no tail lies under an oar and no beak in the quay
      const own = 0.18 * Math.sin(t * 0.8 + d.seed * 2.3);
      const want = d.lane !== null ? Math.atan2(Math.sign(d.lane - d.x) * Math.min(1, short / 0.8), -0.6) + own : Math.atan2(d.vx, d.vz);
      const diff = Math.atan2(Math.sin(want - d.yaw), Math.cos(want - d.yaw));
      d.yaw += diff * (1 - Math.exp(-(3 + speed) * dt));
    }
  }
}
