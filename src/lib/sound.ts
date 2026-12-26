"use client";

/**
 * Procedural sound effects on the Web Audio API: no audio files, no dependencies. The music
 * (`lib/music.ts`, from files) shares this context and has its own bus.
 * Every cue also has a visual counterpart elsewhere (CLAUDE.md #10).
 */
import { bend } from "./knocks";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
/** The effects on a bus of their own, so that a scene that ends can let go of what still sounds. */
let effects: GainNode | null = null;
/** The background beds (water, wind) on their own bus, so they can be off while effects stay on. */
let beds: GainNode | null = null;
let bedsOn = true;
let muted = false;
/** The music on its own bus (switchable in the settings), through a ducker that dips it under important sounds. */
let musicBus: GainNode | null = null;
let ducker: GainNode | null = null;
let musicOn = true;
let duckUntil = 0;

/** The last stop before the speaker: a bomb beside a fire with the music on adds up to more than it can take (`bend`). */
function ceiling(c: AudioContext): AudioNode {
  const room = 3;
  const into = c.createGain();
  into.gain.value = 1 / room;
  const shape = c.createWaveShaper();
  shape.curve = Float32Array.from({ length: 4097 }, (_, i) => bend((i / 2048 - 1) * room));
  into.connect(shape).connect(c.destination);
  return into;
}

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ceiling(ctx));
    effects = ctx.createGain();
    effects.connect(master);
    beds = ctx.createGain();
    beds.gain.value = bedsOn ? 1 : 0;
    beds.connect(master);
    musicBus = ctx.createGain();
    musicBus.gain.value = musicOn ? 1 : 0;
    musicBus.connect(master);
    ducker = ctx.createGain();
    ducker.connect(musicBus);
  }
  return ctx;
}

/**
 * Where the music engine (`lib/music.ts`) plugs in: the shared context, `out` for the music (it
 * ducks) and `sting` for the short stings (they don't).
 */
export function musicGraph(): { c: AudioContext; out: GainNode; sting: GainNode } | null {
  const c = ac();
  return c && ducker && musicBus ? { c, out: ducker, sting: musicBus } : null;
}

export function setMusicBus(on: boolean) {
  musicOn = on;
  if (musicBus && ctx) musicBus.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.3);
}

/** Dip the music to `depth` for `hold` seconds, so an important sound (whistle, siren, bell) is heard. */
export function duckMusic(depth: number, hold: number) {
  if (!ctx || !ducker) return;
  const now = ctx.currentTime;
  duckUntil = Math.max(duckUntil, now + hold);
  ducker.gain.cancelScheduledValues(now);
  ducker.gain.setTargetAtTime(depth, now, 0.06);
  ducker.gain.setTargetAtTime(1, duckUntil, 0.6);
}

/** Call from a user gesture (iOS only starts audio after a tap). */
export function unlockAudio() {
  const c = ac();
  if (c && c.state === "suspended") void c.resume();
}

/** Silences everything without losing state: the page went to the background, or the game is paused. */
export function setSuspended(value: boolean) {
  if (!ctx) return;
  if (value && ctx.state === "running") void ctx.suspend();
  if (!value && ctx.state === "suspended") void ctx.resume();
}

export function setAmbience(on: boolean) {
  bedsOn = on;
  if (beds && ctx) beds.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05);
}

export function setMuted(value: boolean) {
  muted = value;
  if (master && ctx) master.gain.setTargetAtTime(value ? 0 : 0.9, ctx.currentTime, 0.03);
}

/** The context and the effects output, for sounds built elsewhere (`lib/rideSound.ts`). */
export function sfxOut(): { c: AudioContext; out: GainNode } | null {
  const c = ac();
  return c && effects ? { c, out: effects } : null;
}

/** A game is left or starts again: what still sounds of it (a siren, an aircraft) dies away, new sounds start afresh. */
export function letGo() {
  if (!ctx || !master || !effects) return;
  const old = effects;
  old.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
  window.setTimeout(() => old.disconnect(), 2000);
  effects = ctx.createGain();
  effects.connect(master);
}

