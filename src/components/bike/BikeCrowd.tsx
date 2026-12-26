"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { FEET, walks } from "@/components/canal/contact";
import { useContact, useWalker } from "@/components/canal/Contact";
import { cycle, PEDAL, pillion } from "@/components/canal/cycling";
import { useFigure, type AnyoneName, type Figure, type Side } from "@/components/canal/Figure";
import { useModel } from "@/components/canal/Kit";
import { kitBox } from "@/components/canal/kitBox";
import { rng } from "@/components/canal/layout";
import { MATERIALS } from "@/components/canal/materials";
import { room, STREET, type BikeSim } from "./sim";
import { HW } from "./street";

type SimRef = React.RefObject<BikeSim>;

/** People on the run along the pavements: alone with a suitcase, or with a child by the hand. */
interface Runner {
  who: AnyoneName;
  child?: AnyoneName;
  /** Metres a second. */
  speed: number;
  bag?: boolean;
  /** Away from the shelter, home or after someone. */
  back?: boolean;
}
const RUNNERS: Runner[] = [
  { who: "vrouw", child: "meisje", speed: 2.7 },
  { who: "heer", bag: true, speed: 3.3 },
  { who: "hoofddoek", child: "jongen", speed: 2.6 },
  { who: "winterjas", bag: true, speed: 3.6 },
  { who: "oma", speed: 1.5 },
  { who: "man", bag: true, speed: 3.4 },
  { who: "ambtenaar", speed: 3.9, back: true },
  { who: "baret", bag: true, speed: 2.2 },
  { who: "winterjas", child: "jongen", speed: 2.8 },
  { who: "vrouw", bag: true, speed: 3.1, back: true },
  { who: "heer", child: "meisje", speed: 2.9 },
  { who: "schipper", speed: 3.2, back: true },
];
/** Cyclists between them; one has someone on the luggage carrier. */
const CYCLISTS: { who: AnyoneName; behind?: AnyoneName; speed: number; back?: boolean }[] = [
  { who: "ambtenaar", behind: "hoofddoek", speed: 4.1 },
  { who: "baret", speed: 4.6, back: true },
  { who: "heer", behind: "jongen", speed: 3.8 },
];

/** Along the pavement, around the carts and crates that stand there. */
function lane(side: number, z: number, base: number, rider: { x: number; z: number }) {
  let x = room(side, z, base, 0.35);
  // and give way to the player: close to the houses, or into the street when the bicycle is on the pavement
  const at = rider.x * side;
  if (at > 2.6) x += ((at > 4 ? 3.2 : 5.15) - x) * THREE.MathUtils.smoothstep(7 - Math.abs(z - rider.z), 0, 2.5);
  return side * x;
}

/** Where someone is along the street; whoever is out of the picture starts again further on. */
function useRun(i: number, speed: number, back = false) {
  const r = useMemo(() => rng(977 * (i + 1)), [i]);
  const st = useRef({ x: 0, z: 0, yaw: back ? 0 : Math.PI, side: 1, base: 4.5, gone: 0, on: false });
  const fresh = (z: number) => {
    const s = st.current;
    s.side = r() < 0.5 ? -1 : 1;
    s.base = HW - 0.6 - r() * 0.65;
    s.z = z;
    s.x = s.side * s.base;
  };
  const step = (rider: BikeSim, dt: number) => {
    const s = st.current;
    if (!s.on) {
      s.on = true;
      fresh(rider.z + 6 - ((i * 37) % 80) - r() * 8);
    }
    s.z += (back ? 1 : -1) * speed * dt;
    if (!back && (s.z > rider.z + 15 || s.z < STREET.shelterZ + 4)) fresh(Math.max(rider.z - 62 - r() * 50, STREET.shelterZ + 12));
    if (back && (s.z > rider.z + 14 || s.z < rider.z - 130)) fresh(rider.z - 85 - r() * 30);
    const want = lane(s.side, s.z, s.base, rider);
    const before = s.x;
    s.x += (want - s.x) * (1 - Math.exp(-3 * dt));
    s.gone += speed * dt;
    s.yaw = Math.atan2((s.x - before) / Math.max(dt, 1e-3), (back ? 1 : -1) * speed);
    return s;
  };
  return { st, step };
}

const A = new THREE.Vector3();
const B = new THREE.Vector3();
const POLE = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const TURN = new THREE.Quaternion();
const ONE = new THREE.Vector3(1, 1, 1);

/** The arm that carries something hangs straight down. */
function carry(fig: Figure, side: Side) {
  const out = side === "Left" ? 1 : -1;
  fig.at(`${side}Arm`, A).addScaledVector(fig.dir(out * 0.22, -1, 0.05, B), 0.6);
  fig.reach("Arm", side, A, fig.dir(out * 0.4, 0, -1, POLE));
}

type Bags = React.RefObject<THREE.InstancedMesh | null>;
const NOWHERE = new THREE.Matrix4().makeScale(0, 0, 0);

