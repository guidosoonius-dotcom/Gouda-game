"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Spot } from "@/components/canal/contact";
import { useContact } from "@/components/canal/Contact";
import { useModel } from "@/components/canal/Kit";
import { rng } from "@/components/canal/layout";
import { useFigure } from "@/components/canal/Figure";
import { sit } from "@/components/canal/poses";
import { prefersStill } from "@/lib/still";
import { wagonSound } from "@/lib/wagonSound";
import { TUNING } from "@/game/tuning";
import { LOAD_TOP, ROAD, surfaceAt, type RideSim } from "./sim";
import { lead } from "./arrive";
import { whom } from "./closeUp";
import { Horse, type HorseState } from "./Horse";
import { Reins } from "./reins";
import { Breath, Splash } from "./RideFx";
import { Wheels, WHEELS } from "./Wheels";

/** The driver on the seat across the front of the box, feet on the board before it (`build_lamoen.py`): hips, ankles, wrists. */
const SEAT = { hip: [1.97, 0.19], foot: [0.17, 1.533, 0.817], hand: [0.16, 2.15, 0.49] } as const;
const PALM = new THREE.Vector3(0, -0.02, 0.075);
const UP = new THREE.Vector3(0, 1, 0);
/** The load, 48 sacks: rows across the box, highest at the back, so from behind you see who holds the reins. */
const ROWS = [5, 5, 4, 4, 3, 3];
const BOX = { x: 0.42, back: -2.55, step: 0.47, floor: 1.0, layer: 0.255 };
export const SLOTS = (() => {
  const out: { at: THREE.Vector3; turn: THREE.Quaternion; tint: THREE.Color }[] = [];
  const r = rng(48);
  for (let layer = 0; layer < 5; layer++)
    ROWS.forEach((high, row) => {
      if (layer >= high) return;
      for (const side of [-1, 1]) {
        const at = new THREE.Vector3(side * BOX.x + (layer % 2 ? 0.05 : -0.05) + (r() - 0.5) * 0.05, BOX.floor + layer * BOX.layer, BOX.back + row * BOX.step + (r() - 0.5) * 0.06);
        // most with the tied end inward, no two alike
        const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.12, (side < 0 === r() < 0.3 ? Math.PI : 0) + (r() - 0.5) * 0.3, (r() - 0.5) * 0.1));
        const tone = 0.7 + r() * 0.26;
        out.push({ at, turn, tint: new THREE.Color(tone, tone * (0.8 + r() * 0.05), tone * (0.74 + r() * 0.08)) });
      }
    });
  return out;
})();
/** The sack within reach behind the driver, on the side of each of the people who ask (the wagon looks the other way: +x is on its left). */
export const GIVEN = ROAD.askers.map((a) => {
  const row = SLOTS.filter((s) => Math.abs(s.at.z + LOAD_TOP.z) < 0.1 && Math.sign(s.at.x) !== Math.sign(a.x));
  return SLOTS.indexOf(row[row.length - 1]);
});
const FALLEN_MAX = 24;
/** What darkens the road under it: the box, and where each wheel stands. */
const UNDER: Spot[] = [[0, -1.2, 2.6, 4.4, 0.62, 0.42], ...WHEELS.map((w): Spot => [w.x, w.z, 0.3, 0.85, 0.85])];

