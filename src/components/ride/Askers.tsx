"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FEET, type Spot } from "@/components/canal/contact";
import { useContact, useWalker } from "@/components/canal/Contact";
import { useFigure, type CrowdName, type Figure, type Side } from "@/components/canal/Figure";
import { useModel } from "@/components/canal/Kit";
import { before, wrist } from "@/components/canal/poses";
import { TUNING } from "@/game/tuning";
import { people } from "./closeUp";
import { BESIDE, CART, fall, goAhead, HALF, height, held, LIES, raised, stowed, take, taker, walkTo, type Lie, type Taker } from "./gift";
import { GIVEN, SLOTS } from "./RideCart";
import { SUNLIT } from "./RidePassers";
import { ROAD, type RideSim } from "./sim";

type SimRef = React.RefObject<RideSim>;
/** How fast they walk up to the horse. */
const PACE = 1.35;
/** Where her hand lies on the shaft, in metres from the driver. */
const SHAFT = { x: 0.6, y: 1.36, z: -2.72 };
/** Seconds after which she looks up from the sack, at the wagon that rides on. */
const LOOKS_UP = 2.4;

const HANDS: [Side, number][] = [["Left", 1], ["Right", -1]];
const grip = (...points: [number, number, number][]) => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
/**
 * His hands on a sack, in metres from its middle (along it, up through it, toward him): on top as he bends over it, round
 * the near edge, under it, and there on his shoulder.
 */
const GRIPS: Record<Side, THREE.CatmullRomCurve3> = {
  Left: grip([-0.2, 0.12, 0.14], [-0.24, 0.02, 0.28], [-0.27, -0.13, 0.18], [-0.34, -0.12, 0.08]),
  Right: grip([0.2, 0.12, 0.14], [0.2, 0.02, 0.28], [0.05, -0.17, 0.1], [-0.2, -0.17, -0.12]),
};
const LIE: Lie = { x: 0, y: 0, z: 0, yaw: 0, tip: 0, nose: 0 };
const A = new THREE.Vector3();
const B = new THREE.Vector3();
const AXIS = new THREE.Vector3();
const POLE = new THREE.Vector3();
const ELBOW = new THREE.Vector3();
const Q = new THREE.Quaternion();
const R = new THREE.Quaternion();
const E = new THREE.Euler();
const M = new THREE.Matrix4();
const ONE = new THREE.Vector3(1, 1, 1);

/** Down by a sack, both hands on it, on the knees or only bent; `look` 0: at the sack, 1: up. */
function bend(f: Figure, sack: THREE.Vector3, knees: boolean, look: number) {
  f.lift(knees ? -0.5 : -0.3);
  f.dir(1, 0, 0, AXIS);
  f.turn("Spine02", AXIS, (knees ? 0.42 : 0.62) - 0.2 * look);
  f.turn("Spine", AXIS, 0.32 - 0.14 * look);
  f.turn("Head", AXIS, 0.1 - 0.75 * look);
  for (const [side, out] of HANDS) {
    f.reach("Leg", side, before(f, out * 0.13, knees ? 0.09 : 0.1, knees ? -0.36 : 0.04 + out * 0.14, A), f.dir(out * 0.2, knees ? -0.5 : 0.3, 1, POLE));
    if (knees) f.turn(`${side}Foot`, f.dir(1, 0, 0, POLE), 0.8);
    f.reach("Arm", side, A.copy(sack).add(f.dir(out * 0.2, 0, -0.14, POLE).multiplyScalar(0.24)).setY(sack.y + 0.28), f.dir(out, -0.3, -0.5, POLE));
    wrist(f, side, out * 2.7);
    f.turn(`${side}Hand`, f.dir(1, 0, 0, POLE), -0.15);
  }
}

/** How a sack lies, as a rotation. */
const turned = (lie: Lie, out: THREE.Quaternion) => out.setFromEuler(E.set(lie.tip, lie.yaw, lie.nose, "YZX"));

