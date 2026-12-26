"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Spot } from "@/components/canal/contact";
import { useContact, useWalker } from "@/components/canal/Contact";
import { useFigure } from "@/components/canal/Figure";
import { place, useModel } from "@/components/canal/Kit";
import { rng } from "@/components/canal/layout";
import { stand } from "@/components/canal/poses";
import { HW, level, TOWN } from "./land";
import { people } from "./closeUp";
import { carryOff, ROAD, type RideSim } from "./sim";

type SimRef = React.RefObject<RideSim>;

/** Where he stands guard: on the pavement, beside the post of the barrier. */
const GUARD = { x: HW + 0.75, z: ROAD.barrierZ - 2.4 };
/** Where he goes to meet a wagon that still has to be checked: beside the road, before the barrier. */
const MEET = { x: HW + 0.4, z: ROAD.barrierZ + 2.4 };
/** Counting, he walks along the sacks: how far from the middle of the wagon, and from where to where behind its front axle (m). */
const LOAD = { x: 1.8, from: 0.4, to: 2.4 };
/** How fast he walks (m/s): to the wagon, along the sacks, and back to his post. */
const PACE = { there: 2.1, along: 0.75, back: 1.45 };
/** Seconds that he touches his helmet, or points at what has to stay. */
const SIGN = 1.8;
/** From how far he holds up his hand for a wagon that still has to be checked (m). */
const HALT = 26;
/** Out of the way of the wheels: at least this far from the middle of a wagon that drives off (m). */
const CLEAR = 1.55;

const UP = new THREE.Vector3(0, 1, 0);
const AIM = new THREE.Vector3();
const HAND = new THREE.Vector3();
const TO = new THREE.Vector3();
const POLE = new THREE.Vector3();
const round = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * The soldier at the barrier. When the wagon comes he puts up his hand and steps forward, then he walks up to it and
 * along the sacks, counting them one by one with his finger. Is it right, then he touches his helmet; is it not, then he points at the sacks
 * that stay here. Then the barrier goes up and he walks back to his post.
 */
export function Soldier({ sim, barrier }: { sim: SimRef; barrier: React.RefObject<THREE.Group | null> }) {
  const fig = useFigure("soldaat");
  useWalker(fig.root);
  const st = useRef({ ...GUARD, yaw: 0, pace: 0, walked: 0, walk: 0, along: 0, counted: false, sign: 0, look: 0, count: 0, hail: 0, halt: 0, lift: 0 });
  useFrame(({ clock }, delta) => {
    const s = sim.current;
    const me = st.current;
    const dt = Math.min(delta, 0.05);
    const ease = (k: number) => 1 - Math.exp(-k * dt);
    me.lift += ((s.checked ? 1 : 0) - me.lift) * ease(1.6);
    if (barrier.current) barrier.current.rotation.z = me.lift * 1.35;
    fig.root.visible = s.z - GUARD.z < 62 && s.z - GUARD.z > -24;

    const counting = s.status === "control";
    if (counting) me.counted = true;
    else if (me.counted) (me.counted = false), (me.sign = SIGN);
    me.sign = Math.max(0, me.sign - dt);
    if (!counting && !me.sign) me.along = 0;

    // up to the wagon, along the load from the first sack, a moment beside it, and back
    const halt = !s.checked && !counting && s.z - me.z < HALT;
    const post = halt ? MEET : GUARD;
    const [gx, gz] = counting ? [s.x + LOAD.x, s.z + LOAD.from + me.along] : me.sign ? [me.x, me.z] : [post.x, post.z];
    const far = Math.hypot(gx - me.x, gz - me.z);
    if (counting && far < 0.06) me.along = Math.min(LOAD.to - LOAD.from, me.along + PACE.along * dt);
    people.along = me.along;
    const step = Math.min(far, (counting ? (me.along ? PACE.along * 1.3 : PACE.there) : PACE.back) * dt);
    const was = { x: me.x, z: me.z };
    if (far > 1e-4) (me.x += ((gx - me.x) / far) * step), (me.z += ((gz - me.z) / far) * step);
    if (Math.abs(me.z - s.z - 1) < 4) me.x = Math.max(me.x, s.x + CLEAR);
    Object.assign(people.guard, { x: me.x, z: me.z });
    const went = Math.hypot(me.x - was.x, me.z - was.z);
    me.pace += (went / Math.max(dt, 1e-3) - me.pace) * ease(8);
    const stretch = fig.stretch("walk", me.pace);
    me.walked += fig.steps("walk", went, stretch);
    const going = went > 0.15 * dt;
    me.walk += ((going ? 1 : 0) - me.walk) * ease(8);

    // what he looks at: the sacks, whoever holds the reins, or what comes down the road; and once it is past, the road again
    const past = !counting && !me.sign && s.z < me.z - 9;
    if (counting) AIM.set(s.x, 0, s.z + 0.6 + me.along);
    else if (me.sign && s.outcome !== "klopt") AIM.set(s.x, 0, s.z + 1.6);
    else if (past) AIM.set(0, 0, me.z + 12);
    else AIM.set(s.x, 0, s.z - 0.4);
    const eye = Math.atan2(AIM.x - me.x, AIM.z - me.z);
    me.yaw += round((going ? Math.atan2(me.x - was.x, me.z - was.z) : eye) - me.yaw) * ease(5);
    me.look += (THREE.MathUtils.clamp(round(eye - me.yaw), -1.15, 1.15) - me.look) * ease(6);
    if (!fig.root.visible) return;

    fig.root.position.set(me.x, level(me.x, me.z), me.z);
    fig.root.rotation.y = me.yaw;
    fig.begin();
    stand(fig);
    fig.clip("walk", me.walked, me.walk * stretch);
    fig.turn("Spine", fig.dir(1, 0, 0, TO), 0.02 * Math.sin(clock.elapsedTime * 1.3));
    fig.turn("Spine02", UP, me.look * 0.3);
    fig.turn("Head", UP, me.look * 0.6);
    // the right hand: up to stop the wagon; from sack to sack; afterwards to the helmet, or pointing at what stays
    me.halt += ((halt ? 1 : 0) - me.halt) * ease(5);
    me.count += ((counting && me.along > 0 ? 1 : 0) - me.count) * ease(7);
    me.hail += ((me.sign > 0.45 && me.sign < SIGN - 0.15 ? 1 : 0) - me.hail) * ease(9);
    const salute = s.outcome === "klopt" && !counting ? me.hail : 0;
    if (Math.max(me.halt, me.count, me.hail) < 0.01) return;
    fig.at("RightHand", HAND).lerp(fig.at("RightArm", TO).add(fig.dir(-0.22, 0.9, 0.34, POLE).multiplyScalar(0.47)), me.halt);
    TO.set(AIM.x - me.x, 0, AIM.z - me.z).normalize().multiplyScalar(0.5);
    TO.y = counting ? 0.02 + 0.07 * Math.sin(clock.elapsedTime * 8.5) : -0.1;
    HAND.lerp(TO.add(fig.at("RightArm", POLE)), Math.max(me.count, me.hail - salute));
    HAND.lerp(fig.at("Head", TO).add(fig.dir(-0.285, 0.04, 0.07, POLE).multiplyScalar(0.296)), salute);
    fig.reach("Arm", "Right", HAND, fig.dir(-1, 0.55 * salute - 0.7, 0.2 * salute, POLE));
  });
  return <primitive object={fig.root} />;
}

