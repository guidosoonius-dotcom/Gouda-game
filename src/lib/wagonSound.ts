/**
 * The horse and wagon of De rit, heard as well as seen: every hoof as it comes down, and the iron tyres
 * under it all. Setts clatter, planks sound hollow, sand hardly at all: you hear what you ride on and how
 * fast, which is what the load depends on. On screen the road and the pace say the same.
 */
import type { Surface } from "@/components/ride/sim";
import { between, level, patter, type Strike } from "./knocks";
import { bedOut, noise } from "./sound";
import { hush, play, turn, voice, type Voice } from "./voices";

/** When each hoof lands in one loop of the walk (left hind, left front, right hind, right front): `paard.glb`. */
export const HOOVES = [0.23, 0.48, 0.73, 0.98];

/** One hoof: the heel, and right after it the toe. */
export const HOOF: Record<Surface, () => Strike[]> = {
  keien: () => {
    const f = between(760, 980);
    return [
      { f: 135, body: 0.5, ring: 0.018, hiss: 0.5, bright: 5200, snap: 0.004 },
      { f, body: 0.42, ring: 0.016, hiss: 0, bright: 1, snap: 0.001 },
      { f: f * 1.24, body: 0.34, ring: 0.02, hiss: 0.5, bright: 6000, snap: 0.003, after: between(0.016, 0.026) },
      { f: f * 2.7, body: 0.1, ring: 0.008, hiss: 0, bright: 1, snap: 0.001, after: 0.018 },
    ];
  },
  brug: () => {
    // a hollow deck: deep for whoever wears headphones, and high enough to carry on a phone
    const f = between(205, 250);
    return [
      { f, body: 0.7, ring: 0.05, hiss: 0.45, bright: 2200, snap: 0.007 },
      { f: f * 2.3, body: 0.55, ring: 0.034, hiss: 0, bright: 1, snap: 0.001 },
      { f: f * 3.9, body: 0.3, ring: 0.018, hiss: 0.3, bright: 3200, snap: 0.004, after: between(0.012, 0.02) },
    ];
  },
  zand: () => [
    { f: between(78, 96), body: 0.6, ring: 0.03, hiss: 0.7, bright: 900, snap: 0.018 },
    { f: between(300, 380), body: 0.14, ring: 0.012, hiss: 0.5, bright: 2100, snap: 0.022, after: 0.03 },
  ],
};

/** The tyres at a walking pace: knocks a second, and what each is like. */
export const TYRE: Record<Surface, { many: number; knock: () => Strike }> = {
  keien: {
    many: 34,
    knock: () =>
      Math.random() < 0.55
        ? { f: between(85, 210), body: 0.6, ring: between(0.018, 0.04), hiss: 0.3, bright: 900, snap: 0.01 }
        : { f: between(420, 1250), body: 0.2, ring: between(0.006, 0.016), hiss: 0.5, bright: 3600, snap: 0.004 },
  },
  brug: {
    many: 15,
    knock: () =>
      Math.random() < 0.5
        ? { f: between(105, 190), body: 0.7, ring: between(0.045, 0.08), hiss: 0.4, bright: 900, snap: 0.012 }
        : { f: between(420, 760), body: 0.6, ring: between(0.018, 0.034), hiss: 0.4, bright: 2400, snap: 0.005 },
  },
  zand: { many: 90, knock: () => ({ f: between(60, 95), body: 0.1, ring: 0.02, hiss: 0.55, bright: between(700, 2600), snap: between(0.003, 0.009) }) },
};
const LEVEL: Record<Surface, { hoof: number; tyre: number }> = { keien: { hoof: 0.32, tyre: 0.24 }, brug: { hoof: 0.42, tyre: 0.26 }, zand: { hoof: 0.28, tyre: 0.15 } };
/** The pace (m/s) at which the wheels sound as they are written here. */
const WALK = 1.8;

interface Rig {
  c: AudioContext;
  tyres: Partial<Record<Surface, Voice>>;
  /** What still has to be worked out: a piece per picture, so none of them waits for the sound. */
  todo: (() => void)[];
}
let rig: Rig | null = null;

function open(): Rig | null {
  const bed = bedOut();
  if (!bed) return null;
  const { c, out } = bed;
  const tyres: Rig["tyres"] = {};
  const todo = (["zand", "keien", "brug"] as Surface[]).map((kind) => () => void (tyres[kind] = voice(c, out, level(patter(c.sampleRate, 3.4, TYRE[kind].many, TYRE[kind].knock)))));
  return { c, tyres, todo };
}

export const wagonSound = {
  /** A hoof comes down: harder the faster the horse goes, the front ones a little heavier. */
  step(leg: number, kind: Surface, v: number) {
    play(HOOF[kind], 0.4, { gain: LEVEL[kind].hoof * (leg % 2 ? 1 : 0.8) * Math.min(1.25, 0.55 + 0.25 * v) * between(0.85, 1.1), rate: [0.95, 1.04, 0.99, 1.08][leg] });
  },
  /** Every frame, from the moment the scene is there: the wheels turn at `v` metres a second over `kind`. */
  roll(v: number, kind: Surface) {
    rig ??= open();
    if (!rig) return;
    rig.todo.shift()?.();
    const pace = v / WALK;
    for (const k of Object.keys(rig.tyres) as Surface[]) turn(rig.c, rig.tyres[k]!, k === kind ? LEVEL[k].tyre * Math.min(1.3, pace) : 0, Math.min(1.7, 0.45 + 0.55 * pace));
  },
  /** The horse blows through its nose: it has stopped, and it waits. */
  snort() {
    for (let i = 0; i < 9; i++) noise({ dur: 0.055, freq: between(420, 700), q: 0.6, gain: 0.3 * (1 - i / 11), attack: 0.012 }, i * 0.043);
    noise({ dur: 0.55, freq: 1300, q: 0.4, gain: 0.1, sweepTo: 520, attack: 0.05 });
  },
  stop() {
    if (!rig) return;
    for (const v of Object.values(rig.tyres)) hush(rig.c, v);
    rig = null;
  },
};
