"use client";

import { TRACKS, trackSrc, type Cue, type TrackId } from "@/data/music";
import { duckMusic, musicGraph, setMusicBus } from "./sound";
import { Tension, choiceSting, satchelSting } from "./musicSynth";

/**
 * The music engine. One deck plays a track from a decoded buffer, sample-accurate, and loops it
 * by crossfading from the loop end back to the loop start. A change of track crossfades decks.
 * In a minigame the deck is layered: calm, the music sounds far away (a closed low-pass) and a
 * tension layer is silent; as the danger rises the music opens up and the tension layer comes in.
 */

interface Voice { src: AudioBufferSourceNode; gain: GainNode; t0: number; offset: number; next?: Voice }
interface Deck { id: TrackId; buffer: AudioBuffer; level: GainNode; filter: BiquadFilterNode; voice: Voice; tension?: Tension }

const buffers = new Map<string, Promise<AudioBuffer | null>>();
const KEEP = 3;
let deck: Deck | null = null;
let wanted: Cue | null = null;
let base: Cue | null = null;
const stack: { id: number; cue: Cue }[] = [];
let stackId = 0;
let enabled = true;
let token = 0;
let timer = 0;
let lastIntensity = -1;
/** Context time at which the last track has faded out: a new piece starts only after it. */
let quietAt = 0;
/** Two different pieces never sound together: the old one fades out, a breath, then the new one. */
const OUT = 0.9;
const GAP = 0.25;
/** Where each track was left, so going back to the map picks it up again. */
const resume = new Map<TrackId, { at: number; when: number }>();

function load(src: string): Promise<AudioBuffer | null> {
  const g = musicGraph();
  if (!g) return Promise.resolve(null);
  let p = buffers.get(src);
  if (!p) {
    p = fetch(src)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((a) => g.c.decodeAudioData(a))
      .catch(() => null);
    buffers.set(src, p);
    // keep only the last few decoded tracks in memory (a minute of audio is ~10 MB)
    while (buffers.size > KEEP) buffers.delete(buffers.keys().next().value!);
  }
  return p;
}

const curve = (out: boolean) => Float32Array.from({ length: 32 }, (_, i) => (out ? Math.cos : Math.sin)(((i / 31) * Math.PI) / 2));

/** Start `buffer` at `offset` at context time `t`, fading in over `fade` seconds (0: at once). */
function voice(d: { buffer: AudioBuffer; filter: AudioNode }, offset: number, t: number, fade: number): Voice {
  const g = musicGraph()!;
  const src = g.c.createBufferSource();
  src.buffer = d.buffer;
  const gain = g.c.createGain();
  if (fade > 0) gain.gain.setValueCurveAtTime(curve(false), t, fade);
  src.connect(gain).connect(d.filter);
  src.start(t, Math.max(0, offset));
  return { src, gain, t0: t, offset };
}

/** Schedule the jump back to the loop start for the deck's current voice, once it is near. */
function scheduleLoop(d: Deck) {
  const loop = TRACKS[d.id].loop;
  const v = d.voice;
  if (!loop || v.next) return;
  const c = musicGraph()!.c;
  const jumpAt = v.t0 + (loop.end - v.offset);
  if (jumpAt - c.currentTime > 6) return;
  const half = loop.xf / 2;
  const n = voice(d, loop.start - half, jumpAt - half, loop.xf);
  v.gain.gain.cancelScheduledValues(jumpAt - half);
  v.gain.gain.setValueCurveAtTime(curve(true), Math.max(c.currentTime, jumpAt - half), loop.xf);
  v.src.stop(jumpAt + half + 0.05);
  v.next = n;
  d.voice = n;
}

function position(d: Deck): number {
  const c = musicGraph()!.c;
  return d.voice.offset + Math.max(0, c.currentTime - d.voice.t0);
}

function fadeOut(d: Deck, secs: number) {
  const c = musicGraph()!.c;
  const loop = TRACKS[d.id].loop;
  if (loop) resume.set(d.id, { at: position(d), when: Date.now() });
  d.level.gain.cancelScheduledValues(c.currentTime);
  d.level.gain.setTargetAtTime(0, c.currentTime, secs / 4);
  for (let v: Voice | undefined = d.voice; v; v = v.next) v.src.stop(c.currentTime + secs + 0.1);
  d.tension?.stop(secs);
}

function tick() {
  if (!deck) return;
  scheduleLoop(deck);
  deck.tension?.tick();
}

