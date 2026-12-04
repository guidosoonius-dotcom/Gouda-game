/**
 * Recovery code ("herstelcode"): the whole progress in a short code a player can write down.
 * iOS Safari may evict localStorage after ~7 days, so progress must be restorable.
 * Layout (LSB first): version(3) | completed chapters 1..6 (6) | choices (2 each) | outcomes (2 each)
 *   | version >= 2: side stories 11..14 (4) | version >= 3: outcomes added later (2 each)
 *   | version >= 4: the outcomes added after those (2 each)
 *   | version >= 5: side story 15 (1) and the outcome of its card (2)
 *   | version >= 6: the outcomes after that (2 each), boy or girl (2), and the best stars per game (2 each)
 *   | version >= 7: side stories 16..17 (2) and their best stars (2 each)
 * The version field is 3 bits wide: version 7 is the last that fits. A later layout needs an
 * escape (for example version 0 followed by a wider version number).
 * Codes of older versions (written before the side stories, or before their outcomes) still decode.
 */
import { CHOICES, OUTCOMES, type Flags } from "./choices";
import { HERO_FLAG } from "./hero";

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // Crockford base32, no I L O U
const VERSION = 7;
const ALL_OUTCOMES = Object.keys(OUTCOMES) as (keyof typeof OUTCOMES)[];
/** The outcomes version 1 knew; the next two are stored after the side stories (version 3). */
const OUTCOME_IDS = ALL_OUTCOMES.slice(0, 4);
const LATER_OUTCOMES = ALL_OUTCOMES.slice(4, 6);
/** Version 4 only changed the number; it added no outcome of its own. */
const V4_OUTCOMES: typeof ALL_OUTCOMES = [];
/** Version 5: the outcome of the card at the Kindervoeding. Append only: later outcomes get their own version. */
const V5_OUTCOMES = ALL_OUTCOMES.slice(6, 7);
/** Version 6: the choice about Bert at home. Append only: later outcomes get their own version. */
const V6_OUTCOMES = ALL_OUTCOMES.slice(7, 8);
/** Games with stars, in bit order (version 6). Frozen: games added later get their own version. */
const STAR_IDS = [1, 2, 4, 5, 11, 12, 14];
/** Version 7: Zondag op het veld and Zeilweek 1942, done or not, and their stars. Append only. */
const V7_SIDE_IDS = [16, 17];
const V7_STAR_IDS = [16, 17];
const HEROES = ["jongen", "meisje"];
/** Side stories, in bit order. Append only. */
const SIDE_IDS = [11, 12, 13, 14];
/** Side stories added in version 5 (the Kindervoeding at Bonera). Append only. */
const V5_SIDE_IDS = [15];
const BITS_V1 = 3 + 6 + CHOICES.length * 2 + OUTCOME_IDS.length * 2;
const BITS_V2 = BITS_V1 + SIDE_IDS.length;
const BITS_V3 = BITS_V2 + LATER_OUTCOMES.length * 2;
const BITS_V4 = BITS_V3 + V4_OUTCOMES.length * 2;
const BITS_V5 = BITS_V4 + V5_SIDE_IDS.length + V5_OUTCOMES.length * 2;
const BITS_V6 = BITS_V5 + V6_OUTCOMES.length * 2 + 2 + STAR_IDS.length * 2;
const BITS_V7 = BITS_V6 + V7_SIDE_IDS.length + V7_STAR_IDS.length * 2;
const BITS = [BITS_V1, BITS_V2, BITS_V3, BITS_V4, BITS_V5, BITS_V6, BITS_V7];
const CHARS_BY_VERSION: Record<number, number> = Object.fromEntries(BITS.map((b, i) => [i + 1, Math.ceil(b / 5)]));
const CHARS = CHARS_BY_VERSION[VERSION];

export interface Progress {
  completed: number[];
  flags: Flags;
  /** Best stars per game; codes from before version 6 bring none back. */
  stars?: Record<number, number>;
}

function checksum(digits: number[]): number {
  return digits.reduce((acc, d, i) => (acc + d * (i + 3)) % 32, 7);
}

