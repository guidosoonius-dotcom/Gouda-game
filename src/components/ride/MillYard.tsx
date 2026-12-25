"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useWalker } from "@/components/canal/Contact";
import { useFigure } from "@/components/canal/Figure";
import { Instanced, Model, place, useModel, type ModelName } from "@/components/canal/Kit";
import { kitBox } from "@/components/canal/kitBox";
import { rng } from "@/components/canal/layout";
import { MATERIALS } from "@/components/canal/materials";
import { Plants, type Plant } from "@/components/canal/Plants";
import { prefersStill } from "@/lib/still";
import { arriving } from "./arrive";
import { DOORS, HW, MILL, WALK } from "./land";
import type { RideSim } from "./sim";

type SimRef = React.RefObject<RideSim>;
const GABLES: ModelName[] = ["gevel_trap", "gevel_klok", "gevel_tuit"];
const WIDE = [5.6, 6.2, 5.0];
const HOIST = { x: DOORS.x + 1.3, top: 4.84, hatch: 3.5 };

/** Houses along the moat behind the mill, bare trees between them, sacks by the doors. */
function Surroundings() {
  const p = useMemo(() => {
    const r = rng(1751);
    const rows: THREE.Matrix4[][] = GABLES.map(() => []);
    const row = (x: number, z: number, yaw: number, metres: number) => {
      // a row starts here and runs on to the left of whoever looks at its fronts
      for (let at = 0; at < metres; ) {
        const kind = Math.floor(r() * 3);
        const mid = at + WIDE[kind] / 2;
        rows[kind].push(place(x - Math.sin(yaw) * mid, 0, z + Math.cos(yaw) * mid, { yaw, sy: 0.85 + r() * 0.25 }));
        at += WIDE[kind] + 0.03;
      }
    };
    row(-HW - WALK.left, MILL.z - 18, Math.PI, 30);
    row(-9, MILL.z - 46, Math.PI / 2 - 0.12, 52);
    const trees = [[-9, -13, 1.15], [-11.5, -21, 1.3], [-17, -9, 1.0], [7.9, -13.5, 1.05], [-21, -24, 1.4]].map(([x, z, s]) => place(MILL.x + x, 0, MILL.z + z, { yaw: r() * 6.28, s }));
    // stacked against the gable, beside the doors
    const sacks = [[0.45, 0, 1.75, 0], [0.45, 0, 2.62, 0.08], [0.42, 0.25, 2.15, -0.06], [0.48, 0.25, 2.95, 1.5], [0.44, 0, 3.42, -0.1]].map(([x, y, z, yaw]) => place(DOORS.x + x, y, DOORS.z + z, { yaw: Math.PI / 2 + yaw }));
    // grass where nobody treads: along the walls of the mill and of its house
    const grass: Plant[] = [];
    const tuft = (x: number, z: number) => {
      const tone = 0.62 + r() * 0.3;
      grass.push({ at: place(x, -0.03, z, { yaw: r() * 6.28, s: 0.5 + r() * 0.45 }), pick: Math.floor(r() * 8), tint: new THREE.Color(tone, tone * 0.97, tone * 0.72) });
    };
    for (let z = -3.2; z < 3.6; z += 0.28 + r() * 0.4) if (Math.abs(z) > 1.5) tuft(DOORS.x + 0.12 + r() * 0.2, DOORS.z + z);
    for (let x = -6.7; x < 0; x += 0.3 + r() * 0.4) tuft(DOORS.x + x, MILL.z + 11.5 + r() * 0.25);
    for (let a = -1.4; a < 1.4; a += 0.07 + r() * 0.09) if (Math.abs(a) > 0.26) tuft(MILL.x + Math.cos(a) * 5.25, MILL.z + Math.sin(a) * 5.25);
    return { rows, trees, sacks, grass, cart: [place(MILL.x + 6.6, 0, MILL.z - 1.2, { yaw: 0.5 })] };
  }, []);
  return (
    <>
      <Model name="molen" position={[MILL.x, 0, MILL.z]} rotation-y={Math.PI / 2} />
      {GABLES.map((name, i) => (
        <Instanced key={name} name={name} placements={p.rows[i]} chunk={64} />
      ))}
      <Instanced name="boom_kaal" placements={p.trees} chunk={64} />
      <Instanced name="zak" placements={p.sacks} chunk={64} />
      <Plants kind="grass" plants={p.grass} chunk={64} />
      <Instanced name="handkar" placements={p.cart} chunk={64} />
    </>
  );
}

