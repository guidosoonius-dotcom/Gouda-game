import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { arrive, lead } from "@/components/ride/arrive";
import { Gait, lands, standing, type Place } from "@/components/ride/gait";
import { ROAD, createRide, resolveControl, stepRide } from "@/components/ride/sim";
import { HORSE_Z } from "@/components/ride/team";
import { TUNING } from "@/game/tuning";

/** The bones of the horse, straight from the model. */
function skeleton() {
  const glb = readFileSync("public/models/paard.glb");
  const { nodes } = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString("utf8")) as { nodes: { name?: string; children?: number[]; translation?: [number, number, number]; rotation?: [number, number, number, number] }[] };
  const made = nodes.map((n) => {
    const o = new THREE.Object3D();
    o.name = n.name ?? "";
    if (n.translation) o.position.set(...n.translation);
    if (n.rotation) o.quaternion.set(...n.rotation);
    return o;
  });
  const root = new THREE.Object3D();
  nodes.forEach((n, i) => n.children?.forEach((c) => made[i].add(made[c])));
  made.forEach((o) => !o.parent && root.add(o));
  root.updateMatrixWorld(true);
  return root;
}
const FEET = ["LeftHindFoot", "LeftFrontFoot", "RightHindFoot", "RightFrontFoot"];
const T = TUNING.ride;
const SPEEDS = [0.4, 1, T.walk, 2.4, T.trot];
const trotAt = (v: number) => Math.max(0, Math.min(1, (v - T.walk - 0.2) / (T.trot - T.walk - 0.8)));

interface Shot {
  down: boolean[];
  toe: THREE.Vector3[];
  heel: THREE.Vector3[];
  joint: THREE.Vector3[];
  /** Where each hoof darkens the road, and how much. */
  shade: { at: THREE.Vector3; dark: number }[];
  landed: number[];
  t: number;
}
interface Way {
  at: Place;
  v: number;
}
/** The horse along a way, a picture at a time: where each hoof is on the road. */
function follow(way: Way[], fps = 60) {
  const root = skeleton();
  const rest = FEET.map((n) => root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()));
  const gait = new Gait(root);
  let [trot, go] = [trotAt(way[0].v), way[0].v > 0 ? 1 : 0];
  return way.map(({ at, v }, i): Shot => {
    trot += (trotAt(v) - trot) * (1 - Math.exp(-3 / fps));
    go += ((v > 0.06 ? 1 : 0) - go) * (1 - Math.exp(-5 / fps));
    gait.move({ ...at }, i ? 1 / fps : 0, { trot, go, rein: 0, t: i / fps, life: 1 });
    root.position.set(at.x, 0, at.z);
    root.rotation.y = at.yaw;
    root.updateMatrixWorld(true);
    const spot = (n: string, y: number, z: number) => root.getObjectByName(n)!.localToWorld(new THREE.Vector3(0, y, z));
    return { down: FEET.map((_, l) => gait.down(l)), toe: FEET.map((n, l) => spot(n, -rest[l].y, 0.2)), heel: FEET.map((n, l) => spot(n, -rest[l].y, -0.09)), joint: FEET.map((n) => spot(n, 0, 0)), shade: gait.shade.slice(1).map(([x, z, , , dark]) => ({ at: root.localToWorld(new THREE.Vector3(x, 0, z)), dark })), landed: [...gait.landed], t: i / fps };
  });
}
/** `seconds` at the speed that is asked for, turning (radians a second) and going sideways (m/s) as asked. */
function road(speed: (t: number) => number, seconds: number, { turn = () => 0, aside = () => 0, fps = 60 }: { turn?: (t: number) => number; aside?: (t: number) => number; fps?: number } = {}) {
  const at: Place = { x: 0, z: 0, yaw: 0.4 };
  const way: Way[] = [];
  for (let i = 0; i < seconds * fps; i++) {
    const [t, v] = [i / fps, speed(i / fps)];
    if (i) {
      at.yaw += turn(t) / fps;
      at.x += (v * Math.sin(at.yaw) + aside(t) * Math.cos(at.yaw)) / fps;
      at.z += (v * Math.cos(at.yaw) - aside(t) * Math.sin(at.yaw)) / fps;
    }
    way.push({ at: { ...at }, v });
  }
  return follow(way, fps);
}
/** From the finish into the yard of the mill, as in the game. */
function yard() {
  const s = createRide();
  resolveControl(s);
  Object.assign(s, { x: 0.8, v: 2.6, z: ROAD.millZ + 0.004, asked: s.asked.map(() => true) });
  stepRide(s, { steer: 0, hold: false }, 1 / 60);
  const way: Way[] = [];
  for (let i = 0; i < 16 * 60; i++) {
    arrive(s, 1 / 60);
    const yaw = Math.PI + s.yaw + lead(s);
    way.push({ at: { x: s.x + HORSE_Z * Math.sin(yaw), z: s.z + HORSE_Z * Math.cos(yaw), yaw }, v: s.v });
  }
  return follow(way).filter((s) => s.t > 1);
}
/** From standing still to a speed, as the horse in the game picks it up. */
function from0(top: number) {
  const v = [0];
  while (v.length < 20 * 120) v.push(v.at(-1)! + (top - v.at(-1)!) * (1 - Math.exp(-(v.at(-1)! < T.walk ? T.walkUp : T.trotUp) / 120)));
  return (t: number) => v[Math.round(t * 120)];
}
/** The furthest any hoof slides over the road while it stands, and the furthest its toe is off the ground (m). */
function slips(shots: Shot[]) {
  const worst = { slide: 0, off: 0, t: 0, leg: -1 };
  for (let leg = 0; leg < 4; leg++) {
    let spot: THREE.Vector3 | null = null;
    for (const s of shots) {
      if (!s.down[leg]) spot = null;
      else {
        spot ??= s.toe[leg].clone();
        const slide = Math.hypot(s.toe[leg].x - spot.x, s.toe[leg].z - spot.z);
        if (slide > worst.slide) Object.assign(worst, { slide, t: s.t, leg });
        worst.off = Math.max(worst.off, Math.abs(s.toe[leg].y));
      }
    }
  }
  return worst;
}

