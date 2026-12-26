"use client";

import { prefersStill } from "@/lib/still";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FEET, type Spot } from "@/components/canal/contact";
import { useContact, useWalker } from "@/components/canal/Contact";
import { crane } from "@/components/canal/crane";
import { useFigure } from "@/components/canal/Figure";
import { cycle, PEDAL, usePanniers } from "@/components/canal/cycling";
import { useModel } from "@/components/canal/Kit";
import { MATERIALS } from "@/components/canal/materials";
import { dig, stand } from "@/components/canal/poses";
import { TUNING } from "@/game/tuning";
import { endView, risen, stirs, textView } from "./arrive";
import { BikePeople, createLegs, stride } from "./BikePeople";
import { cameraX } from "./framing";
import type { BikeSim } from "./sim";
import type { Stage } from "./stage";
import { groundAt, KERB } from "./street";

const HALF = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
const Q = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);
const V = new THREE.Vector3();
/** A bicycle on its side, as it lies on the ground: to the left of where its wheels are. */
const LYING: Spot[] = [[-0.46, 0.1, 1.2, 2, 0.62, 0.3]];
const smooth = THREE.MathUtils.smoothstep;

/** A rider on an old Dutch bicycle: riding, standing with a foot on the ground, and at the end on foot. */
function Rider({ stage, i, scale = 1 }: { stage: React.RefObject<Stage>; i: number; scale?: number }) {
  const bike = useModel("fiets");
  const bags = usePanniers();
  const fig = useFigure("koerier", scale);
  const group = useRef<THREE.Group>(null);
  const pedal = useRef(0);
  const legs = useRef(createLegs());
  // what lies dark on the ground: under the wheels (or under a bicycle on its side), and under the feet of whoever has got off
  const ground = useMemo(() => ({ bike: new THREE.Object3D(), feet: new THREE.Object3D(), spots: [...FEET.fiets!] }), []);
  useContact(ground.bike, ground.spots);
  useWalker(ground.feet);
  useFrame(({ clock }, delta) => {
    const g = group.current;
    const st = stage.current;
    const r = st.riders[i];
    if (!g || !r) return;
    const dt = Math.min(delta, 0.05);
    const y = groundAt(r.x);
    const fell = r.fell * r.fell;
    pedal.current += dt * r.v * PEDAL;
    g.position.set(r.x, y + 0.13 * fell, r.z);
    g.rotation.set(0, r.yaw, -r.lean * 0.22 + 0.12 * r.down * (1 - fell) + 1.4 * fell);
    ground.bike.position.set(r.x, y, r.z);
    ground.bike.rotation.y = r.yaw;
    ground.spots.splice(0, 9, ...(fell > 0.5 ? LYING : FEET.fiets!));
    const { body } = r;
    const on = 1 - smooth(r.off, 0, 1);
    fig.root.visible = on > 0 || body.on;
    ground.feet.visible = on < 0.5 && body.on;
    ground.feet.position.set(body.x, body.y, body.z);
    ground.feet.rotation.y = body.yaw;
    if (!fig.root.visible) return;
    fig.root.position.copy(g.position).lerp(V.set(body.x, body.y, body.z), 1 - on);
    fig.root.quaternion.copy(g.quaternion).multiply(HALF).slerp(Q.setFromAxisAngle(UP, body.yaw), 1 - on);
    if (on === 1) return cycle(fig, g, pedal.current, 0.9, r.down);
    if (st.end.kind === "puin") return fig.blend(1, (f) => dig(f, clock.elapsedTime + 0.6 + i, 1 - stirs(st.end)));
    fig.blend(stride(fig, legs.current, { gone: body.gone, pace: 2.6 }, body.inside, dt), stand);
    fig.blend(on, (f) => cycle(f, g, pedal.current, 0.9, 1));
  });
  return (
    <>
      <group ref={group}>
        <primitive object={bike} />
        <mesh geometry={bags} material={MATERIALS.flat} castShadow />
      </group>
      <primitive object={fig.root} />
    </>
  );
}

const SIDE_VIEW = process.env.NODE_ENV !== "production" && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("cam") === "side";

