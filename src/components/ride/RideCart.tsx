"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { useModel, url } from "@/components/canal/Kit";
import { rng } from "@/components/canal/layout";
import { useFigure } from "@/components/canal/Figure";
import { sit } from "@/components/canal/poses";
import { prefersStill } from "@/lib/still";
import { TUNING } from "@/game/tuning";
import { ROAD, surfaceAt, type RideSim } from "./sim";
import { coatMaterial, smoothed } from "./coat";
import { Breath, Splash } from "./RideFx";
import { Wheels } from "./Wheels";

/** Where the horse stands in front of the wagon, in the wagon's own frame (its front is +Z). */
const HORSE_Z = 2.0;
/** Metres the horse travels in one loop of its walk clip. */
const STRIDE = 2.6;
/** The load, 48 sacks: rows across the box, highest at the back, so from behind you see who holds the reins. */
const ROWS = [5, 5, 4, 4, 3, 3];
const BOX = { x: 0.42, back: -2.55, step: 0.47, floor: 1.0, layer: 0.255 };
const SLOTS = (() => {
  const out: { at: THREE.Vector3; turn: THREE.Quaternion; tint: THREE.Color }[] = [];
  const r = rng(48);
  for (let layer = 0; layer < 5; layer++)
    ROWS.forEach((high, row) => {
      if (layer >= high) return;
      for (const side of [-1, 1]) {
        const at = new THREE.Vector3(side * BOX.x + (layer % 2 ? 0.05 : -0.05) + (r() - 0.5) * 0.05, BOX.floor + layer * BOX.layer, BOX.back + row * BOX.step + (r() - 0.5) * 0.06);
        // most with the tied end inward, no two alike
        const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.12, (side < 0 === r() < 0.3 ? Math.PI : 0) + (r() - 0.5) * 0.3, (r() - 0.5) * 0.1));
        const tone = 0.7 + r() * 0.26;
        out.push({ at, turn, tint: new THREE.Color(tone, tone * (0.8 + r() * 0.05), tone * (0.74 + r() * 0.08)) });
      }
    });
  return out;
})();
const FALLEN_MAX = 24;

/** The draft horse with its own walk clip, played by distance so the hooves do not slide. */
function Horse({ sim }: { sim: React.RefObject<RideSim> }) {
  const gltf = useGLTF(url("paard"));
  const { root, mixer, action } = useMemo(() => {
    const root = clone(gltf.scene);
    const mat = coatMaterial();
    root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh) return;
      m.material = mat;
      m.geometry = smoothed(m.geometry);
      m.castShadow = true;
      m.frustumCulled = false;
    });
    const mixer = new THREE.AnimationMixer(root);
    const action = mixer.clipAction(gltf.animations[0]);
    action.play();
    return { root, mixer, action };
  }, [gltf]);
  useEffect(() => () => void mixer.stopAllAction(), [mixer]);
  const walked = useRef(0);
  useFrame((_, delta) => {
    const s = sim.current;
    walked.current += s.v * Math.min(delta, 0.05);
    const d = action.getClip().duration;
    // standing: the clip waits on its first frame; walking: one loop per stride
    mixer.setTime(((walked.current / STRIDE) % 1) * d);
  });
  return <primitive object={root} position={[0, 0, HORSE_Z]} />;
}

