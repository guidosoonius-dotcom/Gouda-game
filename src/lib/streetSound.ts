/**
 * The street of Vluchtspoor: burning houses that roar and crackle, louder the nearer you are and from the
 * side where they burn, and the bicycle rattling over the setts. On screen: the flames, and the pace.
 */
import { between, level, patter, roar, type Strike } from "./knocks";
import { bedOut } from "./sound";
import { hush, play, turn, voice, type Voice } from "./voices";

/** Burning wood: mostly small dry ticks, now and then a beam that bursts. */
export const CRACKLE = (): Strike =>
  Math.random() < 0.8
    ? { f: between(1800, 4200), body: 0.12, ring: 0.002, hiss: 1, bright: between(3500, 9000), snap: between(0.0008, 0.003) }
    : { f: between(260, 720), body: 0.55, ring: between(0.006, 0.014), hiss: 1.1, bright: between(1800, 4200), snap: between(0.004, 0.012) };
/** A bicycle on setts: the mudguard and the chain guard that shiver, the tyres that thud. */
export const RATTLE = (): Strike =>
  Math.random() < 0.6
    ? { f: between(1500, 3900), body: 0.3, ring: between(0.008, 0.022), hiss: 0.25, bright: 5000, snap: 0.002 }
    : { f: between(95, 170), body: 0.8, ring: between(0.014, 0.026), hiss: 0.3, bright: 900, snap: 0.008 };

/** A brick pulled loose and thrown aside, and the grit that runs after it. */
export const BRICK = (): Strike[] => {
  const f = between(900, 1500);
  return [
    { f, body: 0.5, ring: 0.01, hiss: 0.6, bright: 4200, snap: 0.005 },
    { f: f * 1.7, body: 0.2, ring: 0.007, hiss: 0, bright: 1, snap: 0.001 },
    { f: between(600, 900), body: 0.35, ring: 0.012, hiss: 0.4, bright: 3000, snap: 0.007, after: between(0.16, 0.26) },
    ...Array.from({ length: 9 }, () => ({ f: between(1600, 3800), body: 0.09, ring: 0.004, hiss: 0.16, bright: 5000, snap: 0.004, after: 0.05 + 0.4 * Math.random() })),
  ];
};
/** Two heavy leaves falling shut, one after the other, and the bar behind them. */
export const DOORS = (): Strike[] => [
  ...[0, 0.13].flatMap((after) => [
    { f: between(120, 150), body: 0.8, ring: 0.05, hiss: 0.8, bright: 1800, snap: 0.02, after },
    { f: between(520, 680), body: 0.4, ring: 0.022, hiss: 0, bright: 1, snap: 0.001, after },
  ]),
  { f: 900, body: 0.35, ring: 0.03, hiss: 0.3, bright: 4000, snap: 0.006, after: 0.52 },
  { f: 1430, body: 0.2, ring: 0.045, hiss: 0, bright: 1, snap: 0.001, after: 0.52 },
];

/** How loud each is at its loudest. */
const LEVEL = { roar: 0.6, crackle: 0.8, rattle: 0.18 };
type Part = keyof typeof LEVEL;

interface Rig {
  c: AudioContext;
  side: StereoPannerNode | null;
  from: number;
  parts: Partial<Record<Part, Voice>>;
  /** What still has to be worked out: a piece per picture, so none of them waits for the sound. */
  todo: (() => void)[];
}
let rig: Rig | null = null;

function open(): Rig | null {
  const bed = bedOut();
  if (!bed) return null;
  const { c, out } = bed;
  const side = c.createStereoPanner ? c.createStereoPanner() : null;
  side?.connect(out);
  const rate = c.sampleRate;
  const parts: Rig["parts"] = {};
  const todo = [
    () => void (parts.roar = voice(c, side ?? out, level(roar(rate, 3.7, 240, 5), 1.5))),
    () => void (parts.crackle = voice(c, side ?? out, level(patter(rate, 5.3, 26, CRACKLE), 3))),
    () => void (parts.rattle = voice(c, out, level(patter(rate, 2.3, 22, RATTLE), 1.5))),
  ];
  return { c, side, from: 0, parts, todo };
}

export const streetSound = {
  /** Every frame: how near the fire is (0..1), from which side (-1 left .. 1 right), and how fast you ride (0..1). */
  hear(near: number, from: number, pace: number) {
    rig ??= open();
    if (!rig) return;
    rig.todo.shift()?.();
    const { c, parts, side } = rig;
    if (parts.roar) turn(c, parts.roar, LEVEL.roar * near, 1, 0.25);
    // the crackle carries further than the roar
    if (parts.crackle) turn(c, parts.crackle, LEVEL.crackle * Math.sqrt(near), 1, 0.25);
    if (parts.rattle) turn(c, parts.rattle, LEVEL.rattle * pace, 0.5 + 0.6 * pace);
    const pan = Math.max(-0.7, Math.min(0.7, from));
    if (side && Math.abs(pan - rig.from) > 0.02) side.pan.setTargetAtTime((rig.from = pan), c.currentTime, 0.25);
  },
  stop() {
    if (!rig) return;
    for (const v of Object.values(rig.parts)) hush(rig.c, v);
    rig = null;
  },
};

/** The last pictures of the evening. */
export const streetSfx = {
  /** Digging by hand; softer from further off. */
  brick(near = 1) {
    play(BRICK, 0.6, { gain: 0.2 * near * between(0.7, 1.1), rate: between(0.9, 1.12), pan: -0.15 });
  },
  doors() {
    play(DOORS, 0.9, { gain: 0.5 });
  },
};