/** The same for what goes on sounding (wheels, fire): silent when "Achtergrondgeluid" is off. */
export function bedOut(): { c: AudioContext; out: GainNode } | null {
  const c = ac();
  return c && beds ? { c, out: beds } : null;
}

function noiseBuffer(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

export interface NoiseOpts { dur: number; freq: number; q?: number; gain: number; type?: BiquadFilterType; attack?: number; sweepTo?: number }
export function noise({ dur, freq, q = 1, gain, type = "bandpass", attack = 0.003, sweepTo }: NoiseOpts, delay = 0) {
  const c = ac();
  if (!c || !effects) return;
  const t = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, dur);
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(effects);
  src.start(t);
  src.stop(t + dur + 0.02);
}

export interface ToneOpts { freq: number; dur: number; gain: number; type?: OscillatorType; to?: number; attack?: number }
export function tone({ freq, dur, gain, type = "sine", to, attack = 0.005 }: ToneOpts, delay = 0) {
  const c = ac();
  if (!c || !effects) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(effects);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  /** Typewriter key. */
  key() {
    noise({ dur: 0.035, freq: 2600 + Math.random() * 900, q: 2.5, gain: 0.12 });
    tone({ freq: 180, dur: 0.03, gain: 0.05, type: "square" });
  },
  /** Rubber stamp on paper. */
  stamp() {
    tone({ freq: 95, to: 48, dur: 0.16, gain: 0.5 });
    noise({ dur: 0.09, freq: 700, q: 0.7, gain: 0.35, type: "lowpass" });
  },
  paper() {
    noise({ dur: 0.22, freq: 3200, q: 0.8, gain: 0.07, sweepTo: 1400, attack: 0.04 });
  },
  /** Glass panel touching glass or wood. */
  clink() {
    const base = 1900 + Math.random() * 700;
    tone({ freq: base, dur: 0.28, gain: 0.07 });
    tone({ freq: base * 1.52, dur: 0.2, gain: 0.04 });
    tone({ freq: base * 2.31, dur: 0.12, gain: 0.025 });
  },
  /** Panel settling into straw. */
  settle() {
    noise({ dur: 0.16, freq: 1500, q: 0.6, gain: 0.16, sweepTo: 600 });
    tone({ freq: 150, to: 90, dur: 0.12, gain: 0.25 });
  },
  reject() {
    tone({ freq: 210, to: 150, dur: 0.14, gain: 0.12, type: "triangle" });
  },
  /** Crate lid and hammer. */
  lid() {
    for (let i = 0; i < 3; i++) {
      tone({ freq: 130, to: 70, dur: 0.12, gain: 0.45 }, 0.25 + i * 0.17);
      noise({ dur: 0.05, freq: 1800, q: 1, gain: 0.2 }, 0.25 + i * 0.17);
    }
    noise({ dur: 0.3, freq: 500, q: 0.5, gain: 0.25, type: "lowpass", attack: 0.05 });
  },
  /** Distant shock wave. */
  rumble() {
    duckMusic(0.45, 2.4);
    noise({ dur: 2.6, freq: 70, q: 0.4, gain: 0.9, type: "lowpass", attack: 0.5 });
    tone({ freq: 38, to: 26, dur: 2.2, gain: 0.5, attack: 0.4 });
  },
  /** Church bell of the Sint-Jan. */
  bell() {
    duckMusic(0.5, 2.6);
    const partials = [1, 2.0, 2.4, 3.0, 4.2, 5.4];
    partials.forEach((p, i) =>
      tone({ freq: 196 * p, dur: 3.2 - i * 0.4, gain: 0.16 / (i + 1), attack: 0.004 }),
    );
  },
  /** Bicycle bell: two bright strikes. */
  ring() {
    for (const d of [0, 0.13]) {
      tone({ freq: 2350, dur: 0.5, gain: 0.09 }, d);
      tone({ freq: 3520, dur: 0.3, gain: 0.05 }, d);
    }
  },
  /** A bomb coming down: the falling whistle that gives you time to get away. */
  fall() {
    duckMusic(0.6, 2.4);
    tone({ freq: 1700, to: 320, dur: 2.5, gain: 0.07, type: "triangle", attack: 0.3 });
  },
  /** An aircraft passing overhead: a low drone that swells and fades. */
  drone() {
    duckMusic(0.65, 4.5);
    const c = ac();
    if (!c || !effects) return;
    const t = c.currentTime;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.1, t + 2.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 5.4);
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 520;
    for (const [freq, det] of [[82, 0], [84.5, 5]] as const) {
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(freq, t);
      o.frequency.linearRampToValueAtTime(freq * 0.93, t + 5.4);
      o.detune.value = det;
      o.connect(f);
      o.start(t);
      o.stop(t + 5.5);
    }
    f.connect(g).connect(effects);
  },
  /** Air-raid siren: a slow wail, two rises. */
  siren() {
    duckMusic(0.55, 11);
    const c = ac();
    if (!c || !effects) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(380, t);
    for (let i = 0; i < 2; i++) {
      o.frequency.linearRampToValueAtTime(640, t + 3 + i * 7);
      o.frequency.linearRampToValueAtTime(380, t + 6.5 + i * 7);
    }
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.045, t + 1.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 14);
    o.connect(g).connect(effects);
    o.start(t);
    o.stop(t + 14.5);
  },
  /** The jump: a rush of air. */
  leap() {
    noise({ dur: 0.34, freq: 600, q: 0.7, gain: 0.17, sweepTo: 1800, attack: 0.03 });
  },
  /** The alley is coming: a soft tick to say "now you can jump". */
  cue() {
    tone({ freq: 1180, dur: 0.07, gain: 0.04, type: "triangle" });
  },
  /** Pigeons taking off: a quick run of soft wing claps. */
  flutter() {
    for (let i = 0; i < 7; i++) noise({ dur: 0.04, freq: 700 + Math.random() * 400, q: 0.8, gain: 0.05 - i * 0.005 }, i * 0.07 + Math.random() * 0.02);
  },
  /** A duck, softly, further off. */
  quack() {
    tone({ freq: 420, to: 330, dur: 0.12, gain: 0.04, type: "sawtooth", attack: 0.01 });
    tone({ freq: 400, to: 310, dur: 0.1, gain: 0.03, type: "sawtooth", attack: 0.01 }, 0.18);
  },
  whistle() {
    duckMusic(0.35, 1.6);
    tone({ freq: 2300, to: 2500, dur: 0.5, gain: 0.12, type: "square", attack: 0.02 });
    tone({ freq: 2380, dur: 0.5, gain: 0.08, type: "sine", attack: 0.02 });
  },
  /** A star earned: the n-th of three, each a step higher. */
  star(n: number) {
    const f = [660, 880, 1108][n] ?? 1108;
    tone({ freq: f, dur: 0.55, gain: 0.075 });
    tone({ freq: f * 2.01, dur: 0.35, gain: 0.03 }, 0.02);
  },
  /** Quiet confirmation when something goes right. */
  chime() {
    tone({ freq: 660, dur: 0.5, gain: 0.07 });
    tone({ freq: 990, dur: 0.6, gain: 0.05 }, 0.09);
  },
};

let bed: { src: AudioBufferSourceNode; lfo: OscillatorNode; gain: GainNode } | null = null;

/** Water lapping against the quay, or wind over the roofs: slowly swelling and fading. */
export const ambience = {
  start() {
    const c = ac();
    if (!c || !master || bed) return;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(c, 4);
    src.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.11, c.currentTime + 2.5);
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.17;
    const depth = c.createGain();
    depth.gain.value = 0.05;
    lfo.connect(depth).connect(gain.gain);
    src.connect(filter).connect(gain).connect(beds ?? master);
    src.start();
    lfo.start();
    bed = { src, lfo, gain };
  },
  stop() {
    if (!bed || !ctx) return;
    const { src, lfo, gain } = bed;
    bed = null;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
    src.stop(ctx.currentTime + 1.2);
    lfo.stop(ctx.currentTime + 1.2);
  },
};
