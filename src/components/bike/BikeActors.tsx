"use client";

import { prefersStill } from "@/lib/still";
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FEET } from "@/components/canal/contact";
import { useContact, useWalker } from "@/components/canal/Contact";
import { crane } from "@/components/canal/crane";
import { useFigure, type AnyoneName } from "@/components/canal/Figure";
import { cycle, PEDAL, usePanniers } from "@/components/canal/cycling";
import { useModel } from "@/components/canal/Kit";
import { MATERIALS } from "@/components/canal/materials";
import { cower, duck, stand } from "@/components/canal/poses";
import { TUNING } from "@/game/tuning";
import { cameraX, createKees, followKees } from "./framing";
import { around, waitsAt } from "./course";
import { STREET, type BikeSim } from "./sim";
import { groundAt, KERB } from "./street";

/** Who stands where, waiting for someone to follow: two families, a couple of neighbours, people from an office. */
const PEOPLE: AnyoneName[][] = [["vrouw", "man", "meisje"], ["oma", "heer"], ["hoofddoek", "winterjas", "jongen"], ["ambtenaar", "baret"]];

/** After a blast the young ones and grandmother squat with their arms over their heads; the others lie flat. */
const SQUATS: AnyoneName[] = ["oma", "meisje", "jongen", "hoofddoek"];
const near = THREE.MathUtils.smoothstep;
/** Nobody runs faster than this (m/s). */
const SPRINT = 7;

/** One of the townspeople. Stands dazed, walks behind the bike, or throws themselves down after a blast. */
function Person({ sim, group, index }: { sim: React.RefObject<BikeSim>; group: number; index: number }) {
  const who = PEOPLE[group][index];
  const fig = useFigure(who);
  useWalker(fig.root);
  const st = useRef({ pace: 0, walked: index * 0.9, ran: index * 0.3, walk: 0, run: 0, cower: 0, flat: 0, yaw: STREET.groups[group].x < 0 ? 0.9 : -0.9 });
  const place = waitsAt(group, index);
  const pos = useRef(new THREE.Vector3(place.x, 0, place.z));
  const side = (index - 1) * 0.75;
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const a = st.current;
    const g = sim.current.groups[group];
    const { x: rx, z: rz } = sim.current;
    let tx = g.state === "waiting" ? place.x : g.x + side;
    const tz = g.z + index * 0.7;
    // around the rubble, not through it
    if (g.state === "following") tx = around(tx, tz, pos.current.x);
    // whoever stands waiting steps aside for a bicycle that comes too close
    if (g.state === "waiting") tx += (tx < rx ? -1 : 1) * 1.1 * near(1.2 - Math.abs(tx - rx), 0, 0.6) * near(6 - Math.abs(rz - 2.5 - tz), 0, 2);
    const dist = Math.hypot(tx - pos.current.x, tz - pos.current.z);
    const walking = dist > 0.15;
    const scared = g.state === "scared";
    const k = 1 - Math.exp(-(scared ? 5 : 2.2) * dt);
    // (a dev start further along the street: be there at once)
    const moved = dist > 15 ? dist : Math.min(dist * k, SPRINT * dt);
    const was = { x: pos.current.x, z: pos.current.z };
    pos.current.x += dist > 1e-4 ? ((tx - was.x) / dist) * moved : 0;
    pos.current.z += dist > 1e-4 ? ((tz - was.z) / dist) * moved : 0;
    if (g.state === "following") pos.current.x = around(pos.current.x, pos.current.z, was.x);
    const went = Math.hypot(pos.current.x - was.x, pos.current.z - was.z);
    // short legs run where long ones still walk
    const fast = went / dt > 1.9;
    a.run += ((fast ? 1 : 0) - a.run) * (1 - Math.exp(-6 * dt));
    if (walking && went > 1e-3) a.yaw = Math.atan2(pos.current.x - was.x, pos.current.z - was.z);
    const ease = 1 - Math.exp(-8 * dt);
    a.pace += (went / Math.max(dt, 1e-3) - a.pace) * ease;
    const steps = { walk: fig.stretch("walk", a.pace), run: fig.stretch("run", a.pace) };
    if (dist < 15) (a.walked += fig.steps("walk", went, steps.walk)), (a.ran += fig.steps("run", went, steps.run));
    a.walk += ((walking ? 1 : 0) - a.walk) * ease;
    const down = scared && !walking ? 1 : 0;
    if (SQUATS.includes(who)) a.cower += (down - a.cower) * ease;
    else a.flat += (down - a.flat) * ease;
    fig.root.position.copy(pos.current);
    fig.root.position.y = groundAt(pos.current.x) + a.flat * 0.13;
    fig.root.rotation.set(a.flat * 1.55, a.yaw, 0, "YXZ");
    // inside the shelter or with Gerrit: out of the picture
    fig.root.visible = g.state !== "safe" && g.state !== "gerrit";
    if (!fig.root.visible) return;
    fig.begin();
    fig.clip("walk", a.walked, a.walk * (1 - a.run) * steps.walk);
    fig.clip("run", a.ran, a.walk * a.run * steps.run);
    fig.blend((1 - a.walk) * (1 - a.cower) * (1 - a.flat), stand);
    fig.blend((1 - a.walk) * a.cower, cower);
    fig.blend((1 - a.walk) * a.flat, duck);
  });
  return <primitive object={fig.root} />;
}

