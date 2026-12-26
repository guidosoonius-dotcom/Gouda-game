import type { AnyoneName } from "@/components/canal/Figure";
import { TUNING } from "@/game/tuning";
import { STREET, stepAside } from "./course";
import type { Body } from "./door";
import type { BikeSim } from "./sim";
import { groundAt } from "./street";

/**
 * The two people of the question in the middle of the street: the man whose house has come down, and Gerrit of the
 * air raid wardens. Both are made up. Where they are and what they are doing; nothing here counts.
 */
export type Doing = "stand" | "crouch" | "stop" | "hold" | "dig" | "wave" | "look";
export interface Actor extends Body {
  who: AnyoneName;
  doing: Doing;
  /** Metres a second, smoothed. */
  pace: number;
}

const T = TUNING.bike.cast;
/** Where the man sits, and where he digs: at the edge of what is left of his house. */
const HOME = { x: -4.72, z: -81.5 };
export const DIG = { x: -3.72, z: STREET.ruin.z + 0.6 };
/** Where Gerrit waits, where he meets you, and his place beside the shelter door. */
const POST = { x: 3.2, z: -91.5 };
const MEET = { beside: -1.5, z: STREET.dilemmaZ - 6.4 };
export const GATE = { x: 4.35, z: STREET.shelterZ - 2.05 };

const actor = (who: AnyoneName, at: { x: number; z: number }, doing: Doing, yaw: number): Actor => ({ who, ...at, y: groundAt(at.x), yaw, gone: 0, on: true, inside: false, doing, pace: 0 });
export const createMan = () => actor("schipper", HOME, "crouch", 0.7);
export const createGerrit = () => actor("winterjas", POST, "stand", 0);

const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
const turn = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** Toward a place, round the rubble on the way; there, somebody turns to `yaw`. Gives back whether they have arrived. */
export function goTo(a: Actor, x: number, z: number, yaw: number, speed: number, dt: number, doing: Doing): boolean {
  const from = { x: a.x, z: a.z };
  const dist = Math.hypot(x - a.x, z - a.z);
  const step = Math.min(dist, speed * dt);
  if (dist > 0.03) {
    a.x += ((x - a.x) / dist) * step;
    a.z += ((z - a.z) / dist) * step;
    // (the last metres lead right up to the house, a door or a wheel)
    if (dist > 3.5) a.x = stepAside(a.x, a.z, from.x, 4 * dt);
  }
  const went = Math.hypot(a.x - from.x, a.z - from.z);
  const there = dist < 0.12;
  a.yaw += turn(a.yaw, there ? yaw : Math.atan2(a.x - from.x, a.z - from.z)) * ease(there ? 6 : 9, dt);
  a.gone += went;
  a.pace += (went / dt - a.pace) * ease(10, dt);
  a.y = groundAt(a.x);
  a.doing = there ? doing : "stand";
  return there;
}

/** Where he stands to hold your handlebars: beside the front wheel, on your left. */
const WHEEL = { x: -0.62, z: -0.6, yaw: 0.72 };

/** The man: he sees you coming, stops you, and digs, alone or with you behind him. */
export function stepMan(m: Actor, s: BikeSim, you: { x: number; z: number }, dt: number) {
  if (dt <= 0) return;
  if (s.choice) {
    // back to the house as fast as he can, and never slower than you
    const near = s.choice === "zoeken" ? Math.max(0, 7 - (you.z - m.z)) : 0;
    goTo(m, DIG.x, DIG.z, -Math.PI / 2 + 0.2, T.run + Math.min(2.2, near * 0.5), dt, "dig");
  } else if (s.status === "dilemma") goTo(m, you.x + WHEEL.x, you.z + WHEEL.z, WHEEL.yaw, T.run, dt, "hold");
  else if (you.z < STREET.dilemmaZ + T.from) goTo(m, you.x + WHEEL.x, Math.min(STREET.dilemmaZ - 1.5, you.z + WHEEL.z), 0.2, T.run, dt, "stop");
}

/** Gerrit: he runs up to fetch the group, and brings it in (or runs ahead of you) to the shelter. */
export function stepGerrit(g: Actor, s: BikeSim, you: { x: number; z: number }, dt: number) {
  if (dt <= 0) return;
  if (s.choice) {
    const leads = s.choice === "zoeken" && s.groups.some((q) => q.state === "gerrit");
    const near = s.choice === "groep" ? Math.max(0, 6 - (you.z - g.z)) : 0;
    goTo(g, GATE.x, GATE.z, -0.35, leads ? 2.7 : T.run + near * 0.4, dt, you.z < GATE.z + 48 ? "wave" : "stand");
  } else if (s.status === "dilemma" || you.z < STREET.dilemmaZ + T.from) goTo(g, Math.max(-4.6, you.x + MEET.beside), MEET.z, 0.25, T.run, dt, "wave");
  else goTo(g, POST.x, POST.z, 0, 1.2, dt, you.z < POST.z + 45 ? "wave" : "stand");
}
