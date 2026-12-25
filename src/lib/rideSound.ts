/**
 * Sounds of the ride (chapter 6), built from the shared procedural helpers in `sound.ts`: a wheel
 * dropping into a pothole, the bang over a bridge ramp or against the barrier, and the ropes and the
 * wagon bed creaking under a leaning load. Every one has a visual twin: the bed jolts, the load
 * meter jumps, and the caption says "het touw kraakt".
 */
import { noise, sfxOut, tone } from "./sound";

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** Wood under strain: a stick-slip squeal, a sawtooth whose pitch stutters through a narrow band. */
export function strain(pitch: number, dur: number, gain: number, delay = 0) {
  const g0 = sfxOut();
  if (!g0) return;
  const { c, out } = g0;
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  o.type = "sawtooth";
  // the stutter: the pitch catches and slips in small irregular steps
  let at = t;
  let f = pitch;
  o.frequency.setValueAtTime(f, t);
  while (at < t + dur) {
    at += rnd(0.018, 0.05);
    f = pitch * rnd(0.82, 1.25);
    o.frequency.linearRampToValueAtTime(f, at);
  }
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.setValueAtTime(pitch * 5.5, t);
  band.frequency.linearRampToValueAtTime(pitch * rnd(6.5, 8), t + dur);
  band.Q.value = 7;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.25);
  // grains: the squeal comes in small bursts, not as one tone
  for (let k = t + dur * 0.25; k < t + dur * 0.85; k += rnd(0.04, 0.08)) g.gain.setValueAtTime(gain * rnd(0.35, 1), k);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(band).connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** The cart rattling after a jolt: loose boards and the tailboard knocking. */
function rattle(n: number, gain: number, delay = 0) {
  for (let i = 0; i < n; i++) noise({ dur: 0.035, freq: rnd(900, 1900), q: 3, gain: gain * (1 - i / (n + 1)) }, delay + 0.03 + i * rnd(0.045, 0.08));
}

export const rideSfx = {
  /** A wheel drops into a pothole: a dull thud, muddy water splashing, the bed and sacks rattling. */
  pothole(strength: number) {
    const k = Math.max(0.35, Math.min(1, strength / 0.5));
    tone({ freq: 92, to: 42, dur: 0.22, gain: 0.55 * k });
    noise({ dur: 0.1, freq: 260, q: 0.6, gain: 0.35 * k, type: "lowpass" });
    noise({ dur: 0.32, freq: 1400, q: 0.9, gain: 0.16 * k, sweepTo: 450, attack: 0.02 }, 0.025);
    noise({ dur: 0.18, freq: 2600, q: 1.4, gain: 0.05 * k, sweepTo: 1200, attack: 0.01 }, 0.06);
    rattle(3 + Math.round(k * 2), 0.11 * k, 0.05);
    noise({ dur: 0.14, freq: 320, q: 0.5, gain: 0.22 * k, type: "lowpass", attack: 0.01 }, 0.1);
  },
  /** Over a bridge ramp too fast, or into the barrier: wood on wood, and the whole load shaking. */
  bang(strength: number, barrier: boolean) {
    const k = Math.max(0.4, Math.min(1, strength / 0.5));
    tone({ freq: barrier ? 140 : 110, to: barrier ? 70 : 55, dur: 0.18, gain: 0.5 * k });
    noise({ dur: 0.06, freq: barrier ? 1500 : 1100, q: 1.2, gain: 0.3 * k });
    rattle(5, 0.12 * k, 0.04);
    if (barrier) strain(150, 0.35, 0.06, 0.08);
  },
  /** The load leans: ropes and the bed groan, louder and higher the further it leans. */
  creak(lean: number) {
    const k = Math.max(0, Math.min(1, (lean - 0.5) / 0.5));
    strain(rnd(105, 125) + k * 40, rnd(0.45, 0.6), 0.05 + k * 0.07);
    if (k > 0.4) strain(rnd(190, 230), 0.3, 0.03 + k * 0.03, rnd(0.15, 0.3));
  },
};
