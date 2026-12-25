import { describe, expect, it } from "vitest";
import { ROAD, createRide, missing, resolveAsk, resolveControl, safeSpeed, stepRide, surfaceAt, verdict, type RideSim } from "@/components/ride/sim";
import { rideStars } from "@/game/stars";
import { TUNING } from "@/game/tuning";

const DT = 1 / 60;
const T = TUNING.ride;

function started(): RideSim {
  const s = createRide();
  s.status = "play";
  return s;
}

/** A careful driver: keeps under the safe speed of the road ahead, steers round holes, stops in time at the post. */
function runBot(give: boolean, careful = true, dt = DT) {
  const s = started();
  let falls = 0;
  while (s.status !== "done" && s.t < 400) {
    if (s.status === "ask" && s.v === 0) resolveAsk(s, give);
    if (s.status === "control") resolveControl(s);
    let want = 0;
    for (const h of ROAD.holes) {
      if (h.z < s.z && h.z > s.z - 10) {
        const left = h.x + h.r + T.cartHalfWidth + 0.35;
        const right = h.x - h.r - T.cartHalfWidth - 0.35;
        want = Math.abs(left) < Math.abs(right) ? left : right;
      }
    }
    want = Math.max(-(ROAD.halfWidth - T.cartHalfWidth - 0.1), Math.min(ROAD.halfWidth - T.cartHalfWidth - 0.1, want));
    const steer = careful ? Math.max(-1, Math.min(1, (want - s.x) * 1.5)) : 0;
    const ahead = Math.min(safeSpeed(surfaceAt(s.z)), safeSpeed(surfaceAt(s.z - 6)));
    const toPost = s.checked ? 99 : s.z - ROAD.stopFrom;
    const hold = careful && (s.v > ahead - 0.25 || toPost < -1 || Math.abs(s.tilt) > 0.5);
    for (const e of stepRide(s, { steer, hold }, dt)) if (e.type === "fall") falls++;
  }
  return { s, falls };
}

describe("De rit", () => {
  it("a careful driver brings every sack to the mill and the count matches", () => {
    const { s, falls } = runBot(false);
    expect(s.status).toBe("done");
    expect(falls).toBe(0);
    expect(s.outcome).toBe("klopt");
    expect(s.onCart).toBe(T.sacks);
    expect(rideStars(s.fallen.length)).toBe(3);
    process.stderr.write(`ride bot: ${s.t.toFixed(0)} s to the mill\n`);
  });

  it("giving sacks away breaks the count, but never costs a star", () => {
    const { s } = runBot(true);
    expect(s.given).toBe(ROAD.askers.length);
    expect(s.outcome).toBe("opgeschreven");
    expect(s.kept).toBe(T.keepBase + T.keepPerMissing * ROAD.askers.length);
    expect(rideStars(s.fallen.length)).toBe(3);
  });

  it("driving flat out loses sacks, and still reaches the mill: no game over", () => {
    const { s, falls } = runBot(false, false);
    expect(s.status).toBe("done");
    expect(falls).toBeGreaterThan(T.heldFrom - 1);
    expect(s.outcome).toBe("ingehouden");
    expect(rideStars(s.fallen.length)).toBe(1);
  });

  it("is frame-rate independent: 30 and 120 frames a second end alike", () => {
    const a = runBot(false, true, 1 / 30).s;
    const b = runBot(false, true, 1 / 120).s;
    expect(a.outcome).toBe(b.outcome);
    expect(Math.abs(a.t - b.t)).toBeLessThan(3);
  });

  it("the barrier stops the horse, and the soldier only comes once the cart stands still", () => {
    const s = started();
    s.asked = s.asked.map(() => true);
    s.z = ROAD.stopFrom + 2;
    s.v = T.trot;
    let control = false;
    for (let i = 0; i < 600 && !control; i++) control = stepRide(s, { steer: 0, hold: false }, DT).some((e) => e.type === "control");
    expect(s.z).toBeGreaterThanOrEqual(ROAD.barrierZ);
    expect(control).toBe(true);
    expect(s.status).toBe("control");
  });

  it("whoever asks for a sack lets the horse come to a stand by itself, beside them and clear of the potholes", () => {
    const [who] = ROAD.askers;
    for (const v of [0.4, T.walk, T.trot])
      for (const fps of [30, 120]) {
        const s = started();
        Object.assign(s, { z: who.z + T.askAhead + 0.001, v });
        expect(stepRide(s, { steer: 0, hold: false }, 1 / fps)).toContainEqual({ type: "ask", who: who.id });
        const [from, fast] = [s.z, s.v];
        expect(fast).toBeGreaterThan(0);
        while (s.v > 0) expect(stepRide(s, { steer: 1, hold: false }, 1 / fps)).toEqual([]);
        expect(from - s.z).toBeCloseTo((fast * fast) / (2 * T.halt), 1);
        expect(s.z - who.z).toBeGreaterThan(2);
        expect(s.z - who.z).toBeLessThan(T.askAhead + 0.1);
        resolveAsk(s, true);
        expect([s.status, s.given]).toEqual(["play", 1]);
      }
    for (const a of ROAD.askers) for (const h of ROAD.holes) expect(h.z < a.z + 1.5 || h.z > a.z + T.askAhead + 0.5).toBe(true);
  });

  it("the verdict grows with what is missing", () => {
    expect(verdict(0)).toEqual({ outcome: "klopt", keep: 0 });
    expect(verdict(1).outcome).toBe("opgeschreven");
    expect(verdict(T.heldFrom).outcome).toBe("ingehouden");
    const s = started();
    s.onCart = 2;
    expect(missing(s)).toBe(T.sacks - 2);
    resolveControl(s);
    expect(s.onCart).toBe(0);
  });

  it("the road makes sense: askers and holes before the post, ramps on the bridge, the mill last", () => {
    for (const a of ROAD.askers) expect(a.z).toBeGreaterThan(ROAD.stopFrom);
    const bridge = ROAD.stretches.find((r) => r.kind === "brug")!;
    expect([...ROAD.ramps]).toEqual([bridge.from, bridge.to]);
    expect(ROAD.barrierZ).toBeLessThan(ROAD.stopFrom);
    expect(ROAD.millZ).toBeLessThan(ROAD.barrierZ - 20);
    for (const h of ROAD.holes) expect(Math.abs(h.x) + h.r).toBeLessThan(ROAD.halfWidth);
  });
});