/** A rider on an old Dutch bicycle: on the saddle, hands on the bars, feet going round on the pedals. */
function Rider({ follow, scale = 1 }: { follow: (out: { x: number; z: number; v: number; lean: number }) => void; scale?: number }) {
  const bike = useModel("fiets");
  const bags = usePanniers();
  const fig = useFigure("koerier", scale);
  const group = useRef<THREE.Group>(null);
  const state = useRef({ x: 0, z: 0, v: 0, lean: 0 });
  const pedal = useRef(0);
  useContact(group, FEET.fiets!);
  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    follow(state.current);
    const s = state.current;
    pedal.current += Math.min(delta, 0.05) * s.v * PEDAL;
    g.position.set(s.x, groundAt(s.x), s.z);
    g.rotation.set(0, -s.lean * 0.5, -s.lean * 0.22);
    cycle(fig, g, pedal.current);
  });
  return (
    <group ref={group}>
      <primitive object={bike} />
      <mesh geometry={bags} material={MATERIALS.flat} castShadow />
      <primitive object={fig.root} rotation-y={Math.PI} />
    </group>
  );
}

const SIDE_VIEW = process.env.NODE_ENV !== "production" && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("cam") === "side";

/** Shifts the picture up like a shift lens, so the rider stays clear of the caption and the thumbs. */
function useLens(camera: THREE.PerspectiveCamera, height: number) {
  useEffect(() => {
    const L = TUNING.bike.lens;
    const offsetY = THREE.MathUtils.clamp(L.wheels - (height - L.clear) / height, 0, L.max);
    camera.view = { enabled: true, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY, width: 1, height: 1 };
    camera.updateProjectionMatrix();
    return () => {
      camera.view = null;
      camera.updateProjectionMatrix();
    };
  }, [camera, height]);
}

/** The bell on the street: a ring that runs out as far as people can hear it. */
function BellRing({ sim, rung }: { sim: React.RefObject<BikeSim>; rung: React.RefObject<number> }) {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const m = mesh.current;
    if (!m) return;
    const age = (performance.now() - rung.current) / 650;
    m.visible = age < 1;
    if (!m.visible) return;
    const out = 1 - (1 - age) ** 3;
    m.position.set(sim.current.x, KERB + 0.02, sim.current.z - 0.7);
    m.scale.setScalar(0.6 + out * (TUNING.bike.bellRange - 0.6));
    (m.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - age);
  });
  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2} visible={false} renderOrder={3}>
      <ringGeometry args={[0.965, 1, 56]} />
      <meshBasicMaterial color="#ffe2a0" transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

