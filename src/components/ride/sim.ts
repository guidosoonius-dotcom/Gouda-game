/**
 * De rit: pure simulation, no rendering, frame-rate independent.
 * February 1945, by day. A horse and cart brings sacks of grain from Boskoop along the Gouwe into
 * Gouda, with a stamped waybill that says how many. The horse is heavy and slow to stop. Too fast
 * over cobbles, potholes or the bridge ramps and the load starts to lean; lean too far and a sack
 * falls off. Hungry people along the road ask for a sack. At the bridge a soldier counts the load
 * against the waybill. There is no game over: whatever the count, the cart rides on to the mill.
 */
import { TUNING } from "@/game/tuning";

const T = TUNING.ride;

export type Surface = "zand" | "keien" | "brug";

export const ROAD = {
  halfWidth: 3.1,
  /** Stretches of road by z (from > z >= to). Everything else is packed sand. */
  stretches: [
    { from: -34, to: -58, kind: "keien" },
    { from: -118, to: -146, kind: "keien" },
    { from: -186, to: -204, kind: "brug" },
    { from: -214, to: -400, kind: "keien" },
  ] as { from: number; to: number; kind: Surface }[],
  /** Potholes and frozen ruts: steer round them. */
  holes: [
    { x: 1.1, z: -22, r: 0.75 },
    { x: -1.3, z: -47, r: 0.8 },
    { x: 1.4, z: -88, r: 0.8 },
    { x: -0.4, z: -101, r: 0.7 },
    { x: -1.5, z: -131, r: 0.75 },
    { x: 0.9, z: -160, r: 0.8 },
    { x: -1.2, z: -232, r: 0.75 },
    { x: 1.3, z: -252, r: 0.7 },
  ],
  /** The ramps at both ends of the bridge: a hard knock above walking pace. */
  ramps: [-186, -204],
  /** People along the road who ask for a sack. */
  askers: [
    { id: "gezin", x: -4.1, z: -76 },
    { id: "vrouw", x: 4.1, z: -172 },
  ],
  /** The barrier at the guard post: the wagon has to stand still before it. */
  barrierZ: -212,
  /** Stop between here and the barrier and the soldier comes to count. */
  stopFrom: -204,
  /** The mill, where the ride ends. */
  millZ: -268,
} as const;

export type RideOutcome = "klopt" | "opgeschreven" | "ingehouden";
export type AskerId = (typeof ROAD.askers)[number]["id"];

export type RideEvent =
  | { type: "fall" | "barrier" | "control" | "open" | "gift" }
  /** A jolt: what the wagon hit, and how hard (the added lean, about 0..0.8). */
  | { type: "knock"; what: "kuil" | "helling" | "boom"; strength: number }
  /** The ropes creak; `lean` is how far the load leans (creakAt..1). */
  | { type: "creak"; lean: number }
  | { type: "ask"; who: AskerId }
  | { type: "done"; outcome: RideOutcome };

/** A sack given to whoever asked (`who`): seconds since it went over the side (below 0: the wagon still rolls), where it lay on the load and where it comes down. */
export interface Gift {
  who: number;
  t: number;
  from: { x: number; y: number; z: number };
  x: number;
  z: number;
}

export interface RideSim {
  status: "ready" | "play" | "ask" | "control" | "done";
  t: number;
  x: number;
  z: number;
  /** Forward speed (m/s) and heading offset (radians, for the picture). */
  v: number;
  yaw: number;
  /** How far the load leans, -1 (left) .. 1 (right); at ±1 a sack falls. */
  tilt: number;
  /** Sacks on the cart, and on the waybill. */
  onCart: number;
  paper: number;
  fallen: { x: number; z: number }[];
  given: number;
  gifts: Gift[];
  asked: boolean[];
  asking: number;
  /** The last answer, and when it was given; how long the horse still stands while a sack goes over the side. */
  answer: { who: number; gave: boolean; t: number } | null;
  wait: number;
  /** After the count: what the soldier kept, how many of those are off the wagon by now, and the verdict. */
  checked: boolean;
  kept: number;
  taken: number;
  outcome: RideOutcome | null;
  /** Holes already hit (each knocks once). */
  hit: boolean[];
  rampHit: boolean[];
  nextCreak: number;
  /** After the finish (`arrive.ts`): seconds, where it began, how far along the bend, where the horse points, and when the text came. */
  out: { t: number; x: number; z: number; u: number; front: number; text: number };
}

