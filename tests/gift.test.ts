import { Euler, Quaternion, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { BESIDE, CART, held, raised, stowed, take, taker, type Lie, type Taker } from "@/components/ride/gift";
import { createRide, resolveAsk, ROAD, stepRide, type RideSim } from "@/components/ride/sim";
import { TUNING } from "@/game/tuning";

const T = TUNING.ride;

/** Up to somebody who asks, and an answer; then on, straight ahead, with whoever asked beside the horse. */
function ride(who: number, give: boolean, x: number, fps: number, seconds: number, each: (s: RideSim, me: Taker, t: number) => void, quick = false) {
  const a = ROAD.askers[who];
  const s = createRide();
  s.asked = ROAD.askers.map((_, i) => i !== who);
  Object.assign(s, { status: "play", x, z: a.z + T.askAhead + 0.01, v: T.trot });
  const go = { steer: 0, hold: false };
  while (s.status !== "ask") stepRide(s, go, 1 / fps);
  if (!quick) while (s.v > 0) stepRide(s, go, 1 / fps);
  resolveAsk(s, give);
  const me = taker(s.x + Math.sign(a.x) * BESIDE[who].x, s.z + BESIDE[who].z);
  for (let i = 0; i < seconds * fps; i++) {
    stepRide(s, go, 1 / fps);
    if (s.gifts.length) take(me, s.gifts[0], s, 1 / fps);
    each(s, me, i / fps);
  }
  return { s, me };
}
const near = (s: RideSim, me: Taker) => (Math.abs(me.z - s.z - 0.5) < 2.6 ? Math.abs(me.x - s.x) : 9);

describe("een zak weggeven", () => {
  it("de man legt hem in zijn handkar, de vrouw knielt erbij: overal op de weg, hoe snel je telefoon ook is", () => {
    for (const x of [-2.1, 0, 2.1])
      for (const fps of [30, 144]) {
        let [seen, room] = [0, 9];
        const man = ride(0, true, x, fps, 9, (s, me, t) => {
          room = Math.min(room, near(s, me));
          if (!seen && me.up === 1) seen = t;
        });
        expect(man.me.laid).toBe(1);
        expect(Math.hypot(man.me.x - CART.x, man.me.z - CART.z)).toBeLessThan(1.7);
        // on his shoulder while you still see him, and out of the way of the wheels
        expect(seen).toBeGreaterThan(1.5);
        expect(seen).toBeLessThan(3.6);
        expect(room).toBeGreaterThan(T.cartHalfWidth + 0.35);
        room = 9;
        const woman = ride(1, true, x, fps, 5, (s, me) => void (room = Math.min(room, near(s, me))));
        expect([woman.me.down, woman.me.up]).toEqual([1, 0]);
        expect(room).toBeGreaterThan(T.cartHalfWidth + 0.35);
        expect(Math.abs(woman.me.x - woman.s.gifts[0].x)).toBeLessThan(0.75);
      }
  });

  it("de man tilt hem om zijn hoofd heen, en nergens met een ruk", () => {
    const lie: Lie = { x: 0, y: 0, z: 0, yaw: 0, tip: 0, nose: 0 };
    const [turned, before, middle, head] = [new Quaternion(), new Quaternion(), new Vector3(), new Vector3()];
    let [clear, step, twist, seen] = [9, 0, 0, 0];
    ride(0, true, 0.1, 60, 9, (s, me) => {
      if (!me.up || me.laid === 1) return;
      const was = middle.clone();
      held(me, s.gifts[0], lie);
      middle.set(lie.x, lie.y, lie.z);
      before.copy(turned);
      turned.setFromEuler(new Euler(lie.tip, lie.yaw, lie.nose, "YZX"));
      if (seen++) (step = Math.max(step, middle.distanceTo(was) * 60)), (twist = Math.max(twist, turned.angleTo(before) * 60));
      // his head as the figure has it (measured): bent over the sack at first, upright once it lies on his shoulder
      const k = raised(me) * (1 - stowed(me));
      const [right, ahead] = [0.08 - 0.09 * k, 0.31 - 0.17 * k];
      head.set(me.x - Math.cos(me.yaw) * right + Math.sin(me.yaw) * ahead, 1.09 + 0.35 * k, me.z + Math.sin(me.yaw) * right + Math.cos(me.yaw) * ahead);
      head.sub(middle).applyQuaternion(turned.clone().invert());
      clear = Math.min(clear, Math.hypot(Math.max(0, Math.abs(head.x) - 0.45), Math.max(0, Math.abs(head.y) - 0.16), Math.max(0, Math.abs(head.z) - 0.25)));
    });
    expect(seen).toBeGreaterThan(200);
    // from the middle of his head: his cap may touch it, his face stays free (and the corners of a sack are round)
    expect(clear).toBeGreaterThan(0.05);
    expect(step).toBeLessThan(5.5);
    expect(twist).toBeLessThan(6);
  });

  it("de zak ligt naast de wagen als hij wegrijdt, ook als je meteen antwoordt", () => {
    for (const quick of [false, true])
      for (const fps of [30, 120]) {
        let [landed, off] = [0, 0];
        const { s } = ride(1, true, 0.4, fps, 4, (now, _, t) => {
          const g = now.gifts[0];
          if (!landed && g.t >= T.gift.fall) (landed = t), expect(Math.abs(g.z - now.z - T.gift.behind)).toBeLessThan(0.06);
          if (!off && now.wait <= 0) off = t;
        }, quick);
        expect(landed).toBeGreaterThan(0.5);
        // it stands until the sack is down, and not much longer
        expect(off).toBeGreaterThan(landed + 0.3);
        expect(off).toBeLessThan(landed + 0.8);
        expect(s.gifts[0].t).toBeGreaterThan(1);
        expect(s.onCart).toBe(T.sacks - 1);
        expect(s.answer).toMatchObject({ who: 1, gave: true });
      }
  });

  it("wie doorrijdt, staat niet te wachten", () => {
    let moved = 0;
    const { s } = ride(1, false, 0, 60, 1, (now) => void (moved = now.v));
    expect(moved).toBeGreaterThan(0.5);
    expect([s.onCart, s.gifts.length, s.answer!.gave]).toEqual([T.sacks, 0, false]);
  });
});