export function BikeActors({ sim, kees, shake, rung }: { sim: React.RefObject<BikeSim>; kees: boolean; shake: React.RefObject<number>; rung: React.RefObject<number> }) {
  const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  const height = useThree((st) => st.size.height);
  useLens(camera, height);
  const look = useRef(new THREE.Vector3(0, 3.6, -14));
  const prevX = useRef(0);
  const lean = useRef(0);
  const baseX = useRef(0);
  const eye = useRef(new THREE.Vector3(0, 5.8, 11.4));
  const aim = useRef(new THREE.Vector3());
  const friend = useRef(createKees());

  useFrame((_, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    lean.current += (Math.max(-1, Math.min(1, (s.x - prevX.current) / dt / 3)) - lean.current) * (1 - Math.exp(-8 * dt));
    prevX.current = s.x;
    if (kees) followKees(friend.current, s, dt);
    // Camera behind and above the bike; it shakes when a bomb lands.
    shake.current = Math.max(0, shake.current - dt * 1.6);
    // trauma squared: a near miss shakes hard, the tail dies away gently; smooth sines rather than a
    // fresh random number each frame, which buzzes and depends on the frame rate
    const now = performance.now() / 1000;
    // no camera shake for players who asked for less motion
    const j = prefersStill() ? 0 : shake.current * shake.current * 0.5;
    const shakeX = j * (Math.sin(now * 37) * 0.6 + Math.sin(now * 23 + 1.3) * 0.4);
    const shakeY = j * (Math.sin(now * 31 + 0.7) * 0.6 + Math.sin(now * 19 + 2.1) * 0.4);
    const ease = 1 - Math.exp(-3.2 * dt);
    // the shake is added on top of a separate base, so it never builds up into a drift
    const middle = cameraX(s.x, camera);
    const aside = 1 - Math.exp(-TUNING.bike.frame.rate * dt);
    baseX.current += (middle - baseX.current) * aside;
    const cam = eye.current;
    // a dev start further along: be there at once instead of gliding down the street
    if (cam.z - s.z > 40) ((cam.z = s.z + 11.4), (look.current.z = s.z - 14));
    // a little handheld sway, and the view dips lower the faster you ride
    const sway = Math.sin(now / 0.7) * 0.06 * (0.4 + s.v * 0.12);
    cam.x = baseX.current;
    cam.y = 5.8 - Math.min(1, s.v / 5) * 0.5 + sway;
    cam.z += (s.z + 11.4 - cam.z) * ease;
    look.current.x += (middle - look.current.x) * aside;
    look.current.y = 3.6;
    look.current.z += (s.z - 14 - look.current.z) * ease;
    // the opening: low behind the back wheel, looking up the burning street
    const up = crane(s.status === "ready", dt);
    camera.position.set(s.x + 1.15 + sway, 1.2, s.z + 4.4).lerp(cam, up);
    camera.lookAt(aim.current.set(s.x - 0.5, -0.4, s.z - 9).lerp(look.current, up));
    camera.position.x += shakeX;
    camera.position.y += shakeY;
    // Dev aid: /?bike=1&cam=side looks at the rider from the side (ignored in production builds).
    if (SIDE_VIEW) {
      camera.position.set(s.x + 3.2, 1.5, s.z - 1.2);
      camera.lookAt(s.x, 1.0, s.z);
    }
  });

  return (
    <>
      <BellRing sim={sim} rung={rung} />
      <Rider follow={(o) => Object.assign(o, { x: sim.current.x, z: sim.current.z, v: sim.current.v, lean: lean.current })} />
      {kees && <Rider scale={0.88} follow={(o) => Object.assign(o, { x: friend.current.x, z: friend.current.z, v: friend.current.v, lean: lean.current * 0.7 })} />}
      {STREET.groups.map((g, gi) => Array.from({ length: g.n }, (_, i) => <Person key={`${gi}-${i}`} sim={sim} group={gi} index={i} />))}
    </>
  );
}