describe("De rit: how the horse moves", () => {
  it("a hoof stays on its spot of the road until it is lifted, at every speed", () => {
    for (const v of SPEEDS)
      for (const fps of [30, 60, 120]) {
        const { slide, off, t, leg } = slips(road(from0(v), 9, { fps }));
        expect(slide, `${v} m/s at ${fps} a second: leg ${leg} at ${t.toFixed(1)} s`).toBeLessThan(0.015);
        expect(off, `${v} m/s at ${fps} a second`).toBeLessThan(0.015);
      }
  });

  it("also when it is let go, held back and stopped, when it steers, and when it turns into the yard", () => {
    const whole = (t: number) => (t < 1 ? 0 : t < 4 ? (t - 1) * 0.6 : t < 7 ? 1.8 + (t - 4) * 0.5 : t < 10 ? T.trot : t < 13 ? T.trot - (t - 10) * 1.12 : 0);
    const rides = { straight: road(whole, 18), steering: road(from0(T.walk), 12, { turn: (t) => 0.2 * Math.cos(t * 2), aside: (t) => 0.5 * Math.sin(t * 2) }), yard: yard() };
    for (const [name, shots] of Object.entries(rides)) {
      const { slide, off, t, leg } = slips(shots);
      // whoever turns, turns on the hoof that stands: its toe goes round a little
      expect(slide, `${name}: leg ${leg} at ${t.toFixed(1)} s`).toBeLessThan(name === "straight" ? 0.015 : 0.035);
      expect(off, name).toBeLessThan(0.015);
    }
    // it ends up square: every hoof under its own shoulder or hip
    for (const end of [rides.straight.at(-1)!, rides.yard.at(-1)!]) {
      expect(end.down).toEqual([true, true, true, true]);
      expect(Math.abs(end.joint[0].distanceTo(end.joint[2]) - 0.42)).toBeLessThan(0.06);
      expect(Math.abs(end.joint[1].distanceTo(end.joint[3]) - 0.4)).toBeLessThan(0.06);
    }
  });

  it("lifts every hoof clear of the road and never treads through it", () => {
    for (const v of SPEEDS) {
      const shots = road(from0(v), 9);
      for (let leg = 0; leg < 4; leg++) {
        expect(Math.min(...shots.map((s) => Math.min(s.toe[leg].y, s.heel[leg].y))), `leg ${leg} at ${v} m/s`).toBeGreaterThan(-0.03);
        expect(Math.max(...shots.map((s) => s.joint[leg].y))).toBeGreaterThan(leg % 2 ? 0.3 : 0.26);
      }
    }
  });

  it("darkens the road under a hoof that stands, and not under one that is lifted", () => {
    for (const v of [0, T.walk, T.trot])
      for (const s of road(v ? from0(v) : () => 0, 8).filter((s) => s.t > 5))
        s.shade.forEach(({ at, dark }, leg) => {
          const under = s.toe[leg].clone().lerp(s.heel[leg], 0.4);
          if (dark > 0.2) expect(Math.hypot(at.x - under.x, at.z - under.z), `leg ${leg} at ${v} m/s, ${s.t.toFixed(2)} s`).toBeLessThan(0.12);
          if (s.down[leg] && s.heel[leg].y < 0.02) expect(dark).toBeGreaterThan(0.6);
          if (Math.min(s.toe[leg].y, s.heel[leg].y) > 0.14) expect(dark).toBe(0);
        });
  });

  it("walks in four beats and trots in two, with a moment in the air; and each beat is heard", () => {
    const beats = (v: number) => {
      const shots = road(from0(v), 14).filter((s) => s.t > 7);
      return { shots, heard: shots.flatMap((s) => (s.landed.length ? [{ t: s.t, legs: s.landed.join("") }] : [])) };
    };
    const walk = beats(T.walk);
    expect("0123".repeat(20)).toContain(walk.heard.map((h) => h.legs).join(""));
    const trot = beats(T.trot);
    expect(trot.shots.some((s) => !s.down.some(Boolean))).toBe(true);
    // each foreleg together with the hind leg on the other side, at even intervals
    const pairs = trot.heard.filter((h) => h.legs.length === 2);
    expect(new Set(pairs.map((h) => h.legs))).toEqual(new Set(["03", "12"]));
    expect(pairs.length).toBeGreaterThan(trot.heard.length * 0.8);
    const gaps = pairs.slice(1).map((h, i) => h.t - pairs[i].t);
    expect(Math.min(...gaps)).toBeGreaterThan(0.28);
    expect([0, 1, 2, 3].map((leg) => lands(leg, 0))).toEqual([0, 0.25, 0.5, 0.75]);
    expect(standing(1)).toBeLessThan(0.5);
  });

  it("has at least two hooves on the ground at a walk, and never hops when it sets off or stops", () => {
    const shots = road((t) => (t < 1 ? 0 : t < 7 ? from0(T.walk)(t - 1) : Math.max(0, T.walk - (t - 7) * 0.9)), 12);
    const on = shots.map((s) => s.down.filter(Boolean).length);
    expect(Math.min(...on)).toBeGreaterThanOrEqual(1);
    // the first steps, in a hurry, may overlap for a moment
    expect(on.filter((n) => n < 2).length / 60).toBeLessThan(0.15);
    expect(Math.min(...on.slice(4 * 60))).toBeGreaterThanOrEqual(2);
  });

  it("lives while it stands, without moving a hoof, and stands where the shafts were made for it", () => {
    const shots = road(() => 0, 12);
    expect(slips(shots).slide).toBeLessThan(0.001);
    const root = skeleton();
    const gait = new Gait(root);
    const heads = new Set<string>();
    for (let t = 0; t < 12; t += 0.5) {
      gait.move({ x: 0, z: 0, yaw: 0 }, 0.5, { trot: 0, go: 0, rein: 0, t, life: 1 });
      root.updateMatrixWorld(true);
      heads.add(root.getObjectByName("Head")!.getWorldPosition(new THREE.Vector3()).toArray().map((c) => c.toFixed(3)).join());
    }
    expect(heads.size).toBeGreaterThan(10);
    expect(readFileSync("assets/blender/build_lamoen.py", "utf8")).toContain(`HORSE = ${HORSE_Z}`);
  });
});
