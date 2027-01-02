import { AT, FOOT, HAND, SIDES, foot, hand, makePose, type Pose } from "./pose";

/**
 * A movement that is told from moment to moment: where the hips, the hands and the feet are at a few points in time, and
 * smooth curves through them. What holds on to something (hands, feet) never passes the spot it holds; the body may
 * swing a little past.
 */
type Three = [number, number, number];
export interface Key {
  t: number;
  hips?: Three;
  turn?: Three;
  chest?: Three;
  head?: Three;
  /** The ankle (left, up, ahead), heel up, and how far the knee points outward. */
  footL?: [...Three, number, number?];
  footR?: [...Three, number, number?];
  /** The wrist, which way the elbow points, how flat the palm lies. */
  handL?: [Three, Three, number?];
  handR?: [Three, Three, number?];
}

export class Track {
  readonly long: number;
  private readonly times: number[];
  private readonly rows: Pose[] = [];
  private readonly slopes: Float64Array[] = [];

  /** Each key says only what changes; the rest stays as it was. */
  constructor(keys: Key[], start: Pose = makePose()) {
    let last = start;
    this.times = keys.map((k) => k.t);
    this.long = this.times[this.times.length - 1];
    for (const k of keys) {
      const p = Float64Array.from(last);
      if (k.hips) p.set(k.hips, AT.hips);
      if (k.turn) p.set(k.turn, AT.hipsTurn);
      if (k.chest) p.set(k.chest, AT.chest);
      if (k.head) p.set(k.head, AT.head);
      for (const side of SIDES) {
        const f = side ? k.footR : k.footL, h = side ? k.handR : k.handL;
        if (f) (p.set(f.slice(0, 4) as number[], foot(side)), (p[foot(side) + 7] = f[4] ?? 0.25));
        if (h) (p.set([...h[0], ...h[1], h[2] ?? 0], hand(side)), (p[hand(side) + 7] = 1.6));
      }
      this.rows.push(p);
      last = p;
    }
    const n = keys.length;
    for (let i = 0; i < n; i++) {
      const m = new Float64Array(last.length);
      for (let c = 0; c < m.length; c++) {
        if (i === 0 || i === n - 1) continue;
        const [h0, h1] = [this.times[i] - this.times[i - 1], this.times[i + 1] - this.times[i]];
        const [d0, d1] = [(this.rows[i][c] - this.rows[i - 1][c]) / h0, (this.rows[i + 1][c] - this.rows[i][c]) / h1];
        const holds = c >= AT.foot;
        if (holds) m[c] = d0 * d1 <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1);
        else m[c] = ((d0 * h1 + d1 * h0) / (h0 + h1)) * 0.9;
      }
      this.slopes.push(m);
    }
  }

  at(t: number, to: Pose): Pose {
    const { times, rows, slopes } = this;
    let i = 0;
    while (i < times.length - 2 && t > times[i + 1]) i++;
    const h = times[i + 1] - times[i];
    const u = Math.max(0, Math.min(1, (t - times[i]) / h));
    const [a, b, ma, mb] = [rows[i], rows[i + 1], slopes[i], slopes[i + 1]];
    const [u2, u3] = [u * u, u * u * u];
    for (let c = 0; c < to.length; c++) to[c] = (2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * h * ma[c] + (3 * u2 - 2 * u3) * b[c] + (u3 - u2) * h * mb[c];
    return to;
  }
}

/** Moves a pose as a whole (the same pose, seen from another spot). */
export function shift(p: Pose, x: number, y: number, z: number) {
  for (const i of [AT.hips, ...SIDES.map(foot), ...SIDES.map(hand)]) ((p[i] += x), (p[i + 1] += y), (p[i + 2] += z));
  return p;
}

/** The same pose with left and right swapped. */
export function mirror(p: Pose) {
  p[0] *= -1;
  for (const i of [AT.hipsTurn, AT.chest, AT.head]) ((p[i + 1] *= -1), (p[i + 2] *= -1));
  const swap = (a: number, b: number, n: number, flip: number[]) => {
    for (let k = 0; k < n; k++) {
      const s = flip.includes(k) ? -1 : 1;
      const keep = p[a + k];
      p[a + k] = s * p[b + k];
      p[b + k] = s * keep;
    }
  };
  swap(foot(0), foot(1), FOOT, [0, 4, 6]);
  swap(hand(0), hand(1), HAND, [0, 3]);
  return p;
}
