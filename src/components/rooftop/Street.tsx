"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useBeam } from "@/components/canal/Beam";
import { goesOn } from "@/components/canal/contact";
import { useWalker } from "@/components/canal/Contact";
import { Cards } from "@/components/canal/cards";
import { useFigure } from "@/components/canal/Figure";
import { useModel } from "@/components/canal/Kit";
import { stand } from "@/components/canal/poses";
import { TUNING } from "@/game/tuning";
import type { RoofSim } from "./sim";
import { vanX } from "./street";
import { HAND, torchSpot } from "./streetLight";

const T = TUNING.rooftop;
const TMP = new THREE.Vector3(), POLE = new THREE.Vector3(), AT = new THREE.Vector3(), FROM = new THREE.Vector3();
/** The second man walks beside and a little behind the first (m). */
const MATE = { back: 0.55, side: 0.85 };

/** One of the two of the patrol: he walks, stands still to listen with his head up, and the first one shines. */
function Guard({ sim, second }: { sim: React.RefObject<RoofSim>; second?: boolean }) {
  const fig = useFigure("soldaat");
  const st = useRef({ yaw: -Math.PI / 2, phase: second ? 0.4 : 0, walk: 1, look: 0, arm: 0, x: NaN });
  useWalker(fig.root);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = sim.current.patrol;
    const a = st.current;
    const k = (rate: number) => 1 - Math.exp(-rate * dt);
    const moved = Number.isNaN(a.x) || Math.abs(p.x - a.x) > 1 ? 0 : Math.abs(p.x - a.x);
    a.x = p.x;
    const walking = p.mode === "walk";
    const facing = walking ? (p.dir * Math.PI) / 2 : Math.PI + Math.atan2(p.x - p.spot, 6) * 0.9;
    a.yaw += Math.atan2(Math.sin(facing - a.yaw), Math.cos(facing - a.yaw)) * k(5);
    a.walk += ((walking ? 1 : 0) - a.walk) * k(7);
    a.look += ((walking ? 0 : 1) - a.look) * k(4);
    a.arm += ((!second && p.mode === "shine" ? 1 : 0) - a.arm) * k(6);
    const stretch = fig.stretch("walk", T.patrol.walk);
    a.phase += fig.steps("walk", moved, stretch);
    fig.root.position.set(p.x - (second ? p.dir * MATE.back : 0), 0, T.patrol.z + (second ? MATE.side : 0));
    fig.root.rotation.y = a.yaw;
    fig.begin();
    fig.clip("walk", a.phase, a.walk * stretch);
    fig.blend(1 - a.walk, stand);
    fig.turn("Spine02", fig.dir(1, 0, 0, TMP), -0.12 * a.look);
    fig.turn("Head", fig.dir(1, 0, 0, TMP), -0.62 * a.look);
    if (a.arm > 0.02) {
      fig.at("RightHand", AT);
      FROM.set(p.x + 0.25, HAND, T.patrol.z - 0.35);
      fig.reach("Arm", "Right", AT.lerp(FROM, a.arm), fig.dir(-1, -0.7, 0, POLE));
    }
  });
  return <primitive object={fig.root} />;
}

/** The torch of the patrol, in the damp air of the street; the light itself is one of the two lamps (`RoofLights.tsx`). */
function Torch({ sim, halo }: { sim: React.RefObject<RoofSim>; halo: Cards }) {
  const beam = useBeam(T.patrol.r * 1.25, 0.8, "#ffe6b4");
  useFrame(() => {
    const s = sim.current;
    const { on, x } = s.patrol;
    beam.mesh.visible = on > 0.02;
    FROM.set(x + 0.25, HAND, T.patrol.z - 0.35);
    torchSpot(s, AT);
    // it goes on into the air above the roofs: that is what you see of it from up there
    beam.aim(FROM, AT.sub(FROM).multiplyScalar(1.7).add(FROM));
    beam.mesh.material.uniforms.uPower.value = 0.8 * on;
    halo.set(0, FROM.x, FROM.y, FROM.z, 1.9, 1.9, on);
  });
  return <primitive object={beam.mesh} />;
}

/** The raid van: two slits of light coming up the street, and behind them a lorry under canvas. */
function Van({ sim, halo }: { sim: React.RefObject<RoofSim>; halo: Cards }) {
  const van = useModel("overvalwagen");
  const ref = useRef<THREE.Group>(null);
  useEffect(() => goesOn(ref.current!, [[0, 0.1, 2.2, 5.2, 0.7, 0.55]]), []);
  useFrame(({ clock }) => {
    const { raid } = sim.current;
    const g = ref.current;
    if (!g) return;
    g.visible = raid !== null;
    const on = raid === null ? 0 : 1;
    const x = vanX(raid ?? 0);
    const going = raid !== null && raid < T.raid.time;
    const t = clock.elapsedTime;
    // the setts shake it
    g.position.set(x, going ? 0.018 * Math.abs(Math.sin(t * 13)) : 0, T.raid.z);
    g.rotation.set(going ? 0.008 * Math.sin(t * 9.3) : 0, -Math.PI / 2, going ? 0.007 * Math.sin(t * 11.7) : 0);
    for (const side of [0, 1]) halo.set(1 + side, x - 2.45, 1.12, T.raid.z + (side ? 0.56 : -0.56), 2.6, 2.6, 1.15 * on);
  });
  return (
    <group ref={ref} visible={false}>
      <primitive object={van} />
    </group>
  );
}

/** Everything that goes on in the street below. */
export function Street({ sim }: { sim: React.RefObject<RoofSim> }) {
  const halo = useMemo(() => {
    const cards = new Cards(3, "halo");
    for (let i = 0; i < 3; i++) cards.color(i, 1, 0.8, 0.5);
    return cards;
  }, []);
  useEffect(() => () => halo.dispose(), [halo]);
  useFrame(({ clock }) => halo.commit(clock.elapsedTime));
  return (
    <>
      <Guard sim={sim} />
      <Guard sim={sim} second />
      <Torch sim={sim} halo={halo} />
      <Van sim={sim} halo={halo} />
      <primitive object={halo.mesh} />
    </>
  );
}
