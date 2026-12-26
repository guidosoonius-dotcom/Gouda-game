"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePanniers } from "@/components/canal/cycling";
import { FEET } from "@/components/canal/contact";
import { useContact, useWalker } from "@/components/canal/Contact";
import { useFigure, type CrowdName, type Figure } from "@/components/canal/Figure";
import { Instanced, Model, place, useModel } from "@/components/canal/Kit";
import { MATERIALS } from "@/components/canal/materials";
import { Things } from "@/components/canal/Things";
import { WALK } from "./land";
import { ROAD, type RideSim } from "./sim";

type SimRef = React.RefObject<RideSim>;

/**
 * The hunger winter on the road: people from the cities on their way out to the farms with something to
 * trade, and home again with what they got. They keep to the verge, so they are never in the way.
 */
interface Passer {
  who: CrowdName;
  x: number;
  z: number;
  /** -1: the same way as the cart, toward Gouda. */
  way: 1 | -1;
  /** Metres a second. */
  speed: number;
  /** Walks no further than this: there he stands and looks around (someone dawdling on the box would otherwise
   *  meet him in the reeds beside the bridge, or in the middle of the woman who asks for a sack). */
  to?: number;
  with?: "bicycle" | "sack" | "cart";
}
const PASSERS: Passer[] = [
  { who: "winterjas", x: -3.75, z: -24, way: 1, speed: 1.05, with: "bicycle" },
  { who: "schipper", x: 4.0, z: -38, way: -1, speed: 0.95, with: "sack", to: -156 },
  { who: "oma", x: -3.9, z: -56, way: 1, speed: 0.75 },
  { who: "hoofddoek", x: -3.75, z: -109, way: -1, speed: 0.9, with: "bicycle", to: -180 },
  { who: "schipper", x: -4.0, z: -138, way: 1, speed: 0.95, with: "cart" },
  { who: "winterjas", x: 4.0, z: -140, way: -1, speed: 1.0, with: "sack", to: -166 },
];
/** Faces and hands were painted for softer light than a winter sun gives. */
export const SUNLIT = "#b7aa9d";
/** In town: a queue on the left pavement, in front of a shop (people who only wait and look). */
const QUEUE: { who: CrowdName; z: number; turn: number }[] = [
  { who: "oma", z: -224.2, turn: 0.2 },
  { who: "hoofddoek", z: -225.3, turn: -0.15 },
  { who: "winterjas", z: -226.5, turn: 0.35 },
  { who: "schipper", z: -227.6, turn: 0 },
];
const SEEN = { ahead: 48, behind: 13 };

const HAND = new THREE.Vector3();
const POLE = new THREE.Vector3();
const AXIS = new THREE.Vector3();

/** Walking next to a bicycle: one hand on the near grip, the other at their side. */
function lead(fig: Figure, bike: THREE.Object3D) {
  bike.updateWorldMatrix(true, false);
  fig.reach("Arm", "Right", bike.localToWorld(HAND.set(-0.27, 1.145, 0.04)), fig.dir(-0.6, -1, -0.4, POLE));
  fig.turn("RightHand", fig.dir(1, 0, 0, POLE), 0.95);
  fig.reach("Arm", "Left", fig.at("LeftArm", HAND).addScaledVector(fig.dir(0.2, -1, 0.12, POLE), 0.62), fig.dir(0.5, 0, -1, POLE));
}

/** A sack over the shoulder: bent under it, both hands holding on. */
function shoulder(fig: Figure) {
  fig.dir(1, 0, 0, AXIS);
  fig.turn("Spine02", AXIS, 0.3);
  fig.turn("Spine", AXIS, 0.16);
  fig.turn("Head", AXIS, -0.3);
  for (const side of ["Left", "Right"] as const) {
    const out = side === "Left" ? 1 : -1;
    fig.reach("Arm", side, fig.at(`${side}Arm`, HAND).addScaledVector(fig.dir(-out * 0.15, 0.25, 0.6, POLE), 0.24), fig.dir(out * 0.8, -1, 0.1, POLE));
  }
}

/** Behind a handcart, both hands on its shafts. */
function push(fig: Figure, cart: THREE.Object3D) {
  cart.updateWorldMatrix(true, false);
  for (const side of ["Left", "Right"] as const) {
    const out = side === "Left" ? 1 : -1;
    fig.reach("Arm", side, cart.localToWorld(HAND.set(-out * 0.45, 0.95, 1.82)), fig.dir(out * 0.7, -1, -0.3, POLE));
  }
}

function Bicycle({ into }: { into: React.RefObject<THREE.Group | null> }) {
  const bike = useModel("fiets");
  const bags = usePanniers();
  useContact(into, FEET.fiets!);
  return (
    <group ref={into}>
      <primitive object={bike} />
      <mesh geometry={bags} material={MATERIALS.flat} castShadow />
    </group>
  );
}

