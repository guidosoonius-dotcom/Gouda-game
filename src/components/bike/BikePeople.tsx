"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { kitBox } from "@/components/canal/kitBox";
import { useWalker } from "@/components/canal/Contact";
import { barAt } from "@/components/canal/cycling";
import { useFigure, type AnyoneName, type Figure } from "@/components/canal/Figure";
import { MATERIALS } from "@/components/canal/materials";
import { beckon, cower, crouch, dig, duck, halt, stand } from "@/components/canal/poses";
import { rng } from "@/components/canal/layout";
import { stirs } from "./arrive";
import type { Actor, Doing } from "./cast";
import { PEOPLE } from "./folk";
import type { Stage } from "./stage";

type StageRef = React.RefObject<Stage>;

/** After a blast the young ones and grandmother squat with their arms over their heads; the others lie flat. */
const SQUATS: AnyoneName[] = ["oma", "meisje", "jongen", "hoofddoek"];
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

export const createLegs = (from = 0) => ({ gone: 0, walked: from * 0.9, ran: from * 0.3, walk: 0, run: 0 });
/** Legs that go with how far and how fast somebody goes. Gives back how much of them stands still, 0 to 1. */
export function stride(fig: Figure, l: ReturnType<typeof createLegs>, b: { gone: number; pace: number }, walking: boolean, dt: number) {
  const went = Math.max(0, b.gone - l.gone);
  l.gone = b.gone;
  // short legs run where long ones still walk
  l.run += ((b.pace > 1.9 ? 1 : 0) - l.run) * ease(6, dt);
  l.walk += ((walking ? 1 : 0) - l.walk) * ease(8, dt);
  const walk = fig.stretch("walk", b.pace);
  const run = fig.stretch("run", b.pace);
  if (went < 2) (l.walked += fig.steps("walk", went, walk)), (l.ran += fig.steps("run", went, run));
  fig.begin();
  fig.clip("walk", l.walked, l.walk * (1 - l.run) * walk);
  fig.clip("run", l.ran, l.walk * l.run * run);
  return 1 - l.walk;
}

/** One of the townspeople: stands dazed, walks behind the bicycle, or throws themselves down after a blast. */
function Person({ stage, i }: { stage: StageRef; i: number }) {
  const who = PEOPLE.flat()[i];
  const fig = useFigure(who);
  useWalker(fig.root);
  const legs = useRef(createLegs(i % 3));
  const low = useRef({ cower: 0, flat: 0 });
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = stage.current.folk[i];
    fig.root.visible = p.on;
    if (!p.on) return;
    const a = low.current;
    const down = p.scared && !p.walking ? 1 : 0;
    if (SQUATS.includes(who)) a.cower += (down - a.cower) * ease(8, dt);
    else a.flat += (down - a.flat) * ease(8, dt);
    fig.root.position.set(p.x, p.y + a.flat * 0.13, p.z);
    fig.root.rotation.set(a.flat * 1.55, p.yaw, 0, "YXZ");
    const still = stride(fig, legs.current, p, p.walking, dt);
    fig.blend(still * (1 - a.cower) * (1 - a.flat), stand);
    fig.blend(still * a.cower, cower);
    fig.blend(still * a.flat, duck);
  });
  return <primitive object={fig.root} />;
}

/** What the two of the question do besides walking, each as far as it has come (0 to 1). */
const AT_WORK: Doing[] = ["crouch", "stop", "hold", "dig", "wave"];
const HAND = new THREE.Vector3();
const POLE = new THREE.Vector3();

function useActor(fig: Figure, stage: StageRef, who: "man" | "gerrit") {
  useWalker(fig.root);
  const legs = useRef(createLegs());
  const work = useRef<Record<string, number>>({});
  useFrame(({ clock }, delta) => {
    const st = stage.current;
    const a: Actor = st[who];
    const you = st.riders[0];
    const dt = Math.min(delta, 0.05);
    fig.root.visible = a.on && a.z < you.z + 14 && a.z > you.z - 95;
    if (!fig.root.visible) return;
    const t = clock.elapsedTime;
    fig.root.position.set(a.x, a.y, a.z);
    fig.root.rotation.y = a.yaw;
    fig.blend(stride(fig, legs.current, a, a.pace > 0.3, dt), stand);
    for (const what of AT_WORK) {
      const k = (work.current[what] = (work.current[what] ?? 0) + ((a.doing === what ? 1 : 0) - (work.current[what] ?? 0)) * ease(7, dt));
      if (k < 0.01) continue;
      if (what === "crouch") fig.blend(k, crouch);
      else if (what === "stop") fig.blend(k, (f) => halt(f, t));
      else if (what === "dig") fig.blend(k, (f) => dig(f, t, 1 - stirs(st.end)));
      else if (what === "wave") fig.blend(k, (f) => (stand(f), beckon(f, t, "Left")));
      else
        // both hands on your handlebars
        fig.blend(k, (f) => {
          stand(f);
          f.turn("Spine02", f.dir(1, 0, 0, POLE), 0.3);
          for (const side of ["Left", "Right"] as const) f.reach("Arm", side, barAt(you, side === "Left" ? 1 : -1, HAND), f.dir(side === "Left" ? 1 : -1, -0.8, -0.3, POLE));
        });
    }
  });
}

