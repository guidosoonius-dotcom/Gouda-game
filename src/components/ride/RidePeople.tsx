"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useFigure, type FigureName } from "@/components/canal/Figure";
import { Model, useModel } from "@/components/canal/Kit";
import { stand } from "@/components/canal/poses";
import { ROAD, type RideSim } from "./sim";

/** Someone at the roadside: stands, turns to the cart when it comes close, and walks a few steps beside it while asking. */
function Asker({ sim, index, name, scale, dx = 0 }: { sim: React.RefObject<RideSim>; index: number; name: FigureName; scale: number; dx?: number }) {
  const fig = useFigure(name, scale);
  const a = ROAD.askers[index];
  const st = useRef({ yaw: 0, phase: index * 2.1, walk: 0 });
  useFrame((_, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    const near = Math.abs(s.z - a.z) < 14;
    const asking = s.status === "ask" && s.asking === index;
    // look at the horse while it is near, otherwise down the road toward town
    const want = near ? Math.atan2(s.x - (a.x + dx), s.z - 3 - a.z) : Math.PI;
    st.current.yaw += (want - st.current.yaw) * (1 - Math.exp(-3 * dt));
    st.current.walk += ((asking ? 1 : 0) - st.current.walk) * (1 - Math.exp(-4 * dt));
    st.current.phase += dt * 0.9 * st.current.walk;
    fig.root.position.set(a.x + dx - Math.sign(a.x) * st.current.walk * 0.9, 0, a.z + dx * 0.6);
    fig.root.rotation.y = st.current.yaw;
    fig.begin();
    fig.clip("walk", st.current.phase, st.current.walk * 0.5);
    fig.blend(1 - st.current.walk * 0.5, stand);
  });
  return <primitive object={fig.root} />;
}

/** The family from the city with an empty handcart, and a woman alone; whoever got a sack keeps it by them. */
function Askers({ sim }: { sim: React.RefObject<RideSim> }) {
  const cartSack = useModel("zak");
  const footSack = useModel("zak");
  const given = useRef<THREE.Group>(null);
  const given2 = useRef<THREE.Group>(null);
  const before = useRef(0);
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
      <Asker sim={sim} index={0} name="man" scale={0.95} />
      <Asker sim={sim} index={0} name="vrouw" scale={0.62} dx={-0.8} />
      <Model name="handkar" position={[g.x + 0.1, 0, g.z - 2.6]} rotation-y={0.15} />
      <group ref={given} position={[g.x + 0.1, 0.55, g.z - 2.4]} visible={false}>
        <primitive object={cartSack} />
      </group>
      <Asker sim={sim} index={1} name="vrouw" scale={0.92} />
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
    if (barrier.current) barrier.current.rotation.z = -st.current.lift * 1.35;
  });
  return <primitive object={fig.root} />;
}

export function RidePeople({ sim, counting, barrier }: { sim: React.RefObject<RideSim>; counting: React.RefObject<number>; barrier: React.RefObject<THREE.Group | null> }) {
  return (
    <>
      <Askers sim={sim} />
      <Soldier sim={sim} counting={counting} barrier={barrier} />
    </>
  );
}
