/** A weight on a spring, worked out exactly, so it swings the same at 30 and at 144 pictures a second. */
export class Spring {
  v = 0;
  constructor(public x = 0, private readonly stiff = 12, private readonly damp = 1) {}

  /** Toward `target` in `dt` seconds. `damp` 1 settles without swinging past it, less than 1 swings past it a little. */
  to(target: number, dt: number) {
    const w = this.stiff, z = Math.min(0.999, this.damp);
    const d = w * Math.sqrt(1 - z * z);
    const a = this.x - target;
    const b = (this.v + z * w * a) / d;
    const e = Math.exp(-z * w * dt), c = Math.cos(d * dt), s = Math.sin(d * dt);
    this.x = target + e * (a * c + b * s);
    this.v = e * (-z * w * (a * c + b * s) + d * (b * c - a * s));
    return this.x;
  }
  put(x: number, v = 0) {
    this.x = x;
    this.v = v;
  }
}

/** A slow wandering number between about -1 and 1, different for every `seed`. */
export const drift = (t: number, seed: number) => Math.sin(t * 1.07 + seed * 2.3) * 0.5 + Math.sin(t * 0.61 + seed * 5.1) * 0.32 + Math.sin(t * 2.13 + seed * 9.7) * 0.18;
export const ease = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
