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
import { MATERIALS } from "@/components/canal/materials";
import { createCrowd, GOERS, stepCrowd, type Walker } from "./crowd";
import type { BikeSim } from "./sim";
import { groundAt } from "./street";

type SimRef = React.RefObject<BikeSim>;
type CrowdRef = React.RefObject<Walker[]>;

/** Moves everybody, once a picture and before they are drawn; a new attempt starts with a fresh street. */
function Mover({ sim, crowd }: { sim: SimRef; crowd: CrowdRef }) {
  const game = useRef(sim.current);
  useFrame((_, delta) => {
    if (game.current !== sim.current) (game.current = sim.current), (crowd.current = createCrowd());
    stepCrowd(crowd.current, sim.current, Math.min(delta, 0.05));
  });
  return null;
}
const inSight = (w: Walker, s: BikeSim) => w.on && w.z < s.z + 13 && w.z > s.z - 90;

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

function Adult({ sim, crowd, i, bags, slot }: { sim: SimRef; crowd: CrowdRef; i: number; bags: Bags; slot: number }) {
  const goer = GOERS[i];
  const fig = useFigure(goer.who, 0.97 + (i % 4) * 0.02);
  useWalker(fig.root);
  const child = goer.child;
  const kid = useRef<Figure>(null);
  useFrame(() => {
    const w = crowd.current[i];
    const seen = inSight(w, sim.current);
    fig.root.visible = seen;
    if (kid.current) kid.current.root.visible = seen;
    if (!seen) return void (slot >= 0 && bags.current?.setMatrixAt(slot, NOWHERE));
    const gait = goer.speed > 2 ? "run" : "walk";
    const stretch = fig.stretch(gait, goer.speed);
    fig.root.position.set(w.x, w.y, w.z);
    fig.root.rotation.y = w.yaw;
    fig.begin();
    fig.clip(gait, fig.steps(gait, w.gone, stretch) + i, stretch);
    if (goer.bag && bags.current) {
      carry(fig, "Right");
      fig.at("RightHand", A).y -= 0.27;
      TURN.setFromAxisAngle(UP, w.yaw + Math.sin(w.gone * 2.1) * 0.07);
      bags.current.setMatrixAt(slot, M.compose(A, TURN, ONE));
    }
    const k = kid.current;
    if (!k) return;
    // the child runs on the side of the houses, half a step behind, hand in hand
    const c = Math.cos(w.yaw), n = Math.sin(w.yaw), dx = w.side * (goer.back ? 0.52 : -0.52);
    k.root.position.set(w.x + dx * c - 0.22 * n, w.y, w.z - dx * n - 0.22 * c);
    k.root.rotation.y = w.yaw;
    k.begin();
    k.clip("run", k.steps("run", w.gone) + 0.3);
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

function Cyclist({ sim, crowd, i }: { sim: SimRef; crowd: CrowdRef; i: number }) {
  const { who, behind } = GOERS[i];
  const bike = useModel("fiets");
  const fig = useFigure(who);
  const frame = useRef<THREE.Group>(null);
  const kid = useRef<Figure>(null);
  useContact(frame, FEET.fiets!);
  useFrame(() => {
    const g = frame.current!;
    const w = crowd.current[i];
    g.visible = inSight(w, sim.current);
    if (!g.visible) return;
    g.position.set(w.x, groundAt(w.x), w.z);
    g.rotation.set(0, w.yaw - Math.PI, Math.sin(w.gone * 1.1) * 0.02);
    cycle(fig, g, w.gone * PEDAL, 0.62);
    if (kid.current) pillion(kid.current, g);
  });
  return (
    <group ref={frame}>
      <primitive object={bike} />
      <group rotation-y={Math.PI}>
        <primitive object={fig.root} />
        {behind && <Child who={behind} into={kid} rides />}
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
  const crowd = useRef<Walker[]>(null!);
  crowd.current ??= createCrowd();
  const bags = useRef<THREE.InstancedMesh>(null);
  const slots = useMemo(() => GOERS.map((r, i) => (r.bag ? GOERS.slice(0, i).filter((q) => q.bag).length : -1)), []);
  useFrame(() => void (bags.current && (bags.current.instanceMatrix.needsUpdate = true)));
  return (
    <>
      <Mover sim={sim} crowd={crowd} />
      {GOERS.map((g, i) => (g.rides ? <Cyclist key={i} sim={sim} crowd={crowd} i={i} /> : <Adult key={i} sim={sim} crowd={crowd} i={i} bags={bags} slot={slots[i]} />))}
      <instancedMesh ref={bags} args={[suitcase, MATERIALS.flat, GOERS.filter((r) => r.bag).length]} frustumCulled={false} castShadow />
    </>
  );
}