/** Beside his hut: six sacks on the ground, four on those, two on top. */
const PILE = (() => {
  const r = rng(12);
  return Array.from({ length: 12 }, (_, i) => {
    const layer = i < 6 ? 0 : i < 10 ? 1 : 2;
    const k = i - [0, 6, 10][layer];
    const at = { x: HW + 1.85 + (k % 2) * 0.95 + (r() - 0.5) * 0.08, z: TOWN + 0.5 + layer * 0.24 + Math.floor(k / 2) * 0.5 };
    const tone = 0.7 + r() * 0.26;
    return { ...at, m: place(at.x, layer * 0.255, at.z, { yaw: (r() - 0.5) * 0.25 + (r() < 0.4 ? Math.PI : 0) }), tint: new THREE.Color(tone, tone * 0.82, tone * 0.77), low: layer === 0 };
  });
})();

/** What the soldier kept lies there from then on, sack by sack. */
export function Kept({ sim }: { sim: SimRef }) {
  const zak = useModel("zak");
  const ref = useRef<THREE.InstancedMesh>(null);
  const spots = useMemo<Spot[]>(() => [], []);
  const sack = useMemo(() => zak.getObjectByProperty("isMesh", true) as THREE.Mesh, [zak]);
  useContact(ref, spots);
  useLayoutEffect(() => {
    PILE.forEach((p, i) => (ref.current!.setMatrixAt(i, p.m), ref.current!.setColorAt(i, p.tint)));
    ref.current!.instanceMatrix.needsUpdate = true;
    ref.current!.count = 0;
  }, [sack]);
  useFrame((_, delta) => {
    const count = Math.min(PILE.length, carryOff(sim.current, Math.min(delta, 0.05)));
    ref.current!.visible = count > 0;
    if (count === ref.current!.count) return;
    ref.current!.count = count;
    spots.length = 0;
    for (const p of PILE.slice(0, count)) if (p.low) spots.push([p.x, p.z, 1.15, 0.78, 0.7, 0.4]);
  });
  return <instancedMesh ref={ref} args={[sack.geometry, sack.material, PILE.length]} castShadow receiveShadow frustumCulled={false} />;
}
