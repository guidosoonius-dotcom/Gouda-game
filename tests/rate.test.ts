import { expect, test } from "vitest";
import * as Bike from "@/components/bike/sim";
import * as Canal from "@/components/canal/sim";
import * as Ride from "@/components/ride/sim";
import * as Roof from "@/components/rooftop/sim";

/**
 * Phones draw 30 to 144 pictures a second. The same presses must give the same ride on all of them: anything that
 * slows down or damps does so per second, never per picture.
 */
const RATES = [30, 60, 120, 144];

/** Runs one game for `seconds` at every rate and returns where the player ended up. */
const ends = (seconds: number, start: () => { step: (dt: number) => void; at: () => number[] }) =>
  RATES.map((rate) => {
    const game = start();
    for (let i = 0; i < seconds * rate; i++) game.step(1 / rate);
    return game.at();
  });

const same = (all: number[][], slack: number[]) =>
  all.forEach((at, k) => at.forEach((v, i) => expect(Math.abs(v - all[1][i]), `${RATES[k]} pictures a second, value ${i}: ${v} against ${all[1][i]}`).toBeLessThanOrEqual(slack[i])));

test("Vluchtspoor: hands off, straight into the first heap of rubble and around it", () => {
  const all = ends(12, () => {
    const s = Bike.createBike();
    s.status = "play";
    return { step: (dt) => void Bike.stepBike(s, { left: false, right: false, bell: false }, dt), at: () => [s.x, s.z] };
  });
  same(all, [0.15, 1.5]);
  // and nobody hangs there: twelve seconds is enough to be well past it
  all.forEach(([, z]) => expect(z).toBeLessThan(Bike.STREET.rubble[0].z - 12));
});

test("Vluchtspoor: one knock is heard once", () => {
  for (const rate of RATES) {
    const s = Bike.createBike();
    s.status = "play";
    let knocks = 0;
    for (let i = 0; i < 6 * rate; i++) knocks += Bike.stepBike(s, { left: false, right: false, bell: false }, 1 / rate).filter((e) => e.type === "bump").length;
    expect(knocks, `${rate} pictures a second`).toBe(1);
  }
});

test("Nachtvaart: steady strokes that run into the quay", () => {
  same(
    ends(14, () => {
      const s = Canal.createSim(2);
      s.status = "play";
      let next = 0.5, left = false;
      return {
        step: (dt) => {
          const strokes: Canal.Side[] = [];
          if (s.t >= next) ((left = !left), strokes.push(left ? "L" : "R"), (next += 0.6));
          Canal.step(s, { strokes, holdBoth: false }, dt);
        },
        at: () => [s.x, s.z, s.caught],
      };
    }),
    [0.4, 1, 0],
  );
});

test("De rit: left, right and straight on, over the bumps", () => {
  same(
    ends(30, () => {
      const s = Ride.createRide();
      s.status = "play";
      return { step: (dt) => void Ride.stepRide(s, { steer: [0, 1, -1][Math.floor(s.t / 3) % 3], hold: false }, dt), at: () => [s.x, s.z, s.onCart] };
    }),
    [0.4, 1, 3],
  );
});

test("Over de daken: run, sneak, wait, aside and over the first alley", () => {
  const thumb = [{ ahead: 1, side: 0 }, { ahead: 0.4, side: 0.3 }, { ahead: 0, side: 0 }, { ahead: 0.9, side: -0.4 }];
  same(
    ends(16, () => {
      const s = Roof.createRoof(true, 0);
      s.status = "play";
      return { step: (dt) => void Roof.stepRoof(s, thumb[Math.floor(s.t / 1.7) % 4], dt), at: () => [s.x, s.z, s.kees!.me.walk.x, s.caught] };
    }),
    [0.7, 0.4, 0.9, 0],
  );
});