export function encodeSave({ completed, flags, stars = {} }: Progress): string {
  let bits = 0n;
  let shift = 0n;
  const push = (value: number, width: number) => {
    bits |= BigInt(value) << shift;
    shift += BigInt(width);
  };
  push(VERSION, 3);
  let mask = 0;
  for (const ch of completed) if (ch >= 1 && ch <= 6) mask |= 1 << (ch - 1);
  push(mask, 6);
  for (const c of CHOICES) {
    const v = flags[c.id];
    push(v === c.A.value ? 1 : v === c.B.value ? 2 : 0, 2);
  }
  const outcome = (id: keyof typeof OUTCOMES) => push((OUTCOMES[id] as readonly string[]).indexOf(flags[id] ?? "") + 1, 2);
  OUTCOME_IDS.forEach(outcome);
  push(SIDE_IDS.reduce((m, id, i) => (completed.includes(id) ? m | (1 << i) : m), 0), SIDE_IDS.length);
  LATER_OUTCOMES.forEach(outcome);
  V4_OUTCOMES.forEach(outcome);
  push(V5_SIDE_IDS.reduce((m, id, i) => (completed.includes(id) ? m | (1 << i) : m), 0), V5_SIDE_IDS.length);
  V5_OUTCOMES.forEach(outcome);
  V6_OUTCOMES.forEach(outcome);
  push(HEROES.indexOf(flags[HERO_FLAG] ?? "") + 1, 2);
  const star = (id: number) => push(Math.max(0, Math.min(3, stars[id] ?? 0)), 2);
  STAR_IDS.forEach(star);
  push(V7_SIDE_IDS.reduce((m, id, i) => (completed.includes(id) ? m | (1 << i) : m), 0), V7_SIDE_IDS.length);
  V7_STAR_IDS.forEach(star);
  const digits: number[] = [];
  for (let i = 0; i < CHARS; i++) digits.push(Number((bits >> BigInt(i * 5)) & 31n));
  const body = digits.map((d) => ALPHABET[d]).join("");
  return `KG-${body}-${ALPHABET[checksum(digits)]}`;
}

export function decodeSave(code: string): Progress | null {
  const clean = code
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  const raw = clean.startsWith("KG") ? clean.slice(2) : clean;
  const length = raw.length - 1;
  if (!Object.values(CHARS_BY_VERSION).includes(length)) return null;
  const digits = [...raw].map((ch) => ALPHABET.indexOf(ch));
  if (digits.some((d) => d < 0)) return null;
  const check = digits.pop()!;
  if (check !== checksum(digits)) return null;

  let bits = 0n;
  digits.forEach((d, i) => (bits |= BigInt(d) << BigInt(i * 5)));
  let shift = 0n;
  const pull = (width: number) => {
    const v = Number((bits >> shift) & ((1n << BigInt(width)) - 1n));
    shift += BigInt(width);
    return v;
  };
  const version = pull(3);
  if (CHARS_BY_VERSION[version] !== length) return null;
  const mask = pull(6);
  const completed = [1, 2, 3, 4, 5, 6].filter((ch) => mask & (1 << (ch - 1)));
  const flags: Flags = {};
  for (const c of CHOICES) {
    const v = pull(2);
    if (v === 3) return null;
    if (v === 1) flags[c.id] = c.A.value;
    if (v === 2) flags[c.id] = c.B.value;
  }
  const outcome = (id: keyof typeof OUTCOMES) => {
    const v = pull(2);
    const values = OUTCOMES[id] as readonly string[];
    if (v > values.length) return false;
    if (v > 0) flags[id] = values[v - 1];
    return true;
  };
  if (!OUTCOME_IDS.every(outcome)) return null;
  if (version >= 2) {
    const sides = pull(SIDE_IDS.length);
    SIDE_IDS.forEach((id, i) => sides & (1 << i) && completed.push(id));
  }
  if (version >= 3 && !LATER_OUTCOMES.every(outcome)) return null;
  if (version >= 4 && !V4_OUTCOMES.every(outcome)) return null;
  if (version >= 5) {
    const sides = pull(V5_SIDE_IDS.length);
    V5_SIDE_IDS.forEach((id, i) => sides & (1 << i) && completed.push(id));
    if (!V5_OUTCOMES.every(outcome)) return null;
  }
  const stars: Record<number, number> = {};
  if (version >= 6) {
    if (!V6_OUTCOMES.every(outcome)) return null;
    const hero = pull(2);
    if (hero > HEROES.length) return null;
    if (hero > 0) flags[HERO_FLAG] = HEROES[hero - 1];
    for (const id of STAR_IDS) {
      const n = pull(2);
      if (n > 0) stars[id] = n;
    }
  }
  if (version >= 7) {
    const sides = pull(V7_SIDE_IDS.length);
    V7_SIDE_IDS.forEach((id, i) => sides & (1 << i) && completed.push(id));
    for (const id of V7_STAR_IDS) {
      const n = pull(2);
      if (n > 0) stars[id] = n;
    }
  }
  return Object.keys(stars).length ? { completed, flags, stars } : { completed, flags };
}
