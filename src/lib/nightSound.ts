/**
 * The two games in which nobody may hear you. Nachtvaart: an oar knocks in its rowlock, bites the water and
 * drips, louder and brighter the more noise the boat makes (the meter on screen). Over de daken: shoes on
 * clay tiles.
 */
import { between, type Strike } from "./knocks";
import { strain } from "./rideSound";
import { noise } from "./sound";
import { ahead, play } from "./voices";

const many = <T>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));

/** One stroke: wood on wood, the blade going in, water curling round it, and the drops on the way back. */
export const OAR = (): Strike[] => {
  const f = between(230, 280);
  return [
    { f, body: 0.42, ring: 0.03, hiss: 0.25, bright: 1600, snap: 0.006 },
    { f: f * 2.35, body: 0.3, ring: 0.018, hiss: 0, bright: 1, snap: 0.001 },
    { f: 300, body: 0, ring: 0.001, hiss: 0.9, bright: 2200, snap: 0.045, after: 0.05 },
    ...many(30, () => ({ f: between(380, 1500), body: between(0.04, 0.24), ring: between(0.006, 0.02), hiss: 0.12, bright: 2600, snap: 0.01, after: 0.06 + 0.42 * Math.random() ** 1.4 })),
    ...many(6, (i) => ({ f: between(900, 2300), body: between(0.05, 0.13), ring: between(0.008, 0.016), hiss: 0, bright: 1, snap: 0.001, after: 0.52 + i * 0.075 + between(0, 0.05) })),
  ];
};

/** A shoe on a ridge tile: baked clay, hollow underneath, and a little grit. */
export const TILE = (): Strike[] => {
  const f = between(610, 880);
  return [
    { f, body: 0.5, ring: 0.011, hiss: 0.5, bright: 3800, snap: 0.004 },
    { f: f * 1.86, body: 0.25, ring: 0.008, hiss: 0, bright: 1, snap: 0.001 },
    { f: 190, body: 0.2, ring: 0.015, hiss: 0.2, bright: 3200, snap: 0.018, after: between(0.02, 0.035) },
  ];
};
/** Landing, or hanging on by your hands: several tiles at once, shifting. */
export const CLATTER = (): Strike[] => [
  { f: 125, body: 0.4, ring: 0.024, hiss: 0.5, bright: 2400, snap: 0.02 },
  { f: between(430, 520), body: 0.45, ring: 0.02, hiss: 0, bright: 1, snap: 0.001 },
  ...many(7, (i) => TILE().map((k) => ({ ...k, body: k.body * (1 - i * 0.1), hiss: k.hiss * (1 - i * 0.1), after: (k.after ?? 0) + i * between(0.03, 0.055) }))).flat(),
];

/** A knuckle on a pane of old glass in an iron frame. */
export const TAP = (): Strike[] => {
  const f = between(1500, 1750);
  return [
    { f, body: 0.5, ring: 0.012, hiss: 0.45, bright: 5200, snap: 0.002 },
    { f: f * 2.3, body: 0.22, ring: 0.02, hiss: 0, bright: 1, snap: 0.001 },
    { f: 540, body: 0.25, ring: 0.016, hiss: 0, bright: 1, snap: 0.001 },
  ];
};
/** One turn of a platen press, heard through a roof: the platen shuts, the ink disc clicks round, the wheel drags. */
export const PRESS = (): Strike[] => [
  { f: 190, body: 0.4, ring: 0.03, hiss: 0.5, bright: 2400, snap: 0.018 },
  { f: 640, body: 0.6, ring: 0.032, hiss: 0.2, bright: 2600, snap: 0.006 },
  { f: 1260, body: 0.34, ring: 0.034, hiss: 0.2, bright: 3800, snap: 0.003, after: 0.34 },
  ...many(12, (i) => ({ f: between(700, 1100), body: 0.06, ring: 0.008, hiss: 0.1, bright: 2200, snap: 0.01, after: 0.42 + i * 0.03 })),
];
/** Curtain rings running along an iron rod, and heavy cloth after them. */
export const CURTAIN = (): Strike[] => [
  ...many(11, (i) => ({ f: between(2100, 3400), body: 0.3, ring: 0.012, hiss: 0.2, bright: 6000, snap: 0.002, after: 0.04 + i * between(0.03, 0.045) })),
  { f: 300, body: 0, ring: 0.001, hiss: 0.8, bright: 1900, snap: 0.12, after: 0.05 },
];
/** The iron casement falls into its frame. */
export const CASEMENT = (): Strike[] => [
  { f: 230, body: 0.42, ring: 0.036, hiss: 0.9, bright: 3200, snap: 0.012 },
  { f: 830, body: 0.5, ring: 0.05, hiss: 0, bright: 1, snap: 0.001 },
  { f: 1940, body: 0.25, ring: 0.045, hiss: 0.4, bright: 5000, snap: 0.004, after: 0.012 },
  { f: 870, body: 0.18, ring: 0.03, hiss: 0.3, bright: 3000, snap: 0.006, after: 0.09 },
];
/** A fist on a plank door, and the latch that jumps. */
export const BANG = (): Strike[] => {
  const f = between(105, 125);
  return [
    { f, body: 0.42, ring: 0.03, hiss: 0.85, bright: 2600, snap: 0.014 },
    { f: f * 5.6, body: 0.8, ring: 0.03, hiss: 0, bright: 1, snap: 0.001 },
    { f: between(1300, 1600), body: 0.26, ring: 0.014, hiss: 0.25, bright: 4000, snap: 0.004, after: 0.014 },
  ];
};