/** Horse, wagon, the sacks on it (leaning with the load) and the courier on the box. */
export function RideCart({ sim }: { sim: React.RefObject<RideSim> }) {
  const wagon = useModel("wagen");
  const zak = useModel("zak");
  const gear = useModel("lamoen");
  const [shafts, box] = useMemo(() => [gear.getObjectByName("Lamoen")!, gear.getObjectByName("Bok")!], [gear]);
  const horse = useRef<HorseState>(null);
  const reins = useMemo(() => new Reins(), []);
  const fig = useFigure("koerier");
  const group = useRef<THREE.Group>(null);
  const load = useRef<THREE.Group>(null);
  const onCart = useRef<THREE.InstancedMesh>(null);
  const fallen = useRef<THREE.InstancedMesh>(null);
  const body = useRef<THREE.Group>(null);
  const team = useRef<THREE.Group>(null);
  const axle = useMemo(() => wagon.getObjectByName("steer-front"), [wagon]);
  // the wagon bed on its springs: rattle from the surface, a jolt (height and roll) from holes and ramps
  const ride = useRef({ dist: 0, y: 0, vy: 0, roll: 0, vroll: 0, hits: 0 });
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), one: new THREE.Vector3(1, 1, 1), at: new THREE.Vector3() }), []);
  const drop = useRef<number[]>([]);
  const landed = useMemo<Spot[]>(() => [], []);
  const lean = useRef(0);
  const look = useRef({ round: 0, down: 0 });
  const sack = useMemo(() => {
    let mesh: THREE.Mesh | undefined;
    zak.traverse((o) => (o as THREE.Mesh).isMesh && !mesh && (mesh = o as THREE.Mesh));
    return mesh!;
  }, [zak]);
  const seat = useMemo(() => ({ hip: new THREE.Vector3(), feet: [new THREE.Vector3(), new THREE.Vector3()] as [THREE.Vector3, THREE.Vector3], hand: new THREE.Vector3(), at: new THREE.Vector3(), pole: new THREE.Vector3() }), []);

  useEffect(() => () => (wagonSound.stop(), reins.dispose()), [reins]);
  useContact(group, UNDER);
  useContact(fallen, landed);
  useLayoutEffect(() => {
    SLOTS.forEach((s, i) => (onCart.current!.setColorAt(i, s.tint), i < FALLEN_MAX && fallen.current!.setColorAt(i, s.tint)));
    fallen.current!.count = 0;
  }, [sack]);

  useFrame((_, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    const g = group.current;
    if (!g) return;
    g.position.set(s.x, 0, s.z);
    g.rotation.y = Math.PI + s.yaw;
    const ahead = lead(s);
    team.current!.rotation.y = ahead;
    if (axle) axle.rotation.y = ahead;

    // springs: a new hole or ramp hit kicks the bed down and sideways; the surface makes it rattle
    const r = ride.current;
    const L = TUNING.ride.look;
    const hits = s.hit.filter(Boolean).length + s.rampHit.filter(Boolean).length;
    if (hits > r.hits) (r.vy -= L.jolt * (0.4 + s.v / TUNING.ride.trot)), (r.vroll += (r.hits % 2 ? 1 : -1) * L.jolt * 0.5);
    r.hits = hits;
    for (const [k, c] of [["y", "vy"], ["roll", "vroll"]] as const) {
      r[c] += (-L.spring * r[k] - L.springDamp * r[c]) * dt;
      r[k] += r[c] * dt;
    }
    r.dist += s.v * dt;
    const ground = surfaceAt(s.z);
    wagonSound.roll(s.v, ground);
    const amp = (ground === "keien" ? L.rattleKeien : ground === "brug" ? L.rattleBrug : L.rattleZand) * Math.min(1, s.v / TUNING.ride.walk) * (prefersStill() ? 0.3 : 1);
    const rattle = amp * (Math.sin(r.dist * 7.3) * 0.6 + Math.sin(r.dist * 13.1 + 1.7) * 0.4);
    const bedY = r.y + rattle;
    const bedRoll = r.roll + rattle * 0.6;
    if (body.current) (body.current.position.y = bedY), (body.current.rotation.z = bedRoll), (body.current.rotation.x = rattle * 0.25);

    // the load leans with the sim's tilt (a little exaggerated so it reads from above)
    lean.current += (s.tilt - lean.current) * (1 - Math.exp(-10 * dt));
    if (load.current) {
      load.current.rotation.z = -lean.current * 0.32;
      load.current.position.x = -lean.current * 0.18;
    }
    const { m, q, e, one } = tmp;
    if (onCart.current) {
      const still = s.onCart + s.kept - Math.max(0, Math.floor(s.taken));
      const n = Math.min(SLOTS.length, Math.round((still / TUNING.ride.sacks) * SLOTS.length) + s.gifts.length);
      onCart.current.count = n;
      for (let i = 0; i < n; i++) onCart.current.setMatrixAt(i, m.compose(SLOTS[i].at, SLOTS[i].turn, one));
      // what was given away left a gap in the front row
      for (const g of s.gifts) if (g.t > 0 && GIVEN[g.who] < n) onCart.current.setMatrixAt(GIVEN[g.who], m.makeScale(0, 0, 0));
      onCart.current.instanceMatrix.needsUpdate = true;
    }
    if (fallen.current) {
      const list = s.fallen.slice(-FALLEN_MAX);
      fallen.current.count = landed.length = list.length;
      const first = s.fallen.length - list.length;
      list.forEach((f, i) => {
        // off the load, over the side board and down: it lands with a short bounce and stays put
        const age = ((drop.current[first + i] ??= 0), (drop.current[first + i] += dt)) / L.sackFall;
        const k = Math.min(1, age);
        const bounce = age > 1 && age < 1.6 ? Math.sin(((age - 1) / 0.6) * Math.PI) * 0.09 : 0;
        const side = Math.sign(f.x - s.x) || 1;
        landed[i] = [f.x, f.z, 0.95, 0.95, 0.75 * k * k, 0.35];
        q.setFromEuler(e.set((1 - k) * 2.2, (first + i) * 1.7, 0.2 + (1 - k) * side * 2.6));
        fallen.current!.setMatrixAt(i, m.compose(tmp.at.set(f.x - (1 - k) * side * 0.9, 1.9 * (1 - k * k) + bounce, f.z), q, one));
      });
      fallen.current.instanceMatrix.needsUpdate = true;
    }

    // the courier on the box, reins in both hands
    g.updateMatrixWorld(true);
    fig.begin();
    // the hips take the rattle and the roll of the bed, the feet stay on the footboard; whoever holds the horse
    // back leans away from it and takes the reins in
    const held = horse.current?.rein ?? 0;
    g.localToWorld(seat.hip.set(-bedRoll * 0.6, SEAT.hip[0] + bedY, SEAT.hip[1]));
    seat.feet.forEach((f, i) => g.localToWorld(f.set((i ? -1 : 1) * SEAT.foot[0], SEAT.foot[1] + bedY * 0.8, SEAT.foot[2])));
    sit(fig, seat.hip, seat.feet, 0.24 + rattle * 1.5 + (s.v / TUNING.ride.trot) * 0.08 - held * 0.2);
    // he looks at whoever it is about, or at the road
    const [eye, to] = [look.current, seat.at];
    const sees = whom(s, to);
    fig.at("Head", seat.pole);
    const [far, below] = [Math.hypot(to.x - seat.pole.x, to.z - seat.pole.z), seat.pole.y - to.y];
    const round = sees ? THREE.MathUtils.clamp(Math.atan2(to.sub(seat.pole).dot(fig.dir(1, 0, 0, seat.pole)), to.dot(fig.dir(0, 0, 1, seat.pole))), -1.4, 1.4) : 0;
    eye.round += (round - eye.round) * (1 - Math.exp(-4.5 * dt));
    eye.down += ((sees ? Math.min(0.5, Math.atan2(below, far) * 0.75) : 0) - eye.down) * (1 - Math.exp(-4.5 * dt));
    fig.turn("Spine02", UP, eye.round * 0.3);
    fig.turn("Head", UP, eye.round * 0.6);
    fig.turn("Head", fig.dir(Math.cos(eye.round), 0, -Math.sin(eye.round), seat.pole), eye.down);
    ([[1, "Left"], [-1, "Right"]] as const).forEach(([out, side], i) => {
      const give = (s.v / TUNING.ride.trot) * 0.05 + rattle * 0.8 - held * 0.11;
      const hand = seat.hand.set(out * SEAT.hand[0], SEAT.hand[1] + bedY + held * 0.07, SEAT.hand[2] + give);
      fig.reach("Arm", side, g.localToWorld(seat.at.copy(hand)), fig.dir(out * 0.65, -1, -0.3, seat.pole));
      fig.turn(`${side}Hand`, fig.dir(1, 0, 0, seat.pole), 0.35);
      // through the palm, a hand's breadth past the wrist
      if (horse.current) reins.lay(i as 0 | 1, g.worldToLocal(horse.current.end(out, seat.at)), hand.add(PALM), 0.09 - held * 0.06);
    });
  });

  return (
    <>
      <group ref={group}>
        <group ref={body}>
          <primitive object={wagon} />
          <primitive object={box} />
          <group ref={load}>
            <instancedMesh ref={onCart} args={[sack.geometry, sack.material, SLOTS.length]} castShadow receiveShadow frustumCulled={false} />
          </group>
        </group>
        <Wheels sim={sim} cart={group} />
        <group ref={team}>
          <Horse sim={sim} shafts={shafts} state={horse} />
        </group>
        <primitive object={reins.mesh} />
        <primitive object={fig.root} />
      </group>
      <instancedMesh ref={fallen} args={[sack.geometry, sack.material, FALLEN_MAX]} castShadow receiveShadow frustumCulled={false} />
      <Breath sim={sim} cart={group} />
      <Splash sim={sim} />
    </>
  );
}