/** Horse, wagon, the sacks on it (leaning with the load), the courier on the box, and the camera. */
export function RideCart({ sim }: { sim: React.RefObject<RideSim> }) {
  const wagon = useModel("wagen");
  const zak = useModel("zak");
  const fig = useFigure("koerier");
  const { camera } = useThree();
  const group = useRef<THREE.Group>(null);
  const load = useRef<THREE.Group>(null);
  const onCart = useRef<THREE.InstancedMesh>(null);
  const fallen = useRef<THREE.InstancedMesh>(null);
  const look = useRef(new THREE.Vector3());
  const eye = useRef(new THREE.Vector3(0, 0, 999));
  const aim = useRef(new THREE.Vector3());
  /** 0: the low shot of the opening, 1: the view the ride is played from. */
  const crane = useRef(0);
  const body = useRef<THREE.Group>(null);
  // the wagon bed on its springs: rattle from the surface, a jolt (height and roll) from holes and ramps
  const ride = useRef({ dist: 0, y: 0, vy: 0, roll: 0, vroll: 0, hits: 0 });
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), one: new THREE.Vector3(1, 1, 1), at: new THREE.Vector3() }), []);
  const drop = useRef<number[]>([]);
  const lean = useRef(0);
  const sack = useMemo(() => {
    let mesh: THREE.Mesh | undefined;
    zak.traverse((o) => (o as THREE.Mesh).isMesh && !mesh && (mesh = o as THREE.Mesh));
    return mesh!;
  }, [zak]);
  const seat = useMemo(() => ({ hip: new THREE.Vector3(), feet: [new THREE.Vector3(), new THREE.Vector3()] as [THREE.Vector3, THREE.Vector3], hand: new THREE.Vector3(), pole: new THREE.Vector3() }), []);

  useLayoutEffect(() => {
    SLOTS.forEach((s, i) => (onCart.current!.setColorAt(i, s.tint), i < FALLEN_MAX && fallen.current!.setColorAt(i, s.tint)));
    fallen.current!.count = 0;
  }, [sack]);

  useFrame((_, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    const g = group.current;
    if (!g) return;
    g.position.set(s.x, 0, s.z);
    g.rotation.y = Math.PI + s.yaw;

    // springs: a new hole or ramp hit kicks the bed down and sideways; the surface makes it rattle
    const r = ride.current;
    const L = TUNING.ride.look;
    const hits = s.hit.filter(Boolean).length + s.rampHit.filter(Boolean).length;
    if (hits > r.hits) (r.vy -= L.jolt * (0.4 + s.v / TUNING.ride.trot)), (r.vroll += (r.hits % 2 ? 1 : -1) * L.jolt * 0.5);
    r.hits = hits;
    for (const [k, c] of [["y", "vy"], ["roll", "vroll"]] as const) {
      r[c] += (-L.spring * r[k] - L.springDamp * r[c]) * dt;
      r[k] += r[c] * dt;
    }
    r.dist += s.v * dt;
    const ground = surfaceAt(s.z);
    const amp = (ground === "keien" ? L.rattleKeien : ground === "brug" ? L.rattleBrug : L.rattleZand) * Math.min(1, s.v / TUNING.ride.walk) * (prefersStill() ? 0.3 : 1);
    const rattle = amp * (Math.sin(r.dist * 7.3) * 0.6 + Math.sin(r.dist * 13.1 + 1.7) * 0.4);
    const bedY = r.y + rattle;
    const bedRoll = r.roll + rattle * 0.6;
    if (body.current) (body.current.position.y = bedY), (body.current.rotation.z = bedRoll), (body.current.rotation.x = rattle * 0.25);

    // the load leans with the sim's tilt (a little exaggerated so it reads from above)
    lean.current += (s.tilt - lean.current) * (1 - Math.exp(-10 * dt));
    if (load.current) {
      load.current.rotation.z = -lean.current * 0.32;
      load.current.position.x = -lean.current * 0.18;
    }
    const { m, q, e, one } = tmp;
    if (onCart.current) {
      const n = Math.min(SLOTS.length, Math.round((s.onCart / TUNING.ride.sacks) * SLOTS.length));
      onCart.current.count = n;
      for (let i = 0; i < n; i++) {
        onCart.current.setMatrixAt(i, m.compose(SLOTS[i].at, SLOTS[i].turn, one));
      }
      onCart.current.instanceMatrix.needsUpdate = true;
    }
    if (fallen.current) {
      const list = s.fallen.slice(-FALLEN_MAX);
      fallen.current.count = list.length;
      const first = s.fallen.length - list.length;
      list.forEach((f, i) => {
        // off the load, over the side board and down: it lands with a short bounce and stays put
        const age = ((drop.current[first + i] ??= 0), (drop.current[first + i] += dt)) / L.sackFall;
        const k = Math.min(1, age);
        const bounce = age > 1 && age < 1.6 ? Math.sin(((age - 1) / 0.6) * Math.PI) * 0.09 : 0;
        const side = Math.sign(f.x - s.x) || 1;
        q.setFromEuler(e.set((1 - k) * 2.2, (first + i) * 1.7, 0.2 + (1 - k) * side * 2.6));
        fallen.current!.setMatrixAt(i, m.compose(tmp.at.set(f.x - (1 - k) * side * 0.9, 1.9 * (1 - k * k) + bounce, f.z), q, one));
      });
      fallen.current.instanceMatrix.needsUpdate = true;
    }

    // the courier on the box, reins in both hands toward the horse
    g.updateMatrixWorld(true);
    fig.begin();
    // the courier rides the bed: the hips take its rattle and roll, the feet stay on the footboard
    g.localToWorld(seat.hip.set(-bedRoll * 0.6, 1.62 + bedY, 0.32));
    g.localToWorld(seat.feet[0].set(0.2, 1.0 + bedY * 0.5, 0.82));
    g.localToWorld(seat.feet[1].set(-0.2, 1.0 + bedY * 0.5, 0.82));
    sit(fig, seat.hip, seat.feet, 0.35 + rattle * 1.5 + (s.v / TUNING.ride.trot) * 0.08);
    for (const side of ["Left", "Right"] as const) {
      const out = side === "Left" ? 1 : -1;
      // the reins pull the hands forward a little more when the horse trots, back when reining in
      const pull = 0.82 + (s.v / TUNING.ride.trot) * 0.12 + rattle * 0.8;
      fig.reach("Arm", side, g.localToWorld(seat.hand.set(out * 0.18, 1.67 + bedY, pull)), fig.dir(out, -1, 0, seat.pole));
    }

    // camera: high three-quarter view from behind and to the right, a little ahead of the cart
    const cam = eye.current;
    const far = Math.abs(cam.z - s.z) > 40; // first frame, or a dev start further on
    const ease = far ? 1 : 1 - Math.exp(-2.6 * dt);
    const sway = prefersStill() ? 0 : Math.sin(performance.now() / 900) * 0.04;
    // near the guard post, frame a little to the right so the soldier and the barrier's post are in view
    // ...and at the end turn toward the mill on the left
    const mill = Math.max(0, 1 - Math.abs(s.z - ROAD.millZ) / 30);
    const post = Math.max(0, 1 - Math.abs(s.z - ROAD.barrierZ) / 30) * 2.6 - mill * 2.5;
    // between the houses it swings over the road, so the gables on the right stay out of the picture
    const town = Math.min(1, Math.max(0, (ROAD.barrierZ - 2 - s.z) / 12));
    cam.x += (s.x * 0.5 + 3.9 - town * 2.7 + post - cam.x) * ease;
    cam.y = 16.2 + mill * 6.5 + sway;
    cam.z += (s.z + 16 + mill * 3 - cam.z) * ease;
    look.current.x += (s.x * 0.6 + post - look.current.x) * ease;
    look.current.z += (s.z - 2.5 - mill * 3 - look.current.z) * ease;
    // the opening: low behind the wagon, looking into the sun; up it goes once the horse walks
    if (s.status === "ready") crane.current = prefersStill() ? 1 : 0;
    else crane.current = far && s.z < -9 ? 1 : Math.min(1, crane.current + dt / L.crane);
    const up = THREE.MathUtils.smootherstep(crane.current, 0, 1);
    const drift = Math.sin(performance.now() / 5200) * 0.35;
    camera.position.set(s.x - 3.9 + drift, 1.5 + sway * 0.5, s.z + 6.6).lerp(cam, up);
    camera.position.y += Math.sin(up * Math.PI) * 1.6;
    aim.current.set(s.x + 3.1, 1.95, s.z - 6.8).lerp(look.current, up);
    camera.lookAt(aim.current);
  });

  return (
    <>
      <group ref={group}>
        <group ref={body}>
          <primitive object={wagon} />
          <group ref={load}>
            <instancedMesh ref={onCart} args={[sack.geometry, sack.material, SLOTS.length]} castShadow receiveShadow frustumCulled={false} />
          </group>
        </group>
        <Wheels sim={sim} cart={group} />
        <Horse sim={sim} />
        <primitive object={fig.root} />
      </group>
      <instancedMesh ref={fallen} args={[sack.geometry, sack.material, FALLEN_MAX]} castShadow receiveShadow frustumCulled={false} />
      <Breath sim={sim} cart={group} />
      <Splash sim={sim} />
    </>
  );
}