/**
 * A sack goes up to his right shoulder (`k`: 0 to 1) and into the cart: his hands on it as far as they `hold` it, his body
 * the other way, his head out of its way.
 */
function shoulder(f: Figure, lie: Lie, k: number, hold: Record<Side, number>) {
  f.turn("Spine02", f.dir(0, 1, 0, AXIS), -0.35 * Math.sin(k * Math.PI));
  f.turn("Spine02", f.dir(0, 0, 1, AXIS), -0.12 * k - 0.16 * Math.sin(k * Math.PI));
  f.turn("Head", AXIS, -0.22 * k);
  turned(lie, Q);
  for (const [side, out] of HANDS) {
    if (hold[side] < 0.01) continue;
    GRIPS[side].getPoint(k, A).applyQuaternion(Q).add(B.set(lie.x, lie.y, lie.z));
    // a hand that lets go returns to where it hung
    A.lerp(f.at(`${side}Hand`, B), 1 - hold[side]);
    f.dir(out, -0.8, 0.1, POLE).lerp(f.at(`${side}ForeArm`, B).sub(f.at(`${side}Arm`, ELBOW)).normalize(), 1 - hold[side]);
    f.reach("Arm", side, A, POLE);
  }
}

/** She leans on the shaft of the wagon, her right hand on the wood, the other holding her coat shut. */
function leaning(f: Figure, hand: THREE.Vector3) {
  f.dir(0, 0, 1, AXIS);
  f.turn("Spine02", AXIS, 0.05);
  f.turn("Head", AXIS, -0.05);
  f.reach("Arm", "Right", hand, f.dir(-0.7, -1, -0.5, POLE));
  wrist(f, "Right", -2.7);
  f.reach("Arm", "Left", before(f, 0.02, 1.13, 0.2, B), f.dir(1, -0.8, -0.3, POLE));
}

