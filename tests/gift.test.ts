import { describe, expect, it } from "vitest";
import { BESIDE, CART, take, taker, type Taker } from "@/components/ride/gift";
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