/** The miller looks up when the wagon turns into the yard, and comes to meet it. */
function Miller({ sim }: { sim: SimRef }) {
  const fig = useFigure("schipper", 1, "#d8d2c6");
  useWalker(fig.root);
  const st = useRef({ gone: 0, walk: 0, yaw: Math.PI / 2 - 0.5 });
  useFrame(({ clock }, delta) => {
    const s = sim.current;
    fig.root.visible = s.z - DOORS.z < 40;
    if (!fig.root.visible) return;
    const dt = Math.min(delta, 0.05);
    const me = st.current;
    const go = arriving(s) && s.out.t > 2.6 ? 1.3 : 0;
    const step = Math.max(0, Math.min(go - me.gone, dt * 1.1));
    me.gone = arriving(s) ? me.gone + step : 0;
    me.walk += ((step > 0 ? 1 : 0) - me.walk) * (1 - Math.exp(-7 * dt));
    const x = DOORS.x + 0.5 + me.gone * 0.8;
    const z = DOORS.z + 1.0 + me.gone * 0.6;
    const want = Math.atan2(s.x - x, s.z - z);
    me.yaw += Math.atan2(Math.sin(want - me.yaw), Math.cos(want - me.yaw)) * (1 - Math.exp(-3 * dt));
    fig.root.position.set(x, 0, z);
    fig.root.rotation.y = me.yaw;
    fig.begin();
    fig.clip(me.gone > 1.2 ? "talk" : "look", clock.elapsedTime + 1.3);
    fig.clip("walk", fig.steps("walk", me.gone), me.walk);
  });
  return <primitive object={fig.root} />;
}

/** Once the wagon stands there, sack after sack goes up on the hoist and in at the hatch. */
function Hoist({ sim }: { sim: SimRef }) {
  const zak = useModel("zak");
  const sack = useRef<THREE.Group>(null);
  const rope = useRef<THREE.Mesh>(null);
  const line = useMemo(() => kitBox(0.035, 1, 0.035, "#6b5a40", "jute").translate(0, -0.5, 0), []);
  const t = useRef(0);
  useFrame((_, delta) => {
    const s = sim.current;
    const busy = arriving(s) && s.out.text > 0 && s.v === 0;
    t.current = busy ? t.current + Math.min(delta, 0.05) : 0;
    // up in 5 s, in at the hatch in 1, the empty rope down in 2.5
    const k = prefersStill() ? 0.45 : (t.current % 8.5) / 8.5;
    const [up, inside, down] = [Math.min(1, k / 0.59), Math.min(1, Math.max(0, k - 0.59) / 0.12), Math.max(0, k - 0.71) / 0.29];
    const y = 0.75 + (HOIST.hatch - 0.75) * (down > 0 ? 1 - down : up * up * (3 - 2 * up));
    const swing = Math.sin(t.current * 1.9) * 0.05 * up * (1 - inside);
    sack.current!.visible = down === 0;
    sack.current!.position.set(HOIST.x - inside * 1.4 + swing, y - 0.45, DOORS.z);
    sack.current!.rotation.set(0, t.current * 0.35 * (1 - inside), Math.PI / 2);
    rope.current!.position.set(HOIST.x, HOIST.top, DOORS.z);
    rope.current!.rotation.z = Math.atan2(-inside * 1.4 + swing, HOIST.top - y);
    rope.current!.scale.y = (HOIST.top - y) / Math.cos(rope.current!.rotation.z);
  });
  return (
    <>
      <mesh ref={rope} geometry={line} material={MATERIALS.flat} castShadow />
      <group ref={sack}>
        <primitive object={zak} />
      </group>
    </>
  );
}

/** The end of the road: the yard of the mill, with the town behind it. */
export function MillYard({ sim }: { sim: SimRef }) {
  return (
    <>
      <Surroundings />
      <Miller sim={sim} />
      <Hoist sim={sim} />
    </>
  );
}