/** The man of the collapsed house, grey with dust. */
function Man({ stage }: { stage: StageRef }) {
  const fig = useFigure("schipper", 1, "#c3b8a6");
  useActor(fig, stage, "man");
  return <primitive object={fig.root} />;
}

/** Hangs something on a bone, put where it belongs on somebody standing in the rest pose (metres, feet at 0, facing +Z). */
function wear(fig: Figure, bone: string, thing: THREE.Object3D) {
  const b = fig.bone[bone];
  const at = new THREE.Matrix4().compose(thing.position, thing.quaternion, thing.scale);
  fig.begin();
  const [p, q] = [fig.root.position.clone(), fig.root.quaternion.clone()];
  fig.root.position.set(0, 0, 0);
  fig.root.quaternion.identity();
  fig.root.updateMatrixWorld(true);
  at.premultiply(b.matrixWorld.clone().invert());
  at.decompose(thing.position, thing.quaternion, thing.scale);
  fig.root.position.copy(p);
  fig.root.quaternion.copy(q);
  b.add(thing);
}

/** A warden's helmet: a round shell with a narrow brim, light so it can be seen in the dark. */
function helmet() {
  const profile = [[0.0, 0.135], [0.06, 0.128], [0.102, 0.098], [0.122, 0.05], [0.128, 0.0], [0.152, -0.022], [0.15, -0.028], [0.122, -0.008]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(profile.reverse(), 18);
  g.scale(1, 1, 1.13);
  return paint(g, "#b9b7ac");
}
function band() {
  return paint(new THREE.CylinderGeometry(0.086, 0.083, 0.1, 14, 1, true), "#e8e3d4");
}
function paint(g: THREE.BufferGeometry, color: string) {
  const c = new THREE.Color(color);
  const n = g.attributes.position.count;
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(colors, i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return g;
}

/** Gerrit of the air raid wardens: a helmet and a white band round his arm. */
function Gerrit({ stage }: { stage: StageRef }) {
  const fig = useFigure("winterjas", 1.04, "#a7a9b4");
  const gear = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide });
    const make = (g: THREE.BufferGeometry) => Object.assign(new THREE.Mesh(g, m), { castShadow: true });
    return { m, hat: make(helmet()), band: make(band()) };
  }, []);
  useEffect(() => {
    fig.begin();
    fig.root.updateMatrixWorld(true);
    const { hat, band: cuff } = gear;
    const base = fig.root.getWorldPosition(new THREE.Vector3());
    const head = fig.at("Head").sub(base);
    hat.position.set(head.x, head.y + 0.125, head.z + 0.038);
    hat.rotation.set(-0.1, 0, 0);
    hat.scale.set(1.12, 1.12, 1.2);
    wear(fig, "Head", hat);
    // halfway the upper arm, square to it
    const from = fig.at("LeftArm").sub(base);
    const to = fig.at("LeftForeArm").sub(base);
    cuff.position.copy(from).lerp(to, 0.55);
    cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
    cuff.scale.setScalar(1);
    wear(fig, "LeftArm", cuff);
    return () => void (hat.removeFromParent(), cuff.removeFromParent());
  }, [fig, gear]);
  useEffect(() => () => (gear.hat.geometry.dispose(), gear.band.geometry.dispose(), gear.m.dispose()), [gear]);
  useActor(fig, stage, "gerrit");
  return <primitive object={fig.root} />;
}

/** The planks on the edge of the heap where you dig; at the end one of them moves. */
export function Planks({ stage }: { stage: StageRef }) {
  const g = useMemo(() => {
    const r = rng(77);
    const parts = Array.from({ length: 4 }, (_, i) => {
      const b = kitBox(0.2 + r() * 0.06, 0.035, 1.5 + r() * 0.5, ["#5d4a38", "#6c5741", "#4e3d2f", "#64513f"][i], "wood");
      return b.rotateY((i - 1.5) * 0.16 + (r() - 0.5) * 0.1).translate((i - 1.5) * 0.2, i * 0.028, (r() - 0.5) * 0.3);
    });
    return mergeGeometries(parts)!;
  }, []);
  useEffect(() => () => g.dispose(), [g]);
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const k = stirs(stage.current.end);
    const o = ref.current!;
    o.visible = stage.current.riders[0].z < -95;
    // up, and a little up again, as if somebody pushes from below
    const push = k * (0.75 + 0.25 * Math.sin(clock.elapsedTime * 3.1));
    o.rotation.set(-0.16 - 0.11 * push, 1.35, 0.2 + 0.03 * push);
  });
  return (
    <group ref={ref} position={[-4.62, 0.36, -130.35]}>
      <mesh geometry={g} material={MATERIALS.flat} castShadow receiveShadow />
    </group>
  );
}

/** Everybody you meet in the street. */
export function BikePeople({ stage }: { stage: StageRef }) {
  return (
    <>
      {PEOPLE.flat().map((_, i) => <Person key={i} stage={stage} i={i} />)}
      <Man stage={stage} />
      <Gerrit stage={stage} />
      <Planks stage={stage} />
    </>
  );
}
