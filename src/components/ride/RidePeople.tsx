"use client";

import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useFigure, type CrowdName } from "@/components/canal/Figure";
import { useModel } from "@/components/canal/Kit";
import { stand } from "@/components/canal/poses";
import { RidePassers, SUNLIT } from "./RidePassers";
import { ROAD, type RideSim } from "./sim";

/** How close someone comes to the horse while asking, and how fast they walk there. */
const BESIDE = { x: 1.55, z: -2.4 };
const PACE = 1.35;

/** Someone at the roadside: looks round, turns to the cart when it comes, and walks up to the horse to ask. */
function Asker({ sim, index, name, scale = 1, dx = 0, dz = 0 }: { sim: React.RefObject<RideSim>; index: number; name: CrowdName; scale?: number; dx?: number; dz?: number }) {
  const fig = useFigure(name, scale, SUNLIT);
  const a = ROAD.askers[index];
  const st = useRef({ x: a.x + dx, z: a.z + dz, yaw: Math.PI, gone: 0, walk: 0 });
  useFrame(({ clock }, delta) => {
    const s = sim.current;
    const me = st.current;
    const dt = Math.min(delta, 0.05);
    const near = Math.abs(s.z - a.z) < 14;
    const asking = s.status === "ask" && s.asking === index;
    const side = Math.sign(a.x);
    const tx = asking ? s.x + side * (BESIDE.x + Math.abs(dx) * 0.8) : a.x + dx;
    const tz = asking ? s.z + BESIDE.z + dz : a.z + dz;
    const far = Math.hypot(tx - me.x, tz - me.z);
    const step = Math.min(far, PACE * dt);
    if (far > 0.05) (me.x += ((tx - me.x) / far) * step), (me.z += ((tz - me.z) / far) * step), (me.gone += step);
    me.walk += ((far > 0.12 ? 1 : 0) - me.walk) * (1 - Math.exp(-7 * dt));
    // where they go, else at whoever holds the reins, else down the road
    const want = far > 0.12 ? Math.atan2(tx - me.x, tz - me.z) : near ? Math.atan2(s.x - me.x, s.z - 0.6 - me.z) : Math.PI - side * 0.5;
    me.yaw += Math.atan2(Math.sin(want - me.yaw), Math.cos(want - me.yaw)) * (1 - Math.exp(-4 * dt));
    fig.root.visible = s.z - a.z < 50 && s.z - a.z > -14;
    if (!fig.root.visible) return;
    fig.root.position.set(me.x, 0, me.z);
    fig.root.rotation.y = me.yaw;
    fig.begin();
    fig.clip(asking && dx === 0 ? "talk" : "look", clock.elapsedTime + index * 2 + dx * 3);
    fig.clip("walk", fig.steps("walk", me.gone), me.walk);
  });
  return <primitive object={fig.root} />;
}

/** A man and a girl from the city with an empty handcart, and a woman alone; whoever got a sack keeps it by them. */
function Askers({ sim }: { sim: React.RefObject<RideSim> }) {
  const cart = useModel("handkar");
  const cartSack = useModel("zak");
  const footSack = useModel("zak");
  const given = useRef<THREE.Group>(null);
  const given2 = useRef<THREE.Group>(null);
  const before = useRef(0);
  useLayoutEffect(() => void (cart.getObjectByName("Lading")!.visible = false), [cart]);
  useFrame(() => {
    const s = sim.current;
    // a sack shows up with whoever was asking when the count of given sacks went up
    if (s.given > before.current) {
      const who = s.asked.lastIndexOf(true);
      if (who === 0 && given.current) given.current.visible = true;
      if (who === 1 && given2.current) given2.current.visible = true;
      before.current = s.given;
    }
    if (s.given === 0 && before.current > 0) {
      before.current = 0;
      if (given.current) given.current.visible = false;
      if (given2.current) given2.current.visible = false;
    }
  });
  const [g, w] = ROAD.askers;
  return (
    <>
      <Asker sim={sim} index={0} name="baret" />
      <Asker sim={sim} index={0} name="meisje" dx={-0.75} dz={0.5} />
      <group position={[g.x + 0.1, 0, g.z - 2.6]} rotation-y={0.15}>
        <primitive object={cart} />
        <group ref={given} position={[0, 0.69, -0.2]} visible={false}>
          <primitive object={cartSack} />
        </group>
      </group>
      <Asker sim={sim} index={1} name="hoofddoek" />
      <group ref={given2} position={[w.x + 0.7, 0, w.z + 0.3]} rotation-y={1.2} visible={false}>
        <primitive object={footSack} />
      </group>
    </>
  );
}

/**
 * The soldier at the barrier. During the count (`counting` runs 0..1) he walks down the side of the
 * cart and back; afterwards the barrier swings up.
 */
function Soldier({ sim, counting, barrier }: { sim: React.RefObject<RideSim>; counting: React.RefObject<number>; barrier: React.RefObject<THREE.Group | null> }) {
  const fig = useFigure("soldaat");
  const st = useRef({ phase: 0, lift: 0, x: ROAD.halfWidth + 1.2, z: ROAD.barrierZ - 2.4 });
  useFrame((_, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    const c = counting.current;
    const along = s.status === "control" ? Math.sin(Math.min(1, c) * Math.PI) : 0;
    const tx = s.status === "control" ? s.x + 1.7 : ROAD.halfWidth + 1.2;
    const tz = ROAD.barrierZ - 2.4 + along * 6.2;
    const k = 1 - Math.exp(-2.2 * dt);
    const dx = (tx - st.current.x) * k;
    const dz = (tz - st.current.z) * k;
    st.current.x += dx;
    st.current.z += dz;
    const moving = Math.hypot(dx, dz) / Math.max(dt, 1e-4) > 0.15;
    st.current.phase += moving ? dt * 0.9 : 0;
    fig.root.position.set(st.current.x, 0, st.current.z);
    // faces the cart while he counts, the road otherwise
    fig.root.rotation.y = s.status === "control" ? -Math.PI / 2 : Math.PI / 2 + 0.6;
    fig.begin();
    fig.clip("walk", st.current.phase, moving ? 1 : 0);
    fig.blend(moving ? 0 : 1, stand);
    st.current.lift += ((s.checked ? 1 : 0) - st.current.lift) * (1 - Math.exp(-1.6 * dt));
    if (barrier.current) barrier.current.rotation.z = st.current.lift * 1.35;
  });
  return <primitive object={fig.root} />;
}

export function RidePeople({ sim, counting, barrier }: { sim: React.RefObject<RideSim>; counting: React.RefObject<number>; barrier: React.RefObject<THREE.Group | null> }) {
  return (
    <>
      <Askers sim={sim} />
      <Soldier sim={sim} counting={counting} barrier={barrier} />
      <RidePassers sim={sim} />
    </>
  );
}
