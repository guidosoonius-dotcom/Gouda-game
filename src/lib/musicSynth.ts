"use client";

/**
 * The parts of the music made on the spot with Web Audio: the tension layer under a minigame (a
 * trembling low cluster and a heartbeat, in the key of the piece) and two short stings.
 */

/** A string-like tremolo on the tonic and its minor second, and a heartbeat that quickens. */
export class Tension {
  private out: GainNode;
  private drone: GainNode;
  private pulse: GainNode;
  private oscs: OscillatorNode[] = [];
  private level = 0;
  private nextBeat = 0;

  constructor(private c: AudioContext, dest: AudioNode, private root: number) {
    this.out = c.createGain();
    this.out.connect(dest);
    this.drone = c.createGain();
    this.drone.gain.value = 0;
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 700;
    const trem = c.createGain();
    trem.gain.value = 0.7;
    const lfo = c.createOscillator();
    lfo.frequency.value = 6.5;
    const depth = c.createGain();
    depth.gain.value = 0.3;
    lfo.connect(depth).connect(trem.gain);
    // tonic, octave, and a quiet minor second above: unease without a melody
    for (const [mult, gain, det] of [[1, 0.5, -4], [2, 0.32, 5], [2 * (16 / 15), 0.12, 0]] as const) {
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = root * mult;
      o.detune.value = det;
      const g = c.createGain();
      g.gain.value = gain;
      o.connect(g).connect(filter);
      this.oscs.push(o);
    }
    filter.connect(trem).connect(this.drone).connect(this.out);
    this.pulse = c.createGain();
    this.pulse.connect(this.out);
    this.oscs.push(lfo);
    for (const o of this.oscs) o.start();
  }

  /** 0..1: the drone comes in from 0.35, the heartbeat from 0.55. */
  set(intensity: number) {
    this.level = intensity;
    const d = Math.max(0, (intensity - 0.35) / 0.65);
    this.drone.gain.setTargetAtTime(d * d * 0.12, this.c.currentTime, 0.4);
  }

  /** Schedule heartbeats a little ahead; called about every quarter second. */
  tick() {
    const p = Math.max(0, (this.level - 0.55) / 0.45);
    const now = this.c.currentTime;
    if (p <= 0) return void (this.nextBeat = 0);
    if (this.nextBeat < now) this.nextBeat = now + 0.05;
    while (this.nextBeat < now + 0.5) {
      this.thump(this.nextBeat, 0.16 * p);
      this.thump(this.nextBeat + 0.2, 0.1 * p);
      this.nextBeat += 60 / (62 + 48 * p);
    }
  }

  private thump(t: number, gain: number) {
    const o = this.c.createOscillator();
    o.frequency.setValueAtTime(this.root, t);
    o.frequency.exponentialRampToValueAtTime(this.root * 0.6, t + 0.16);
    const g = this.c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g).connect(this.pulse);
    o.start(t);
    o.stop(t + 0.25);
  }

  stop(fade = 1.5) {
    const now = this.c.currentTime;
    this.out.gain.setTargetAtTime(0, now, fade / 4);
    for (const o of this.oscs) o.stop(now + fade + 0.1);
  }
}

const D = 293.66; // D4: the theme is in D minor

/** A soft piano-like note: a few partials, each dying away faster than the one below. */
function note(c: AudioContext, dest: AudioNode, freq: number, t: number, gain: number, dur: number) {
  [1, 2, 3, 4.01].forEach((p, i) => {
    const o = c.createOscillator();
    o.frequency.value = freq * p;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain / (1 + i * 1.8), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur / (1 + i * 0.7));
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + dur + 0.05);
  });
}

/** A choice is made: a low open D minor chord, like a weight set down. */
export function choiceSting(c: AudioContext, dest: AudioNode) {
  const t = c.currentTime + 0.02;
  note(c, dest, D / 4, t, 0.16, 3.2);
  note(c, dest, (D / 4) * 1.5, t + 0.05, 0.1, 3);
  note(c, dest, (D / 2) * 1.189, t + 0.12, 0.07, 2.6);
}

/** Something went into the satchel: a small rising arpeggio, like a music box. */
export function satchelSting(c: AudioContext, dest: AudioNode) {
  const t = c.currentTime + 0.02;
  [1, 1.189, 1.498, 2].forEach((m, i) => note(c, dest, D * 2 * m, t + i * 0.11, 0.05, 1.4));
}
