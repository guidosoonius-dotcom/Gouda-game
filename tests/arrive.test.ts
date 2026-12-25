import { describe, expect, it } from "vitest";
import { arrive, arrived, arriving, atDoor, lead, readNow, textView, yardView } from "@/components/ride/arrive";
import { HW, MILL } from "@/components/ride/land";
import { ROAD, createRide, resolveControl, stepRide, type RideSim } from "@/components/ride/sim";
import { NOSE } from "@/components/ride/team";
import { TUNING } from "@/game/tuning";

const T = TUNING.ride;
const [X, Z] = T.arrive.stop;

/** At the finish, wherever on the road and however fast. */
function finished(x = 0, v: number = T.walk, yaw = 0): RideSim {
  const s = createRide();
  resolveControl(s);
  Object.assign(s, { x, v, yaw, z: ROAD.millZ + 0.004, asked: s.asked.map(() => true) });
  stepRide(s, { steer: 0, hold: false }, 1 / 60);
  expect(arriving(s)).toBe(true);
  return s;
}

describe("De rit: het erf van de molen op", () => {
  it("the horse walks to the doors by itself, from anywhere on the road and at any speed", () => {
    const edge = ROAD.halfWidth - T.cartHalfWidth;
    for (const x of [-edge, 0, edge])
      for (const v of [0.3, T.walk, T.trot]) {
        const s = finished(x, v, x * 0.1);
        let last = s.z;
        let turn = 0;
        while (s.v > 0 && s.out.t < 30) {
          const yaw = s.yaw;
          arrive(s, 1 / 60);
          // always onward, on the road or in the yard, and it turns at the pace of a wagon
          expect(s.z).toBeLessThanOrEqual(last);
          expect(s.x).toBeLessThan(edge + 0.01);
          expect(Math.abs(lead(s))).toBeLessThan(0.75);
          turn = Math.max(turn, Math.abs(s.yaw - yaw) * 60);
          last = s.z;
        }
        expect(turn).toBeLessThan(0.7);
        expect(Math.hypot(s.x - X, s.z - Z)).toBeLessThan(0.1);
        // the horse stands before the doors, the wagon behind it at an angle
        expect(s.out.front).toBeGreaterThan(0.9);
        expect(s.yaw).toBeGreaterThan(0.4);
        expect(s.out.t).toBeGreaterThan(5);
        expect(s.out.t).toBeLessThan(13);
        expect(textView(s)).toBeGreaterThan(0);
      }
  });

  it("the horse stands in the yard with its nose at the doors, not in them", () => {
    expect(X).toBeLessThan(-HW);
    const nose = X - Math.sin(T.arrive.turn) * NOSE.z;
    expect(nose).toBeGreaterThan(MILL.x + 3.5 + 0.6);
  });

  it("looks the same at every frame rate", () => {
    const at = (fps: number) => {
      const s = finished(1.2, 2.6);
      for (let i = 0; i < 6 * fps; i++) arrive(s, 1 / fps);
      return s;
    };
    const [a, b] = [at(30), at(120)];
    expect(Math.abs(a.x - b.x)).toBeLessThan(0.08);
    expect(Math.abs(a.z - b.z)).toBeLessThan(0.12);
    expect(Math.abs(a.yaw - b.yaw)).toBeLessThan(0.03);
  });

  it("counts for nothing, and does nothing before the finish", () => {
    const s = finished();
    const before = [s.onCart, s.given, s.outcome, s.fallen.length];
    for (let i = 0; i < 900; i++) arrive(s, 1 / 60);
    expect([s.onCart, s.given, s.outcome, s.fallen.length]).toEqual(before);
    const busy = createRide();
    busy.status = "play";
    arrive(busy, 1);
    arrived(busy);
    expect(busy.z).toBe(0);
    expect(yardView(busy) + textView(busy)).toBe(0);
  });

  it("can be skipped with a tap, and is skipped for whoever wants less motion", () => {
    const s = finished();
    arrive(s, 1 / 60);
    expect(atDoor(s)).toBe(false);
    readNow(s);
    expect(atDoor(s)).toBe(true);
    for (let i = 0; i < 900; i++) arrive(s, 1 / 60);
    expect(textView(s)).toBe(1);
    expect(Math.abs(s.z - Z)).toBeLessThan(0.1);
    const still = finished();
    arrived(still);
    expect(yardView(still) * textView(still)).toBe(1);
    expect([still.x, still.z, still.v]).toEqual([X, Z, 0]);
  });
});
