import { TUNING } from "@/game/tuning";

const G = TUNING.gfx;
const X = G.extra;

/** What a scene shows on top of the ordinary picture: 0 nothing, 1 a glow around what shines, 2 also a real mirror. */
export type Extra = 0 | 1 | 2;
export type SceneId = keyof typeof X.scenes;
const less = (e: Extra) => Math.max(0, e - 1) as Extra;

/**
 * "Automatisch": which extras this phone can take. Behind the curtain a few whole pictures are drawn and timed
 * until the graphics chip has really finished them. First without the extras: a phone that needs its time for that
 * is not asked for more, so slow phones pay nothing for the question. One picture in time is enough; the first
 * ones are often slow, because the chip still has to wake up.
 */
export class Probe {
  /** The answer, once there is one. */
  level: Extra | null = null;
  private trying: Extra = 0;
  private n = 0;

  constructor(private readonly most: Extra) {
    if (!most) this.level = 0;
  }

  /** Which level to draw and time next. */
  get next() {
    return this.level === null ? this.trying : null;
  }

  took(ms: number) {
    if (this.level !== null) return;
    this.n++;
    const limit = this.trying ? X.budget : X.plain;
    if (ms <= limit) {
      if (this.trying) this.level = this.trying;
      else this.turn(this.most);
      // far too slow twice: more tries will not change that
    } else if (this.n >= X.tries || (this.n >= 2 && ms > limit * 3)) this.turn(less(this.trying));
  }

  private turn(to: Extra) {
    this.trying = to;
    this.n = 0;
    if (!to) this.level = 0;
  }
}

/**
 * Keeps the frame rate up. The picture starts at a modest resolution, which climbs while pictures keep coming fast
 * and drops when they come too slowly. When even the resolution it started with is too much, first the extras go,
 * one by one, and then the resolution goes on down. A resolution that proved too heavy twice is not tried again, so
 * the picture does not keep jumping between two sizes; extras that went stay away until the scene is opened again.
 */
export class Quality {
  dpr: number;
  fps = 0;
  /** The level that turned out too much, for whoever asks (and then clears it). `lasting`: from the first seconds on,
   *  so it is the phone itself; otherwise it has grown warm. */
  failed: { level: Extra; lasting: boolean } | null = null;
  private readonly start: number;
  private readonly max: number;
  private sum = 0;
  private n = 0;
  private wait: number;
  private good = 0;
  private age = 0;
  private readonly fails = new Map<string, number>();
  /** The level that was just taken away, and how many pictures a second there were with it. */
  private gone: { level: Extra; fps: number; early: boolean } | null = null;
  /** Always 30 a second whatever is drawn: the phone is saving its battery, and a poorer picture gains nothing. */
  private saver = false;
  private thirty = true;

  /** `keep`: the player chose the extras ("aan"); only the resolution gives way. */
  constructor(device: number, public extra: Extra = 0, private keep = false) {
    this.max = Math.min(G.dprMax, device);
    this.dpr = this.start = Math.min(G.dprStart, device);
    this.wait = extra ? X.warmup : G.adaptWarmup;
  }

  /** Another choice in the settings, or the answer of the probe. */
  set(extra: Extra, keep: boolean) {
    this.keep = keep;
    if (extra === this.extra) return;
    this.extra = extra;
    this.age = 0;
    this.gone = null;
    this.rest(X.warmup);
  }

  /** One picture took `dt` seconds. True when the resolution or the extras have changed. */
  tick(dt: number) {
    if (dt > 0.25) return false; // a background tab or a one-off stall says nothing
    this.age += dt;
    if (this.wait > 0) return (this.wait -= dt), false;
    this.sum += dt;
    this.n++;
    const fresh = this.extra > 0 && this.age < X.proven;
    if (this.sum < (fresh ? X.window : G.adaptWindow)) return false;
    const fps = (this.fps = this.n / this.sum);
    this.sum = this.n = 0;
    // only when it helped that the level went, was the level to blame
    if (this.gone && fps > this.gone.fps * 1.1) this.failed = { level: this.gone.level, lasting: this.gone.early };
    this.gone = null;
    if (fps < 28.5 || fps > 31.5) this.thirty = false;
    if (this.saver) {
      if (fps > 35) this.saver = false;
      return false;
    }
    if (fps < (fresh ? X.hold : G.fpsLow)) return this.ease(fps);
    if (fps <= G.fpsHigh || this.dpr >= this.max) return (this.good = 0), false;
    const up = Math.min(this.max, this.dpr + G.dprStep);
    if (++this.good < G.adaptRise || (this.fails.get(this.key(up)) ?? 0) >= 2) return false;
    this.dpr = up;
    this.rest(G.adaptCooldown);
    return true;
  }

