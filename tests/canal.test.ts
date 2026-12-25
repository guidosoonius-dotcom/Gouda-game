import { describe, expect, it } from "vitest";
import { COURSE, coastIsClear, createSim, nextCover, step, type Side, type Sim } from "@/components/canal/sim";
import { TUNING } from "@/game/tuning";

const DT = 1 / 60;

function started(crew: 2 | 3 = 2): Sim {
  const s = createSim(crew);
  s.status = "play";
  return s;
}

/** A patient player: waits in cover until Marie says "nu", then rows steadily to the next cover. */
function runBot(maxSeconds: number, crew: 2 | 3 = 2) {
  const s = started(crew);
  const perStroke = TUNING.canal.strokeNoise * (crew === 3 ? TUNING.canal.brother.noise : 1);
  let target = nextCover(s.z);
  let going = true;
  let lastStrokeAt = -9;
  let lastSide: Side = "R";
  let alerts = 0;

  while (s.t < maxSeconds && s.status !== "done") {
    const strokes: Side[] = [];
    let holdBoth = false;
    if (s.status === "play") {
      const covered = s.hidden || s.underBridge;
      if (!going && covered && s.v < 0.4 && s.noise < 0.2 && coastIsClear(s)) {
        going = true;
        target = nextCover(s.z);
      }
      if (going && covered && Math.abs(s.z - target.z) < 1.6) going = false;
      if (going) {
        let desired = Math.max(-0.6, Math.min(0.6, Math.atan2(target.x - s.x, Math.max(1.5, s.z - target.z))));
        if (Math.abs(s.x) > 3.3) desired = -Math.sign(s.x) * 0.4;
        const err = desired - (s.heading + s.yawRate / TUNING.canal.yawDamping);
        const wantsSpeed = s.v < 2.6 && s.noise + perStroke < 0.62;
        const wantsTurn = Math.abs(err) > 0.3 && s.noise + perStroke < 0.7;
        if (s.t - lastStrokeAt >= 0.46 && (wantsSpeed || wantsTurn)) {
          const side: Side = err > 0.07 ? "R" : err < -0.07 ? "L" : lastSide === "L" ? "R" : "L";
          strokes.push(side);
          lastSide = side;
          lastStrokeAt = s.t;
        }
      } else holdBoth = s.v > 0.3;
    } else going = false;
    for (const e of step(s, { strokes, holdBoth }, DT)) {
      if (e.type === "alert") alerts++;
      if (process.env.BOT_DEBUG && (e.type === "caught" || e.type === "alert" || e.type === "checkpoint"))
        console.log(e.type, `t=${s.t.toFixed(1)} x=${s.x.toFixed(1)} z=${s.z.toFixed(1)} v=${s.v.toFixed(1)} noise=${s.noise.toFixed(2)} beam=${s.beam.x.toFixed(1)},${s.beam.z.toFixed(1)} band=${s.bandZ.toFixed(1)} going=${going}`);
    }
  }
  return { time: s.t, outcome: s.outcome, caught: s.caught, alerts };
}

describe("Nachtvaart course", () => {
  it("whoever waits for Marie's \"nu\" gets through unseen", () => {
    const run = runBot(600);
    expect(run.outcome).toBe("stil");
    expect(run.time).toBeLessThan(300);
    process.stderr.write(`bot: ${run.time.toFixed(0)} s, caught ${run.caught}, alerts ${run.alerts}\n`);
  });

  it("can also be completed unseen with Jaap aboard (heavier and louder)", () => {
    const run = runBot(600, 3);
    expect(run.outcome).toBe("stil");
    process.stderr.write(`bot with Jaap: ${run.time.toFixed(0)} s, caught ${run.caught}, alerts ${run.alerts}\n`);
  });

  it("with Jaap, rowing in rhythm is faster and every stroke is louder", () => {
    const pull = (crew: 2 | 3) => {
      const s = started(crew);
      s.bell.next = 999;
      step(s, { strokes: ["L"], holdBoth: false }, DT);
      for (let i = 0; i < 30; i++) step(s, { strokes: [], holdBoth: false }, DT);
      step(s, { strokes: ["R"], holdBoth: false }, DT);
      return { v: s.v, noise: s.noise };
    };
    expect(pull(3).v).toBeGreaterThan(pull(2).v);
    expect(pull(3).noise).toBeGreaterThan(pull(2).noise);
  });

  it("rowing flat out through the lights gets you seen, but never stuck", () => {
    const s = started();
    let side: Side = "L";
    let last = 0;
    while (s.t < 400 && s.status !== "done") {
      const strokes: Side[] = [];
      if (s.status === "play" && s.t - last > 0.32) {
        side = side === "L" ? "R" : "L";
        strokes.push(side);
        last = s.t;
      }
      step(s, { strokes, holdBoth: false }, DT);
    }
    expect(s.status).toBe("done");
    expect(s.outcome).not.toBe("stil");
  });

  it("gives the same result at 30, 60 and 120 frames per second", () => {
    const glide = (fps: number) => {
      const s = started();
      step(s, { strokes: ["L"], holdBoth: false }, 1 / fps);
      for (let i = 1; i < fps * 3; i++) step(s, { strokes: [], holdBoth: false }, 1 / fps);
      return { z: s.z, heading: s.heading };
    };
    const a = glide(30), b = glide(60), c = glide(120);
    expect(Math.abs(a.z - c.z)).toBeLessThan(0.08);
    expect(Math.abs(b.z - c.z)).toBeLessThan(0.04);
    expect(Math.abs(a.heading - c.heading)).toBeLessThan(0.02);
  });

  it("bells mask the oars", () => {
    const s = started();
    s.bell.active = true;
    s.bell.until = 99;
    s.bell.nextToll = 99;
    step(s, { strokes: ["L"], holdBoth: false }, DT);
    expect(s.noise).toBe(0);
    s.bell.active = false;
    s.bell.next = 999;
    step(s, { strokes: ["R"], holdBoth: false }, DT);
    expect(s.noise).toBeGreaterThan(TUNING.canal.strokeNoise * 0.9);
  });
});

describe("Nachtvaart layout", () => {
  it("lines both banks with houses, keeps the bridge clear and lets a little light escape the blackout", async () => {
    const { LAYOUT, HW } = await import("@/components/canal/layout");
    expect(LAYOUT.houses.length).toBeGreaterThan(40);
    for (const side of [-1, 1]) expect(LAYOUT.houses.filter((h) => h.side === side).length).toBeGreaterThan(20);
    expect(LAYOUT.houses.every((h) => Math.abs(h.z - COURSE.bridgeZ) >= 6.5)).toBe(true);
    expect(LAYOUT.slivers.length).toBeGreaterThanOrEqual(6);
    expect(LAYOUT.slivers.length).toBeLessThan(LAYOUT.houses.length / 2);
    expect(LAYOUT.trees.every((t) => Math.abs(t.x) > HW)).toBe(true);
    process.stderr.write(`layout: ${LAYOUT.houses.length} houses, ${LAYOUT.slivers.length} slivers, ${LAYOUT.trees.length} trees\n`);
  });

  it("moored boats never block a hiding place or the middle of the canal", () => {
    for (const m of COURSE.moored) {
      expect(Math.abs(m.x)).toBeGreaterThan(3.5);
      for (const reed of COURSE.reeds) expect(Math.hypot(m.x - reed.x, m.z - reed.z)).toBeGreaterThan(reed.r + 2.2);
    }
  });
});