function Walker({ sim, p, i }: { sim: SimRef; p: Passer; i: number }) {
  const fig = useFigure(p.who, 0.97 + (i % 3) * 0.025, SUNLIT);
  useWalker(fig.root);
  const sack = useModel("zak");
  const group = useRef<THREE.Group>(null);
  const prop = useRef<THREE.Group>(null);
  const gone = useRef(0);
  const off = useRef(0);
  useFrame(({ clock }, delta) => {
    const g = group.current!;
    const s = sim.current;
    const z = p.z + p.way * gone.current;
    const ahead = s.z - z;
    g.visible = ahead < SEEN.ahead && ahead > -SEEN.behind;
    if (!g.visible) return;
    const dt = Math.min(delta, 0.05);
    const left = p.to === undefined ? Infinity : Math.max(0, Math.abs(p.to - p.z) - gone.current);
    // they set off with the wagon, and walk on while it stands waiting
    off.current += ((s.status === "ready" ? 0 : 1) - off.current) * (1 - Math.exp(-4 * dt));
    const pace = Math.min(1, left / 1.2) * off.current;
    gone.current += p.speed * pace * dt;
    const still = 1 - THREE.MathUtils.smoothstep(pace, 0.05, 0.6);
    g.position.set(p.x + Math.sin(gone.current * 0.35 + i) * 0.12, 0, z);
    g.rotation.y = p.way < 0 ? Math.PI : 0;
    g.updateMatrixWorld(true);
    fig.begin();
    fig.clip("walk", fig.steps("walk", gone.current) + i * 0.3);
    fig.clip("look", clock.elapsedTime + i * 2.7, still);
    if (p.with === "bicycle") lead(fig, prop.current!);
    if (p.with === "cart") push(fig, prop.current!);
    if (p.with === "sack") {
      shoulder(fig);
      // it lies across the shoulders and rides along with them
      g.worldToLocal(fig.at("neck", HAND));
      prop.current!.position.copy(HAND).add(POLE.set(0, -0.02, -0.17));
      prop.current!.rotation.set(0.5, 0, 0.12);
    }
  });
  return (
    <group ref={group}>
      <primitive object={fig.root} />
      {/* models point toward -Z, people walk toward +Z */}
      {p.with === "bicycle" && (
        <group position={[-0.5, 0, 0.34]} rotation-y={Math.PI}>
          <Bicycle into={prop} />
        </group>
      )}
      {p.with === "cart" && (
        <group position={[0, 0, 2.2]} rotation-y={Math.PI}>
          <group ref={prop}>
            <Model name="handkar" />
          </group>
        </group>
      )}
      {p.with === "sack" && (
        <group ref={prop} scale={0.82}>
          <primitive object={sack} />
        </group>
      )}
    </group>
  );
}

/** Someone waiting: looks round, shifts from one leg to the other, follows the cart with the whole body. */
function Waiting({ sim, who, x, z, turn, i }: { sim: SimRef; who: CrowdName; x: number; z: number; turn: number; i: number }) {
  const fig = useFigure(who, 1, SUNLIT);
  useWalker(fig.root);
  const yaw = useRef(Math.PI + turn);
  useFrame(({ clock }, delta) => {
    const s = sim.current;
    fig.root.visible = s.z - z < SEEN.ahead && s.z - z > -SEEN.behind;
    if (!fig.root.visible) return;
    const near = Math.abs(s.z - 3 - z) < 9;
    const want = near ? Math.atan2(s.x - x, s.z - 2 - z) + turn * 0.5 : Math.PI + turn;
    yaw.current += (want - yaw.current) * (1 - Math.exp(-2 * Math.min(delta, 0.05)));
    fig.root.position.set(x, WALK.high, z);
    fig.root.rotation.y = yaw.current;
    fig.begin();
    fig.clip("look", clock.elapsedTime + i * 2.7);
  });
  return <primitive object={fig.root} />;
}

/** Barges tied up along the Gouwe, frozen in all winter, and a rowing boat. */
function Moored() {
  const at = useMemo(() => [place(-ROAD.halfWidth - 5.0, -0.34, -97, { yaw: 0.03, s: 0.86 }), place(-ROAD.halfWidth - 5.1, -0.34, -159, { yaw: Math.PI + 0.02, s: 0.86 })], []);
  return <Things name="tjalk" placements={at} />;
}

/** Loose things in front of the houses. */
function Stuff() {
  const carts = useMemo(() => [place(-ROAD.halfWidth - 1.25, WALK.high, -243, { yaw: 0.1 })], []);
  return <Instanced name="handkar" placements={carts} />;
}

export function RidePassers({ sim }: { sim: SimRef }) {
  return (
    <>
      {PASSERS.map((p, i) => (
        <Walker key={i} sim={sim} p={p} i={i} />
      ))}
      {QUEUE.map((q, i) => (
        <Waiting key={i} sim={sim} who={q.who} x={-ROAD.halfWidth - 1.0} z={q.z} turn={q.turn} i={i} />
      ))}
      <Moored />
      <Stuff />
    </>
  );
}