/** Shifts the picture up like a shift lens, so the rider stays clear of the caption and the thumbs; with the text there, further still. */
function useLens(camera: THREE.PerspectiveCamera, height: number, stage: React.RefObject<Stage>) {
  const play = useMemo(() => THREE.MathUtils.clamp(TUNING.bike.lens.wheels - (height - TUNING.bike.lens.clear) / height, 0, TUNING.bike.lens.max), [height]);
  useEffect(() => {
    camera.view = { enabled: true, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: play, width: 1, height: 1 };
    camera.updateProjectionMatrix();
    return () => {
      camera.view = null;
      camera.updateProjectionMatrix();
    };
  }, [camera, play]);
  useFrame(() => {
    const { end } = stage.current;
    const { text, ask } = TUNING.bike.lens;
    const want = end.cut ? THREE.MathUtils.lerp(0.04, text, textView(end)) : THREE.MathUtils.lerp(play, ask, closeUp(stage.current));
    if (!camera.view || camera.view.offsetY === want) return;
    camera.view.offsetY = want;
    camera.updateProjectionMatrix();
  });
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

const LOW = new THREE.Vector3();
const AIM = new THREE.Vector3();
/** How close the camera has come to the man at your wheel, 0 to 1; for whoever wants less motion it is there at once. */
const closeUp = ({ close }: Stage) => (prefersStill() ? Math.ceil(close) : THREE.MathUtils.smootherstep(close, 0, 1));

/** Behind and above the bicycle; low behind the back wheel at the start, closer to whoever stops you, and a shot of its own at the end. */
function BikeCamera({ sim, stage, shake }: { sim: React.RefObject<BikeSim>; stage: React.RefObject<Stage>; shake: React.RefObject<number> }) {
  const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  const height = useThree((st) => st.size.height);
  useLens(camera, height, stage);
  const look = useRef(new THREE.Vector3(0, 3.6, -14));
  const baseX = useRef(0);
  const eye = useRef(new THREE.Vector3(0, 5.8, 11.4));

  useFrame((_, delta) => {
    const { riders, end } = stage.current;
    const s = riders[0];
    const dt = Math.min(delta, 0.05);
    const calm = prefersStill();
    // It shakes when a bomb lands. Trauma squared: a near miss shakes hard, the tail dies away gently; smooth sines
    // rather than a fresh random number each frame, which buzzes and depends on the frame rate
    shake.current = Math.max(0, shake.current - dt * 1.6);
    const now = performance.now() / 1000;
    // no camera shake for players who asked for less motion
    const j = calm ? 0 : shake.current * shake.current * 0.5;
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
    const sway = calm ? 0 : Math.sin(now / 0.7) * 0.06 * (0.4 + s.v * 0.12);
    cam.x = baseX.current;
    cam.y = 5.8 - Math.min(1, s.v / 5) * 0.5 + sway;
    cam.z += (s.z + 11.4 - cam.z) * ease;
    look.current.x += (middle - look.current.x) * aside;
    look.current.y = 3.6;
    look.current.z += (s.z - 14 - look.current.z) * ease;
    // the opening: low behind the back wheel, looking up the burning street
    const up = crane(sim.current.status === "ready", dt);
    const at = camera.position.set(s.x + 1.15 + sway, 1.2, s.z + 4.4).lerp(cam, up);
    const aim = AIM.set(s.x - 0.5, -0.4, s.z - 9).lerp(look.current, up);
    const close = closeUp(stage.current);
    if (close > 0) {
      // from the side where the man stands, so you see his face
      at.lerp(LOW.set(s.x - 0.75, 2.0, s.z + 3.5), close);
      aim.lerp(LOW.set(s.x - 0.35, 1.25, s.z - 1), close);
    }
    const over = risen(end);
    if (over > 0) {
      at.lerp(LOW.set(s.x * 0.3, 15.5, s.z + 13), over);
      aim.lerp(LOW.set(0, 14.5, s.z - 60), over);
    }
    const view = endView(end);
    if (view) {
      at.set(...view.from).y += sway * 0.35;
      aim.set(...view.to);
    }
    camera.lookAt(aim);
    camera.position.x += shakeX;
    camera.position.y += shakeY;
    // Dev aid: /?bike=1&cam=side looks at the rider from the side (ignored in production builds).
    if (SIDE_VIEW) {
      camera.position.set(s.x + 3.2, 1.5, s.z - 1.2);
      camera.lookAt(s.x, 1.0, s.z);
    }
  });
  return null;
}

export function BikeActors({ sim, stage, kees, shake, rung }: { sim: React.RefObject<BikeSim>; stage: React.RefObject<Stage>; kees: boolean; shake: React.RefObject<number>; rung: React.RefObject<number> }) {
  return (
    <>
      <BikeCamera sim={sim} stage={stage} shake={shake} />
      <BellRing sim={sim} rung={rung} />
      <Rider stage={stage} i={0} />
      {kees && <Rider stage={stage} i={1} scale={0.88} />}
      <BikePeople stage={stage} />
    </>
  );
}
