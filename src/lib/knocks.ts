/**
 * Sounds made of many small knocks, worked out sample by sample: a hoof on stone, iron tyres over setts,
 * a fire that crackles. Nothing to download, and no two strikes are the same. Pure: `tests/knocks.test.ts`.
 */
export interface Strike {
  /** The body that rings: pitch (Hz), level, and how long it takes to die away (s). */
  f: number;
  body: number;
  ring: number;
  /** The contact itself: a burst of noise, its level, how bright (Hz) and how short (s). */
  hiss: number;
  bright: number;
  snap: number;
  /** Seconds after the start of the sound. */
  after?: number;
}

export const between = (a: number, b: number) => a + Math.random() * (b - a);

/** Adds one strike to `data` from sample `at` on; past the end it goes on at the start, so a loop has no seam. */
function strike(data: Float32Array, rate: number, at: number, k: Strike) {
  // the ringing body: a resonance that dies away, two multiplications a sample
  const r = Math.exp(-1 / (k.ring * rate));
  const w = (2 * Math.PI * k.f) / rate;
  const a = 2 * r * Math.cos(w);
  const b = r * r;
  let y1 = 0;
  let y2 = (-k.body * Math.sin(w)) / r;
  const ringing = Math.min(data.length, Math.floor(rate * k.ring * 7));
  for (let i = 0, j = at % data.length; i < ringing; i++, j = j + 1 === data.length ? 0 : j + 1) {
    data[j] += y1;
    const y = a * y1 - b * y2;
    y2 = y1;
    y1 = y;
  }
  // the contact: noise through a soft filter, gone at once
  const soft = 1 - Math.exp((-2 * Math.PI * k.bright) / rate);
  const fade = Math.exp(-1 / (k.snap * rate));
  const hissing = Math.min(data.length, Math.floor(rate * k.snap * 7));
  let level = k.hiss;
  let air = 0;
  for (let i = 0, j = at % data.length; i < hissing; i++, j = j + 1 === data.length ? 0 : j + 1) {
    air += soft * (Math.random() * 2 - 1 - air);
    data[j] += level * air;
    level *= fade;
  }
}

/** One sound of a few strikes. */
export function shot(rate: number, seconds: number, strikes: Strike[]): Float32Array<ArrayBuffer> {
  const data = new Float32Array(Math.ceil(seconds * rate));
  for (const k of strikes) strike(data, rate, Math.floor((k.after ?? 0) * rate), k);
  return data;
}

/** A loop of strikes at uneven moments, `many` a second: most of them faint, a few loud. */
export function patter(rate: number, seconds: number, many: number, make: () => Strike): Float32Array<ArrayBuffer> {
  const data = new Float32Array(Math.ceil(seconds * rate));
  const n = Math.round(seconds * many);
  for (let i = 0; i < n; i++) {
    const loud = 0.12 + 0.88 * Math.random() ** 3;
    const k = make();
    strike(data, rate, Math.floor(((i + Math.random()) / n) * data.length), { ...k, body: k.body * loud, hiss: k.hiss * loud });
  }
  return data;
}

/** A loop of noise that falls off above `cut` Hz and breathes: `flutter` times a second louder and softer. */
export function roar(rate: number, seconds: number, cut: number, flutter: number): Float32Array<ArrayBuffer> {
  const n = Math.ceil(seconds * rate);
  const over = Math.floor(rate * 0.25);
  const out = new Float32Array(n);
  const k = 1 - Math.exp((-2 * Math.PI * cut) / rate);
  const top = 1 - Math.exp((-2 * Math.PI * cut * 7) / rate);
  const slow = 1 - Math.exp((-2 * Math.PI * flutter) / rate);
  let a = 0;
  let b = 0;
  let breath = 0;
  for (let i = 0; i < n + over; i++) {
    a += k * (Math.random() * 2 - 1 - a);
    b += top * (a - b);
    breath += slow * (Math.random() * 2 - 1 - breath);
    const v = b * Math.max(0.45, 1 + breath * Math.sqrt(rate / flutter) * 0.35);
    // the last stretch fades over into the first: no seam
    if (i < n) out[i] = i < over ? v * Math.sqrt(i / over) : v;
    else out[i - n] += v * Math.sqrt(1 - (i - n) / over);
  }
  return out;
}

/** All sounds together stay as they are up to this. */
const STRAIGHT = 0.7;
/** The sum of everything that sounds, for a speaker that goes no further than 1: bent, not cut off, which would crackle. */
export function bend(x: number): number {
  const over = Math.abs(x) - STRAIGHT;
  return over <= 0 ? x : Math.sign(x) * (STRAIGHT + (1 - STRAIGHT) * Math.tanh(over / (1 - STRAIGHT)));
}

/** Sets the loudest sample to 1. With `drive` the loud knocks are held back, so the soft ones come forward. */
export function level(data: Float32Array<ArrayBuffer>, drive = 0): Float32Array<ArrayBuffer> {
  let top = 1e-9;
  for (const v of data) top = Math.max(top, Math.abs(v));
  for (let i = 0; i < data.length; i++) data[i] = drive ? Math.tanh((drive * data[i]) / top) / Math.tanh(drive) : data[i] / top;
  return data;
}
