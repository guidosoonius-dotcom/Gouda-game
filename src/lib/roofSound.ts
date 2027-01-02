/**
 * Over de daken, the sounds you have to listen for: nailed boots on the setts below, zinc that rings under your own feet,
 * a tile that creaks and one that goes, pigeons in the dark, and the engine of the raid van. On screen: the rings, the
 * meter, the line about the boots, the headlights.
 */
import { between, level, patter, type Strike } from "./knocks";
import { bedOut, noise } from "./sound";
import { ahead, hush, play, turn, voice, type Voice } from "./voices";

const many = <T>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));

/** A nailed boot on a sett, heel and toe. */
export const BOOT = (): Strike[] => {
  const f = between(520, 640);
  return [
    { f: 128, body: 0.26, ring: 0.016, hiss: 0.3, bright: 1800, snap: 0.008 },
    { f, body: 0.6, ring: 0.016, hiss: 0.3, bright: 3600, snap: 0.003 },
    { f: f * 3.1, body: 0.22, ring: 0.008, hiss: 0.25, bright: 6000, snap: 0.002 },
    { f: f * 1.3, body: 0.3, ring: 0.012, hiss: 0.35, bright: 4200, snap: 0.005, after: between(0.07, 0.09) },
  ];
};
/** Thin sheet metal over boards: it booms and rings on. */
export const ZINC = (): Strike[] => {
  const f = between(480, 560);
  return [
    { f: 165, body: 0.3, ring: 0.03, hiss: 0.4, bright: 1700, snap: 0.01 },
    { f, body: 0.55, ring: 0.045, hiss: 0.2, bright: 2600, snap: 0.005 },
    { f: f * 1.53, body: 0.34, ring: 0.05, hiss: 0, bright: 1, snap: 0.001 },
    { f: f * 2.71, body: 0.16, ring: 0.036, hiss: 0, bright: 1, snap: 0.001 },
  ];
};
/** A tile that lies loose: it grinds on its batten and tips back. */
export const CREAK = (): Strike[] => [
  ...many(8, (i) => ({ f: between(700, 1150), body: 0.2, ring: 0.006, hiss: 0.4, bright: 3000, snap: 0.007, after: i * between(0.016, 0.022) })),
  { f: between(820, 960), body: 0.5, ring: 0.014, hiss: 0.5, bright: 3800, snap: 0.004, after: 0.19 },
];
/** One that goes: down over the others, a silence, and then the street. */
export const BREAK = (): Strike[] => [
  ...many(9, (i) => ({ f: between(620, 1000), body: 0.42, ring: 0.011, hiss: 0.5, bright: 3600, snap: 0.005, after: i * 0.062 + between(0, 0.02) })),
  ...many(12, (i) => ({ f: between(1100, 2900), body: 0.5 * (1 - i / 14), ring: 0.014, hiss: 0.6 * (1 - i / 14), bright: 5200, snap: 0.006, after: 0.98 + (i ? between(0, 0.22) : 0) })),
];
/** Pigeons going up all together: hard wing beats, faster than you can count. */
export const WINGS = (): Strike[] =>
  many(26, (i) => ({ f: between(480, 820), body: 0.16, ring: 0.006, hiss: 0.9 * (1 - i / 30), bright: between(1500, 3200), snap: 0.014, after: i * 0.034 + between(0, 0.014) }));
/** One stroke of a heavy engine, and what rattles along with it. */
export const MOTOR = (): Strike =>
  Math.random() < 0.6
    ? { f: between(96, 140), body: 0.15, ring: between(0.01, 0.016), hiss: 1, bright: 2600, snap: 0.01 }
    : { f: between(480, 1300), body: 0.6, ring: between(0.008, 0.02), hiss: 0.5, bright: 3200, snap: 0.005 };

const READY: [() => Strike[], number][] = [[BOOT, 0.3], [ZINC, 0.4], [CREAK, 0.4], [BREAK, 1.5], [WINGS, 1.2]];

let engine: { c: AudioContext; v: Voice } | null = null;

export const roofSfx = {
  /** Every frame: works the sounds out while the briefing is open, a piece at a time. */
  ready: () => ahead(READY),
  /** Boots in the street: how near (0 to 1) and to which side (-1 behind you, 1 ahead). */
  boot: (near: number, pan: number) => play(BOOT, 0.3, { gain: 0.05 + 0.3 * near, pan: pan * 0.6, dull: 1400 * 4 ** near, rate: between(0.94, 1.06) }),
  /** A foot in the gutter. */
  zinc: (loud: number) => play(ZINC, 0.4, { gain: Math.min(0.42, 0.13 + 1.1 * loud), rate: between(0.94, 1.08) }),
  creak: () => play(CREAK, 0.4, { gain: 0.3 }),
  break: () => play(BREAK, 1.5, { gain: 0.5 }),
  wings: () => play(WINGS, 1.2, { gain: 0.4 }),
  /** The heart in your throat: twice, low, while the light is on you. */
  heart() {
    for (const [after, gain] of [[0, 0.34], [0.17, 0.24]]) {
      noise({ dur: 0.11, freq: 170, q: 1.2, gain, attack: 0.012 }, after);
      noise({ dur: 0.05, freq: 520, q: 0.9, gain: gain * 0.35, attack: 0.008 }, after);
    }
  },
  /** Every frame: the van, 0 (not there) to 1 (right below you). */
  motor(near: number) {
    if (!engine && near > 0) {
      const bed = bedOut();
      if (bed) engine = { c: bed.c, v: voice(bed.c, bed.out, level(patter(bed.c.sampleRate, 1.6, 34, MOTOR), 2)) };
    }
    if (engine) turn(engine.c, engine.v, 0.34 * near, 0.86 + 0.3 * near, 0.15);
  },
  stop() {
    if (engine) hush(engine.c, engine.v);
    engine = null;
  },
};