/** What each game needs, and how long it lasts at most (s). */
const READY: Record<"water" | "roof", [() => Strike[], number][]> = {
  water: [[OAR, 1.1]],
  roof: [[TILE, 0.2], [CLATTER, 0.6], [TAP, 0.2], [PRESS, 0.9], [CURTAIN, 0.8], [CASEMENT, 0.5], [BANG, 0.4]],
};

export const nightSfx = {
  /** Every frame: works the sounds of this game out while the briefing is open, a piece at a time. */
  ready(game: keyof typeof READY) {
    ahead(READY[game]);
  },
  /** One oar, left (-1) or right (1); `loud` (0..1) is how far it carries over the water. */
  oar(side: number, loud: number) {
    play(OAR, 1.1, { gain: 0.14 + 0.34 * loud, pan: side * 0.4, dull: 700 * 14 ** loud });
  },
  /** A lock gate opens on a crack: old wood groans, then water runs through. */
  gate() {
    for (const [i, at] of [0, 0.5, 1.05, 1.6].entries()) strain(78 + i * 7, 0.5, 0.075, at);
    noise({ dur: 3.6, freq: 700, q: 0.4, gain: 0.2, sweepTo: 1300, attack: 1 }, 0.5);
  },
  /** A footstep on the tiles: `loud` is 1 for somebody who walks on. */
  step(loud = 1) {
    play(TILE, 0.2, { gain: 0.15 * Math.min(1.5, loud) * between(0.75, 1.1), rate: between(0.92, 1.1), dull: loud < 0.7 ? 2800 : undefined });
  },
  /** Both feet down after a jump. */
  land(loud = 1) {
    play(CLATTER, 0.6, { gain: 0.26 * Math.min(1.5, loud), dull: 2600 });
  },
  /** Hands on the far edge, tiles clattering. */
  scramble(loud = 1) {
    play(CLATTER, 0.6, { gain: 0.4 * loud });
    noise({ dur: 0.45, freq: 900, q: 0.6, gain: 0.12 * loud, sweepTo: 500, attack: 0.03 }, 0.12);
  },
  /** The end on the roofs: at the skylight, through it, or at the back door. */
  tap: () => play(TAP, 0.2, { gain: 0.34 }),
  /** The press under the roof; it stops when somebody taps. */
  press: () => play(PRESS, 0.9, { gain: 0.2, dull: 2600 }),
  curtain: () => play(CURTAIN, 0.8, { gain: 0.2 }),
  casement: () => play(CASEMENT, 0.5, { gain: 0.42 }),
  bang: () => play(BANG, 0.4, { gain: 0.6 }),
  /** The switch of a lamp, or a bolt drawn behind a door. */
  click: () => play(TAP, 0.2, { gain: 0.16, rate: 0.62, dull: 3200 }),
};
