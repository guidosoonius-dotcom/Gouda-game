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

/** What each game needs, and how long it lasts at most (s). */
const READY: Record<"water" | "roof", [() => Strike[], number][]> = { water: [[OAR, 1.1]], roof: [[TILE, 0.2], [CLATTER, 0.6]] };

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
  /** A footstep on the ridge. */
  step() {
    play(TILE, 0.2, { gain: 0.15 * between(0.75, 1.1), rate: between(0.92, 1.1) });
  },
  /** Both feet down after a jump. */
  land() {
    play(CLATTER, 0.6, { gain: 0.26, dull: 2600 });
  },
  /** Too early: hands on the far edge, tiles clattering. */
  scramble() {
    play(CLATTER, 0.6, { gain: 0.4 });
    noise({ dur: 0.45, freq: 900, q: 0.6, gain: 0.12, sweepTo: 500, attack: 0.03 }, 0.12);
  },
};