export function createRide(): RideSim {
  return {
    status: "ready", t: 0, x: 0, z: 0, v: 0, yaw: 0, tilt: 0,
    onCart: T.sacks, paper: T.sacks, fallen: [], given: 0, gifts: [],
    asked: ROAD.askers.map(() => false), asking: -1, answer: null, wait: 0,
    checked: false, kept: 0, taken: 0, outcome: null,
    hit: ROAD.holes.map(() => false), rampHit: ROAD.ramps.map(() => false), nextCreak: 0,
    out: { t: 0, x: 0, z: ROAD.millZ, u: 0, front: 0, text: 0 },
  };
}

export function surfaceAt(z: number): Surface {
  return ROAD.stretches.find((s) => z <= s.from && z > s.to)?.kind ?? "zand";
}

/** The safe speed on a surface: above it, the load starts to work loose. */
export const safeSpeed = (kind: Surface) => (kind === "keien" ? T.cobbleSafe : kind === "brug" ? T.bridgeSafe : T.sandSafe);

/** Sacks missing on the cart compared with the waybill (given away or fallen). */
export const missing = (s: RideSim) => s.paper - s.onCart;

/** What the soldier decides from the count. */
export function verdict(miss: number): { outcome: RideOutcome; keep: number } {
  if (miss <= 0) return { outcome: "klopt", keep: 0 };
  return { outcome: miss >= T.heldFrom ? "ingehouden" : "opgeschreven", keep: T.keepBase + T.keepPerMissing * miss };
}

/** How tense the ride is, 0..1, for the music: a leaning load, and the guard post ahead. */
export function rideDanger(s: RideSim): number {
  if (s.status === "control") return 0.6;
  if (s.status !== "play") return 0;
  const lean = Math.min(1, Math.abs(s.tilt));
  const post = s.checked ? 0 : Math.max(0, Math.min(1, 1 - (s.z - ROAD.barrierZ) / TUNING.music.postNear));
  return Math.min(1, Math.max(lean * lean, post * 0.55));
}

/** The sack the driver can reach behind him, on either side: the top of the front row (see `RideCart.tsx`). */
export const LOAD_TOP = { x: 0.42, y: 1.51, z: 0.2 };

/** The player's answer to someone asking for a sack. */
export function resolveAsk(s: RideSim, give: boolean) {
  if (s.status !== "ask") return;
  if (give && s.onCart > 0) {
    s.onCart -= 1;
    s.given += 1;
    const side = Math.sign(ROAD.askers[s.asking].x);
    // whoever answers at once: first the wagon has to stand
    const stop = s.v / T.halt;
    const z = s.z - (s.v * stop) / 2;
    s.gifts.push({ who: s.asking, t: -stop, from: { x: s.x + side * LOAD_TOP.x, y: LOAD_TOP.y, z: z + LOAD_TOP.z }, x: s.x + side * T.gift.beside, z: z + T.gift.behind });
    s.wait = T.gift.wait + stop;
  }
  s.answer = { who: s.asking, gave: give, t: s.t };
  s.asking = -1;
  s.status = "play";
}

/** The soldier has counted: he keeps a share if the count is off, then lifts the barrier. */
export function resolveControl(s: RideSim): RideOutcome {
  const { outcome, keep } = verdict(missing(s));
  s.kept = Math.min(s.onCart, keep);
  s.onCart -= s.kept;
  s.taken = -T.keepAfter * T.keepRate;
  s.outcome = outcome;
  s.checked = true;
  s.status = "play";
  return outcome;
}

/** What he keeps leaves the wagon sack by sack; all of it once the wheels turn. */
export function carryOff(s: RideSim, dt: number) {
  if (s.taken < s.kept) s.taken = s.v > 0.3 ? s.kept : Math.min(s.kept, s.taken + T.keepRate * dt);
  return Math.max(0, Math.floor(s.taken));
}

export interface RideInput {
  /** -1 (left) .. 1 (right). */
  steer: number;
  /** Reins pulled in: the horse slows down. */
  hold: boolean;
}

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Someone asks for a sack: the horse comes to a stand by itself, a little further on. */
function halt(s: RideSim, dt: number) {
  const v = Math.max(0, s.v - T.halt * dt);
  s.z -= ((s.v + v) / 2) * dt;
  s.yaw *= Math.exp(-6 * dt);
  s.v = v;
}