function Adult({ sim, i, run, bags, slot }: { sim: SimRef; i: number; run: Runner; bags: Bags; slot: number }) {
  const fig = useFigure(run.who, 0.97 + (i % 4) * 0.02);
  useWalker(fig.root);
  const child = run.child;
  const { step } = useRun(i, run.speed, run.back);
  const kid = useRef<Figure>(null);
  useFrame((_, delta) => {
    const s = step(sim.current, Math.min(delta, 0.05));
    const seen = s.z < sim.current.z + 13 && s.z > sim.current.z - 90;
    fig.root.visible = seen;
    if (kid.current) kid.current.root.visible = seen;
    if (!seen) return void (slot >= 0 && bags.current?.setMatrixAt(slot, NOWHERE));
    const gait = run.speed > 2 ? "run" : "walk";
    const stretch = fig.stretch(gait, run.speed);
    fig.root.position.set(s.x, 0.14, s.z);
    fig.root.rotation.y = s.yaw;
    fig.begin();
    fig.clip(gait, fig.steps(gait, s.gone, stretch) + i, stretch);
    if (run.bag && bags.current) {
      carry(fig, "Right");
      fig.at("RightHand", A).y -= 0.27;
      TURN.setFromAxisAngle(UP, s.yaw + Math.sin(s.gone * 2.1) * 0.07);
      bags.current.setMatrixAt(slot, M.compose(A, TURN, ONE));
    }
    const k = kid.current;
    if (!k) return;
    // the child runs on the side of the houses, half a step behind, hand in hand
    const c = Math.cos(s.yaw), n = Math.sin(s.yaw), dx = s.side * Math.cos(s.yaw) > 0 ? 0.52 : -0.52;
    k.root.position.set(s.x + dx * c - 0.22 * n, 0.14, s.z - dx * n - 0.22 * c);
    k.root.rotation.y = s.yaw;
    k.begin();
    k.clip("run", k.steps("run", s.gone) + 0.3);
    fig.at("Hips", A).lerp(k.at("neck", B), 0.55);
    const mine: Side = dx > 0 ? "Left" : "Right";
    fig.reach("Arm", mine, A, fig.dir(dx > 0 ? 1 : -1, -0.4, -0.5, POLE));
    k.reach("Arm", mine === "Left" ? "Right" : "Left", fig.at(`${mine}Hand`, A), k.dir(dx > 0 ? -1 : 1, -0.4, -0.5, POLE));
  });
  return (
    <>
      <primitive object={fig.root} />
      {child && <Child who={child} into={kid} />}
    </>
  );
}
const M = new THREE.Matrix4();

function Child({ who, into, rides }: { who: AnyoneName; into: React.RefObject<Figure | null>; rides?: boolean }) {
  const fig = useFigure(who);
  useEffect(() => (rides ? undefined : walks(fig.root)), [rides, fig]);
  useEffect(() => {
    into.current = fig;
    return () => void (into.current = null);
  }, [fig, into]);
  return <primitive object={fig.root} />;
}

function Cyclist({ sim, i, ride }: { sim: SimRef; i: number; ride: (typeof CYCLISTS)[number] }) {
  const bike = useModel("fiets");
  const fig = useFigure(ride.who);
  const frame = useRef<THREE.Group>(null);
  const kid = useRef<Figure>(null);
  const { step } = useRun(i + 20, ride.speed, ride.back);
  useContact(frame, FEET.fiets!);
  useFrame((_, delta) => {
    const g = frame.current!;
    const s = step(sim.current, Math.min(delta, 0.05));
    g.visible = s.z < sim.current.z + 13 && s.z > sim.current.z - 90;
    if (!g.visible) return;
    g.position.set(s.x, 0.14, s.z);
    g.rotation.set(0, s.yaw - Math.PI, Math.sin(s.gone * 1.1) * 0.02);
    cycle(fig, g, s.gone * PEDAL, 0.62);
    if (kid.current) pillion(kid.current, g);
  });
  return (
    <group ref={frame}>
      <primitive object={bike} />
      <group rotation-y={Math.PI}>
        <primitive object={fig.root} />
        {ride.behind && <Child who={ride.behind} into={kid} rides />}
      </group>
    </group>
  );
}

/** A cardboard suitcase with two straps and a handle. */
function useSuitcase() {
  const g = useMemo(() => {
    const parts = [kitBox(0.17, 0.36, 0.56, "#5d4632", "wood"), kitBox(0.05, 0.03, 0.14, "#2b211a", "cloth").translate(0, 0.21, 0)];
    for (const z of [-0.17, 0.17]) parts.push(kitBox(0.18, 0.37, 0.035, "#2f241b", "cloth").translate(0, 0, z));
    return mergeGeometries(parts)!;
  }, []);
  useEffect(() => () => g.dispose(), [g]);
  return g;
}

/** The street full of people: runners with luggage and children, and cyclists. Pure scenery. */
export function BikeCrowd({ sim }: { sim: SimRef }) {
  const suitcase = useSuitcase();
  const bags = useRef<THREE.InstancedMesh>(null);
  const slots = useMemo(() => RUNNERS.map((r, i) => (r.bag ? RUNNERS.slice(0, i).filter((q) => q.bag).length : -1)), []);
  useFrame(() => void (bags.current && (bags.current.instanceMatrix.needsUpdate = true)));
  return (
    <>
      {RUNNERS.map((run, i) => (
        <Adult key={i} sim={sim} i={i} run={run} bags={bags} slot={slots[i]} />
      ))}
      {CYCLISTS.map((ride, i) => (
        <Cyclist key={i} sim={sim} i={i} ride={ride} />
      ))}
      <instancedMesh ref={bags} args={[suitcase, MATERIALS.flat, RUNNERS.filter((r) => r.bag).length]} frustumCulled={false} castShadow />
    </>
  );
}
