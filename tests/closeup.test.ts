import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { closeUp, closeView, people, stepClose, type CloseUp } from "@/components/ride/closeUp";
import { BESIDE } from "@/components/ride/gift";
import { carryOff, createRide, resolveAsk, resolveControl, ROAD, stepRide, type RideSim } from "@/components/ride/sim";
import { TUNING } from "@/game/tuning";

const T = TUNING.ride;
const go = { steer: 0, hold: false };

/** The camera next to a ride: how much of the picture is the close one, and how fast it moves at most (m/s). */
function filming(fps: number) {
  const c: CloseUp = closeUp();
  const [eye, at, last] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const film = { c, k: 0, fast: 0, step(s: RideSim) {
    const was = film.k;
    film.k = stepClose(c, s, 1 / fps);
    if (!film.k) return;
    closeView(c, s, eye, at);
    if (was) film.fast = Math.max(film.fast, eye.distanceTo(last) * fps);
    last.copy(eye);
  } };
  return film;
}
/** Seconds to the next thing to steer round or slow down for, at this speed. */
const ahead = (s: RideSim) => (s.z - Math.max(...[...ROAD.holes.map((h) => h.z + h.r), ...ROAD.ramps].filter((z) => z < s.z))) / Math.max(s.v, 1);

describe("de camera bij de mensen langs de weg", () => {
  it("komt voor de vraag naar beneden, en is weer boven voor er iets te ontwijken valt", () => {
    for (const who of [0, 1])
      for (const give of [true, false])
        for (const fps of [30, 144]) {
          const film = filming(fps);
          const s = createRide();
          Object.assign(s, { status: "ask", asking: who, asked: [true, true], v: T.trot, z: ROAD.askers[who].z + T.askAhead });
          for (let i = 0; i < 3 * fps; i++) {
            people.askers[who] = Math.sign(ROAD.askers[who].x) * Math.max(BESIDE[who].x, 4.1 - (i / fps) * 1.35);
            stepRide(s, go, 1 / fps);
            film.step(s);
            // it looks at them on their way to the horse: never more than half a metre out of the middle
            const off = film.c.pan - (Math.abs(people.askers[who]) - BESIDE[who].x);
            expect(off).toBeGreaterThan(-0.01);
            expect(off).toBeLessThan(0.5);
          }
          expect(film.k).toBe(1);
          resolveAsk(s, give);
          let [seen, up] = [9, 0];
          for (let i = 0; i < 8 * fps && film.k; i++) {
            stepRide(s, go, 1 / fps);
            film.step(s);
            if (film.k > 0.1) (seen = ahead(s)), (up = i / fps);
          }
          expect(film.k).toBe(0);
          expect(up).toBeLessThan(give ? 3.6 : 1.7);
          expect(seen).toBeGreaterThan(3);
          expect(film.fast).toBeLessThan(6);
          // and a new ride starts from above
          Object.assign(film.c, { who, near: 1 });
          expect(stepClose(film.c, createRide(), 1 / fps)).toBe(0);
        }
  });

  it("loopt mee met de soldaat die telt, en laat daarna zien wat hij houdt", () => {
    for (const fps of [30, 144])
      for (const missing of [0, 3]) {
        const film = filming(fps);
        const s = createRide();
        Object.assign(s, { status: "control", asked: [true, true], z: -209, onCart: T.sacks - missing });
        for (let i = 0; i < T.countTime * fps; i++) {
          people.along = Math.min(2, Math.max(0, (i / fps - 0.8) * 0.75));
          film.step(s);
          if (i / fps > T.close.down) expect(film.k).toBe(1);
        }
        const before = s.onCart;
        resolveControl(s);
        expect(s.kept).toBe(missing ? T.keepBase + T.keepPerMissing * missing : 0);
        let [gone, first, high] = [0, 0, 0];
        for (let i = 0; i < 5 * fps; i++) {
          film.step(s);
          gone = carryOff(s, 1 / fps);
          if (gone && !first) first = film.k;
          if (!film.k && !high) high = i / fps;
          expect(gone).toBeLessThanOrEqual(s.kept);
        }
        // the sacks go when the camera is on its way up, not before its nose
        expect(first).toBeLessThan(0.95);
        expect(high).toBeLessThan(3.3);
        expect(gone).toBe(s.kept);
        expect(s.onCart).toBe(before - s.kept);
        expect(film.fast).toBeLessThan(6);
      }
  });

  it("wie meteen wegrijdt, laat geen zakken in de lucht achter", () => {
    const s = createRide();
    Object.assign(s, { status: "control", asked: [true, true], z: -209, onCart: T.sacks - 2 });
    resolveControl(s);
    for (let i = 0; i < 60; i++) stepRide(s, go, 1 / 60), carryOff(s, 1 / 60);
    expect(s.taken).toBe(s.kept);
  });
});