  /** Too slow: something has to go. */
  private ease(fps: number) {
    this.fails.set(this.key(this.dpr), (this.fails.get(this.key(this.dpr)) ?? 0) + 1);
    this.good = 0;
    if (this.dpr <= this.start && this.extra && !this.keep) {
      this.gone = { level: this.extra, fps, early: this.age < X.proven };
      this.extra = less(this.extra);
      this.rest(X.cooldown);
      return true;
    }
    if (this.dpr > G.dprMin) {
      this.dpr = Math.max(G.dprMin, this.dpr - G.dprStep);
      this.rest(G.adaptCooldown);
      return true;
    }
    if (!this.thirty || this.dpr === this.start) return false;
    this.saver = true;
    this.dpr = this.start;
    return true;
  }

  private key(dpr: number) {
    return `${dpr}/${this.extra}`;
  }
  private rest(seconds: number) {
    this.wait = seconds;
    this.sum = this.n = this.good = 0;
  }
}

/**
 * What the probe and the play itself said about this phone, per game. Kept on the phone, apart from the player's
 * progress: it says something about the phone, not about the story.
 */
const KEY = "koerier-beeld";
interface Notes {
  /** The most a game may try, and since which day. */
  most: Partial<Record<SceneId, { level: Extra; day: number }>>;
  /** What each game came to show last, for the note in the settings. */
  got?: Partial<Record<SceneId, Extra>>;
}
const today = () => Math.floor(Date.now() / 86_400_000);
/** Too warm to keep it up, and the canvas taken away: both hold until the page is opened again. */
const warm: Partial<Record<SceneId, Extra>> = {};
const lost: Partial<Record<SceneId, Extra>> = {};

export function notes(): Notes {
  try {
    const n = JSON.parse(localStorage.getItem(KEY) ?? "null") as Notes | null;
    if (n && typeof n.most === "object" && n.most) return n;
  } catch {}
  return { most: {} };
}
function write(change: (n: Notes) => void) {
  const n = notes();
  change(n);
  try {
    localStorage.setItem(KEY, JSON.stringify(n));
  } catch {} // a private window: ask again next time
}

/**
 * The most a scene has to show, less what this phone could not take before. `chosen`: the player wants it whatever
 * it costs, so only what took the canvas away is out.
 */
export function allowed(scene: SceneId, chosen = false): Extra {
  const has = Math.min(X.scenes[scene].mirror === null ? 1 : 2, lost[scene] ?? 2) as Extra;
  if (chosen) return has;
  const note = notes().most[scene];
  const kept = note && today() - note.day < X.again ? note.level : 2;
  return Math.min(has, kept, warm[scene] ?? 2) as Extra;
}
/** This level was too much: remembered for a week, or (`lasting` false) as long as the page stays open. */
export function tooMuch(scene: SceneId, level: Extra, lasting = true) {
  if (lasting) write((n) => void (n.most[scene] = { level: less(level), day: today() }));
  else warm[scene] = less(level);
}
/** The phone took the canvas away: that much memory it does not have, whatever the player chose. */
export function took(scene: SceneId, level: Extra) {
  lost[scene] = less(level);
  tooMuch(scene, level);
}
export const answer = (scene: SceneId, level: Extra) => write((n) => void ((n.got ??= {})[scene] = level));

/** What "automatisch" came to on this phone; "glow" when only a game without a mirror was played, null when none was. */
export function verdict(): Extra | "glow" | null {
  const got = Object.entries(notes().got ?? {}) as [SceneId, Extra][];
  const wet = got.filter(([id]) => typeof X.scenes[id]?.mirror === "number").map(([, level]) => level);
  if (wet.length) return Math.max(...wet) as Extra;
  return got.length ? (got[0][1] ? "glow" : 0) : null;
}