/** The sacks that change hands: off the load, over the side board, on the road, on a shoulder, in the cart. */
function Sacks({ sim, takers }: { sim: SimRef; takers: Taker[] }) {
  const zak = useModel("zak");
  const ref = useRef<THREE.InstancedMesh>(null);
  const sack = useMemo(() => zak.getObjectByProperty("isMesh", true) as THREE.Mesh, [zak]);
  const spots = useMemo<Spot[]>(() => [], []);
  useContact(ref, spots);
  // the very sack that lay on the load
  useLayoutEffect(() => takers.forEach((_, i) => ref.current!.setColorAt(i, SLOTS[GIVEN[i]].tint)), [sack, takers]);
  useFrame(() => {
    takers.forEach((me, who) => {
      const g = sim.current.gifts.find((one) => one.who === who);
      const there = g && g.t > 0;
      spots[who] = [0, 0, 0, 0, 0];
      if (!there) return ref.current!.setMatrixAt(who, M.makeScale(0, 0, 0));
      const side = Math.sign(ROAD.askers[who].x);
      const k = fall(g);
      A.set(g.from.x + (g.x - g.from.x) * k, g.from.y * height(k), g.from.z + (g.z - g.from.z) * k);
      // it rolls over the board, and lies along the road
      R.setFromEuler(E.set(0, side * k * LIES, -side * k * 2 * Math.PI, "YZX"));
      const up = raised(me);
      // over his right shoulder, its length the way he goes; and from there into the cart
      if (up) turned(held(me, g, LIE), R), A.set(LIE.x, LIE.y, LIE.z).sub(B.set(0, HALF, 0).applyQuaternion(R));
      spots[who] = [g.x, g.z, 0.8, 1.15, 0.7 * k * k * (1 - Math.min(1, up * 3)), 0.4];
      ref.current!.setMatrixAt(who, M.compose(A, R, ONE));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[sack.geometry, sack.material, takers.length]} castShadow receiveShadow frustumCulled={false} />;
}

/** Someone at the roadside: looks round, walks up to the horse when the wagon comes, and asks. Who gets a sack takes it. */
function Asker({ sim, index, name, me, leader, dx = 0, dz = 0 }: { sim: SimRef; index: number; name: CrowdName; me: Taker; leader?: Taker; dx?: number; dz?: number }) {
  const fig = useFigure(name, 1, SUNLIT);
  useWalker(fig.root);
  const a = ROAD.askers[index];
  const look = useRef(0);
  const holds = useRef(0);
  const sack = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    const side = Math.sign(a.x);
    const asking = s.status === "ask" && s.asking === index;
    const driver = { x: s.x, z: s.z - 0.6 };
    const g = s.gifts.find((one) => one.who === index);
    // a new ride: back where they stood
    if (!g && (me.down || me.up)) Object.assign(me, taker(a.x + dx, a.z + dz));
    if (g && leader) goAhead(me, leader, dt);
    else if (g) take(me, g, driver, dt);
    else {
      const near = Math.abs(s.z - a.z) < 14;
      const to = asking ? { x: s.x + side * (BESIDE[index].x + Math.abs(dx) * 0.8), z: s.z + BESIDE[index].z + dz } : { x: a.x + dx, z: a.z + dz };
      walkTo(me, to, near ? driver : { x: me.x - side * 5, z: me.z - 9 }, PACE, dt);
    }
    if (!leader) people.askers[index] = me.x;
    fig.root.visible = s.z - a.z < 50 && s.z - a.z > -14;
    if (!fig.root.visible) return;
    fig.root.position.set(me.x, 0, me.z);
    fig.root.rotation.y = me.yaw;
    fig.begin();
    fig.clip(asking && dx === 0 && index === 0 ? "talk" : "look", clock.elapsedTime + index * 2 + dx * 3);
    fig.clip("walk", fig.steps("walk", me.gone), me.walk);
    holds.current += ((asking && index === 1 && me.walk < 0.5 ? 1 : 0) - holds.current) * (1 - Math.exp(-6 * dt));
    if (holds.current > 0.01) fig.blend(holds.current, (f) => leaning(f, sack.set(s.x + side * SHAFT.x, SHAFT.y, s.z + SHAFT.z)));
    if (!g || leader) return;
    const looks = index === 1 && me.down === 1 && g.t > TUNING.ride.gift.fall + LOOKS_UP;
    look.current += ((looks ? 1 : 0) - look.current) * (1 - Math.exp(-2 * dt));
    sack.set(g.x, 0, g.z);
    const down = me.down * me.down * (3 - 2 * me.down);
    fig.blend(down, (f) => bend(f, sack, index === 1, look.current));
    const [up, laid] = [raised(me), stowed(me)];
    if (!up || laid === 1) return;
    fig.root.updateMatrixWorld(true);
    // on his way one hand is enough; and they come off it as it lies down
    const hold = 1 - Math.max(0, laid - 0.6) / 0.4;
    shoulder(fig, held(me, g, LIE), up * (1 - laid), { Left: Math.min(hold, 1 - me.walk), Right: hold });
    if (laid) fig.turn("Spine02", fig.dir(1, 0, 0, AXIS), 0.5 * Math.sin(laid * Math.PI));
  });
  return <primitive object={fig.root} />;
}

/** A man and a girl from the city with an empty handcart, and a woman alone. */
export function Askers({ sim }: { sim: SimRef }) {
  const cart = useModel("handkar");
  useContact(cart, FEET.handkar!);
  useLayoutEffect(() => void (cart.getObjectByName("Lading")!.visible = false), [cart]);
  const [takers, girl] = useMemo(() => [ROAD.askers.map((a) => taker(a.x, a.z)), taker(ROAD.askers[0].x - 0.75, ROAD.askers[0].z + 0.5)] as const, []);
  const [man, woman] = takers;
  return (
    <>
      <Asker sim={sim} index={0} name="baret" me={man} />
      <Asker sim={sim} index={0} name="meisje" me={girl} leader={man} dx={-0.75} dz={0.5} />
      <Asker sim={sim} index={1} name="hoofddoek" me={woman} />
      <primitive object={cart} position={[CART.x, 0, CART.z]} rotation-y={CART.yaw} />
      <Sacks sim={sim} takers={takers} />
    </>
  );
}
