import type { AnyoneName } from "@/components/canal/Figure";
import { around, KERB, stepAside, waitsAt } from "./course";
import { DOOR, goIn, type Body } from "./door";
import type { BikeSim } from "./sim";
import { groundAt } from "./street";

/**
 * The people you ride for, one by one: they wait at the kerb, walk behind the bell, throw themselves down after a
 * blast, and go down into the shelter. What counts is in `sim.ts`, per group; this is where everybody walks.
 */
export const PEOPLE: AnyoneName[][] = [["vrouw", "man", "meisje"], ["oma", "heer"], ["hoofddoek", "winterjas", "jongen"], ["ambtenaar", "baret"]];

export interface Folk extends Body {
  who: AnyoneName;
  group: number;
  index: number;
  /** Metres a second, smoothed. */
  pace: number;
  /** On their way somewhere. */
  walking: boolean;
  scared: boolean;
}

/** Nobody runs faster than this, how quickly they step aside, and how they walk on to the shelter without you (m/s). */
const SPRINT = 7;
const ASIDE = 5;
const ONWARD = 2.5;
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
const smooth = (v: number, lo: number, hi: number) => {
  const t = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};

export function createFolk(): Folk[] {
  return PEOPLE.flatMap((names, group) =>
    names.map((who, index) => {
      const at = waitsAt(group, index);
      return { who, group, index, ...at, y: groundAt(at.x), yaw: at.x < 0 ? 0.9 : -0.9, gone: index * 0.9, on: true, inside: false, pace: 0, walking: false, scared: false };
    }),
  );
}

/** With Gerrit, or by themselves once the raid is over: on along the right side of the street to the shelter. */
function walkOn(p: Folk, all: Folk[], others: readonly Body[], dt: number) {
  if (p.inside || p.z < DOOR.z + 6.5) {
    p.inside = true;
    return goIn(p, others, ONWARD, dt);
  }
  const front = all.some((o) => o !== p && o.on && !o.inside && Math.abs(o.x - p.x) < 0.55 && o.z < p.z && p.z - o.z < 0.95);
  const { x, z } = p;
  if (!front) p.z -= ONWARD * dt;
  const lane = around(2.3 + (p.index % 2) * 0.85, p.z - 0.6, p.x);
  p.x += Math.max(-1.5 * dt, Math.min(1.5 * dt, (lane - p.x) * ease(3, dt)));
  p.x = stepAside(p.x, p.z, x, ASIDE * dt);
  if (Math.hypot(p.x - x, p.z - z) > 1e-4) p.yaw = Math.atan2(p.x - x, p.z - z);
  p.gone += Math.hypot(p.x - x, p.z - z);
}

/** One step for everybody. `others`: whoever else is making for the same door. */
export function stepFolk(all: Folk[], others: readonly Body[], s: BikeSim, dt: number) {
  if (dt <= 0) return;
  for (const p of all) {
    if (!p.on) continue;
    const g = s.groups[p.group];
    const { x, z } = p;
    if (g.state === "gerrit" || g.state === "safe") {
      p.scared = false;
      walkOn(p, all, others, dt);
    } else {
      const place = waitsAt(p.group, p.index);
      const following = g.state === "following";
      let tx = g.state === "waiting" ? place.x : g.x + (p.index - 1) * 0.75;
      const tz = g.z + p.index * 0.7;
      // around the rubble, not through it
      if (following) tx = around(tx, tz, p.x);
      // whoever stands waiting steps aside for a bicycle that comes too close
      if (g.state === "waiting") tx += (tx < s.x ? -1 : 1) * 1.1 * (1 - smooth(Math.abs(tx - s.x), 0.6, 1.2)) * (1 - smooth(Math.abs(s.z - 2.5 - tz), 4, 6));
      const dist = Math.hypot(tx - x, tz - z);
      p.scared = g.state === "scared";
      p.walking = dist > 0.15;
      // (a dev start further along the street: be there at once)
      const moved = dist > 35 ? dist : Math.min(dist * ease(p.scared ? 5 : 2.2, dt), SPRINT * dt);
      if (dist > 1e-4) {
        p.x += ((tx - x) / dist) * moved;
        p.z += ((tz - z) / dist) * moved;
      }
      if (following) p.x = stepAside(p.x, p.z, x, ASIDE * dt);
      const went = Math.hypot(p.x - x, p.z - z);
      if (p.walking && went > 1e-3) p.yaw = Math.atan2(p.x - x, p.z - z);
      if (dist < 35) p.gone += went;
    }
    p.pace += (Math.hypot(p.x - x, p.z - z) / dt - p.pace) * ease(8, dt);
    if (g.state === "gerrit" || g.state === "safe") p.walking = p.pace > 0.3;
    if (!p.inside || p.x < DOOR.x - 0.4) p.y = p.x > DOOR.x - 1.7 ? KERB : groundAt(p.x);
  }
}