async function apply() {
  const cue = enabled ? (stack.at(-1)?.cue ?? base) : null;
  wanted = cue;
  const g = musicGraph();
  if (!g) return;
  if (deck && cue && deck.id === cue.track) {
    // same piece (dossier into its minigame): keep playing, only add or drop the tension layer
    deck.level.gain.setTargetAtTime(cue.level, g.c.currentTime, 0.5);
    const root = TRACKS[cue.track].root;
    if (cue.layered && root && !deck.tension) (deck.tension = new Tension(g.c, deck.level, root)), (lastIntensity = -1), intensity(0);
    if (!cue.layered && deck.tension) {
      deck.tension.stop();
      deck.tension = undefined;
      deck.filter.frequency.setTargetAtTime(20000, g.c.currentTime, 0.6);
    }
    return;
  }
  const mine = ++token;
  if (deck) fadeOut(deck, OUT), (quietAt = g.c.currentTime + OUT), (deck = null);
  if (!cue) return;
  const buffer = await load(trackSrc(cue.track));
  if (!buffer || mine !== token || wanted !== cue) return;
  const c = g.c;
  const level = c.createGain();
  level.gain.value = cue.level;
  level.connect(g.out);
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 20000;
  filter.connect(level);
  const loop = TRACKS[cue.track].loop;
  const left = resume.get(cue.track);
  // pick up where the track was left within the last five minutes, else from the top
  const from = loop && left && Date.now() - left.when < 300_000 && left.at < loop.end - 4 ? left.at : 0;
  const at = Math.max(c.currentTime + 0.05, quietAt + GAP);
  const d: Deck = { id: cue.track, buffer, level, filter, voice: voice({ buffer, filter }, from, at, from > 0 ? 1.5 : 1) };
  const root = TRACKS[cue.track].root;
  if (cue.layered && root) d.tension = new Tension(c, level, root);
  deck = d;
  lastIntensity = -1;
  if (d.tension) intensity(0);
  if (!timer) timer = window.setInterval(tick, 250);
}

/** 0 (calm) .. 1 (seen, caught); call every frame from a minigame, it only acts on real changes. */
export function intensity(x: number) {
  if (!deck?.tension) return;
  const v = Math.max(0, Math.min(1, x));
  if (Math.abs(v - lastIntensity) < 0.02) return;
  lastIntensity = v;
  const c = musicGraph()!.c;
  // far away (1.4 kHz) when calm, fully open when it gets close
  deck.filter.frequency.setTargetAtTime(1400 * Math.pow(20000 / 1400, Math.pow(v, 0.7)), c.currentTime, v > 0.5 ? 0.25 : 0.8);
  deck.tension.set(v);
}

export const music = {
  /** What the current screen wants (`sceneCue`). */
  base(cue: Cue | null) {
    base = cue;
    void apply();
  },
  /** An overlay with its own music (a scene in 2026); returns the function that takes it off again. */
  push(cue: Cue) {
    const id = ++stackId;
    stack.push({ id, cue });
    void apply();
    return () => {
      const i = stack.findIndex((s) => s.id === id);
      if (i >= 0) stack.splice(i, 1);
      void apply();
    };
  },
  enable(on: boolean) {
    enabled = on;
    setMusicBus(on);
    void apply();
  },
  intensity,
  /** Short stings: a choice made, something in the satchel, a chapter finished. */
  async sting(kind: "keuze" | "tas" | "klaar") {
    const g = musicGraph();
    if (!g || !enabled) return;
    if (kind === "keuze") return duckMusic(0.55, 2), choiceSting(g.c, g.sting);
    if (kind === "tas") return duckMusic(0.7, 1.2), satchelSting(g.c, g.sting);
    // the next piece waits until the closing chord has rung out
    quietAt = Math.max(quietAt, g.c.currentTime + 4.2);
    const b = await load("/audio/klaar.m4a");
    if (!b) return;
    duckMusic(0.25, 4.5);
    const src = g.c.createBufferSource();
    src.buffer = b;
    const gain = g.c.createGain();
    gain.gain.value = 0.85;
    src.connect(gain).connect(g.sting);
    src.start();
  },
};

// dev aid: scripts read what plays (ignored in production builds)
if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
  Object.assign(window, {
    __music: () => deck && { track: deck.id, at: position(deck), cutoff: deck.filter.frequency.value, layered: !!deck.tension, state: musicGraph()?.c.state },
  });
}