export function stepRide(s: RideSim, input: RideInput, dt: number): RideEvent[] {
  const ev: RideEvent[] = [];
  if (dt <= 0) return ev;
  for (const g of s.gifts) {
    if (g.t < T.gift.fall && g.t + dt >= T.gift.fall) ev.push({ type: "gift" });
    g.t += dt;
  }
  if (s.status === "ask") halt(s, dt);
  if (s.status !== "play") return ev;
  s.t += dt;
  if (s.wait > 0) {
    s.wait -= dt;
    halt(s, dt);
    return ev;
  }
  const kind = surfaceAt(s.z);

  // The horse: slow to get going, slower still to stop.
  const target = input.hold ? 0 : T.trot;
  const k = input.hold ? T.rein : s.v < T.walk ? T.walkUp : T.trotUp;
  s.v += (target - s.v) * (1 - Math.exp(-k * dt));
  if (s.v < 0.02 && input.hold) s.v = 0;

  // Steering only bites while the wheels turn.
  const steer = Math.max(-1, Math.min(1, input.steer));
  const grip = Math.min(1, s.v / T.walk);
  s.x += steer * T.steer * grip * dt;
  s.yaw += (-steer * 0.35 * grip - s.yaw) * (1 - Math.exp(-6 * dt));
  const edge = ROAD.halfWidth - T.cartHalfWidth;
  if (Math.abs(s.x) > edge) {
    s.x = Math.sign(s.x) * edge;
    // the wheel scrapes the verge: a jolt toward the road
    if (s.v > T.walk) s.tilt -= Math.sign(s.x) * T.vergeKick * dt * s.v;
  }
  s.z -= s.v * dt;

  // The load: cobbles at speed work it loose, a sharp turn throws it outward, standing still settles it.
  const over = Math.max(0, s.v - safeSpeed(kind));
  if (over > 0) {
    const side = Math.abs(s.tilt) > 0.05 ? Math.sign(s.tilt) : hash(Math.floor(s.z)) < 0.5 ? -1 : 1;
    s.tilt += side * over * T.shake * dt;
  }
  s.tilt += steer * s.v * T.turnLean * dt;
  s.tilt *= Math.exp(-T.settle * Math.max(0, 1 - s.v / T.trot) * dt);

  const knock = (strength: number, side: number, what: "kuil" | "helling" | "boom") => {
    s.tilt += side * strength;
    ev.push({ type: "knock", what, strength });
  };
  ROAD.holes.forEach((h, i) => {
    if (s.hit[i] || Math.abs(s.z - h.z) > 0.4) return;
    // either wheel in the hole (the wheels sit cartHalfWidth from the middle)
    const wheel = Math.min(Math.abs(s.x - T.cartHalfWidth - h.x), Math.abs(s.x + T.cartHalfWidth - h.x));
    if (wheel > h.r) return;
    s.hit[i] = true;
    knock(T.holeKick * (0.3 + s.v / T.trot), h.x > s.x ? 1 : -1, "kuil");
  });
  ROAD.ramps.forEach((z, i) => {
    if (s.rampHit[i] || s.z > z) return;
    s.rampHit[i] = true;
    if (s.v > T.walk) knock(T.rampKick * (s.v - T.walk), s.tilt >= 0 ? 1 : -1, "helling");
  });

  // The barrier: running into it stops the horse dead, and the load does not stop with it.
  if (!s.checked && s.z <= ROAD.barrierZ) {
    s.z = ROAD.barrierZ;
    if (s.v > 0.3) {
      knock(T.barrierKick * s.v, s.tilt >= 0 ? 1 : -1, "boom");
      ev.push({ type: "barrier" });
    }
    s.v = 0;
  }

  // the ropes creak while the load leans far: a sound, and a cue on screen
  if (Math.abs(s.tilt) > T.creakAt && s.t >= s.nextCreak) {
    s.nextCreak = s.t + T.creakEvery;
    ev.push({ type: "creak", lean: Math.min(1, Math.abs(s.tilt)) });
  }
  while (Math.abs(s.tilt) >= 1 && s.onCart > 0) {
    const side = Math.sign(s.tilt);
    s.onCart -= 1;
    s.fallen.push({ x: s.x + side * (T.cartHalfWidth + 0.5), z: s.z + 1.2 });
    s.tilt = side * T.afterFall;
    ev.push({ type: "fall" });
  }
  s.tilt = Math.max(-1, Math.min(1, s.tilt));

  // Someone at the roadside steps up to the horse.
  for (let i = 0; i < ROAD.askers.length; i++) {
    if (s.asked[i] || s.z > ROAD.askers[i].z + T.askAhead) continue;
    s.asked[i] = true;
    s.asking = i;
    s.status = "ask";
    ev.push({ type: "ask", who: ROAD.askers[i].id });
    return ev;
  }

  // Standing still at the guard post: the soldier comes to count.
  if (!s.checked && s.z <= ROAD.stopFrom && s.v < T.stopSpeed) {
    s.status = "control";
    s.v = 0;
    ev.push({ type: "control" });
    return ev;
  }

  if (s.checked && s.z <= ROAD.millZ) {
    s.status = "done";
    s.out = { t: 0, x: s.x, z: s.z, u: 0, front: s.yaw, text: 0 };
    ev.push({ type: "done", outcome: s.outcome ?? "klopt" });
  }
  return ev;
}
