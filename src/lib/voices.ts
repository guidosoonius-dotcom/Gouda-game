/**
 * Plays what `knocks.ts` works out: single sounds in a few takes, and loops the game turns up and down.
 */
import { between, level, shot, type Strike } from "./knocks";
import { sfxOut } from "./sound";

/** So many takes of each sound, so it is never quite the same. */
const TAKES = 4;
const takes = new Map<() => Strike[], AudioBuffer[]>();

export interface How {
  gain: number;
  rate?: number;
  /** -1 left .. 1 right. */
  pan?: number;
  /** Muffled: little is left above this (Hz). */
  dull?: number;
}

/** The takes there are, with one more worked out as long as there are too few. */
function workOut(c: BaseAudioContext, make: () => Strike[], seconds: number) {
  const list = takes.get(make) ?? [];
  takes.set(make, list);
  if (list.length < TAKES) list.push(toBuffer(c, level(shot(c.sampleRate, seconds, make()))));
  return list;
}

/** Every frame, from the moment the scene is there: one take of what will be needed, so the first of them does not stutter. */
export function ahead(sounds: [make: () => Strike[], seconds: number][]) {
  const next = sounds.find(([make]) => (takes.get(make)?.length ?? 0) < TAKES);
  const fx = next && sfxOut();
  if (fx) workOut(fx.c, ...next);
}

/** One sound of a few strikes, `seconds` long at most; the takes take turns. */
export function play(make: () => Strike[], seconds: number, { gain, rate = 1, pan = 0, dull }: How) {
  const fx = sfxOut();
  if (!fx) return;
  const { c, out } = fx;
  const list = workOut(c, make, seconds);
  const src = c.createBufferSource();
  src.buffer = list[list.length < TAKES ? list.length - 1 : Math.floor(Math.random() * TAKES)];
  src.playbackRate.value = rate * between(0.97, 1.03);
  const g = c.createGain();
  g.gain.value = gain;
  let last: AudioNode = src.connect(g);
  if (dull) {
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = dull;
    last = last.connect(f);
  }
  if (pan && c.createStereoPanner) {
    const p = c.createStereoPanner();
    p.pan.value = pan;
    last = last.connect(p);
  }
  last.connect(out);
  src.start();
}

export function toBuffer(c: BaseAudioContext, data: Float32Array<ArrayBuffer>): AudioBuffer {
  const b = c.createBuffer(1, data.length, c.sampleRate);
  b.getChannelData(0).set(data);
  return b;
}

export interface Voice {
  src: AudioBufferSourceNode;
  gain: GainNode;
  loud: number;
  rate: number;
}

/** Something that goes on sounding: starts silent, the game turns it up. */
export function voice(c: BaseAudioContext, out: AudioNode, data: Float32Array<ArrayBuffer>): Voice {
  const src = c.createBufferSource();
  src.buffer = toBuffer(c, data);
  src.loop = true;
  const gain = c.createGain();
  gain.gain.value = 0;
  src.connect(gain).connect(out);
  src.start();
  return { src, gain, loud: 0, rate: 1 };
}

/** Louder or softer, faster or slower, within `soon` seconds. Every frame is fine: small changes are left out, a phone keeps a list of them all. */
export function turn(c: BaseAudioContext, v: Voice, loud: number, rate = 1, soon = 0.08) {
  if (Math.abs(loud - v.loud) > 0.004 || (loud === 0 && v.loud > 0)) v.gain.gain.setTargetAtTime((v.loud = loud), c.currentTime, soon);
  if (Math.abs(rate - v.rate) > 0.015) v.src.playbackRate.setTargetAtTime((v.rate = rate), c.currentTime, 0.1);
}

/** Fades it out and lets it go. */
export function hush(c: BaseAudioContext, v: Voice) {
  v.gain.gain.setTargetAtTime(0, c.currentTime, 0.12);
  v.src.stop(c.currentTime + 0.9);
}
