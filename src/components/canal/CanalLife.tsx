"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Instanced, place, sway } from "./Kit";
import { HW, LAYOUT, QUAY, rng } from "./layout";
import { COURSE, type Sim } from "./sim";
import { Cards } from "./cards";
import { LENS, POST_A, POST_B } from "./CanalGuards";
import { LANTERNS } from "./Water";
import { CanalDucks } from "./CanalDucks";
import { UNMIRRORED } from "./real";
import { Things } from "./Things";

type SimRef = React.RefObject<Sim>;

/** The outline of a lime leaf: a lopsided heart with a drawn-out tip, slightly cupped. */
function leafGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.82);
  s.quadraticCurveTo(0.42, -0.98, 0.72, -0.5);
  s.quadraticCurveTo(0.95, 0.05, 0.42, 0.5);
  s.quadraticCurveTo(0.14, 0.72, 0.03, 1.15);
  s.quadraticCurveTo(-0.12, 0.66, -0.46, 0.42);
  s.quadraticCurveTo(-0.92, 0, -0.66, -0.52);
  s.quadraticCurveTo(-0.4, -0.94, 0, -0.82);
  const g = new THREE.ShapeGeometry(s, 3);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.16 * (p.getX(i) ** 2 + p.getY(i) ** 2 * 0.4));
  g.computeVertexNormals();
  return g;
}

const TONES = ["#8a6a26", "#6e4a20", "#97772e", "#54391c"].map((c) => new THREE.Color(c));

/** What has come down already: leaves on the quays, thick under the trees, a few blown against the houses. */
function Fallen() {
  const mesh = useMemo(() => {
    const r = rng(1031);
    const all = LAYOUT.trees.flatMap((t) =>
      Array.from({ length: 16 }, () => {
        const a = r() * 6.28;
        const d = 0.4 + 3.4 * r() * r();
        const x = Math.sign(t.x) * THREE.MathUtils.clamp(Math.abs(t.x) + Math.cos(a) * d, HW + 0.12, HW + 2.9);
        return new THREE.Matrix4().compose(
          new THREE.Vector3(x, QUAY + 0.012, t.z + Math.sin(a) * d * 1.5),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + (r() - 0.5) * 0.5, (r() - 0.5) * 0.5, r() * 6.28)),
          new THREE.Vector3().setScalar(0.06 + r() * 0.055),
        );
      }),
    );
    const m = new THREE.InstancedMesh(leafGeometry(), new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), all.length);
    all.forEach((at, i) => (m.setMatrixAt(i, at), m.setColorAt(i, TONES[i % TONES.length])));
    m.receiveShadow = true;
    m.userData.noMirror = true;
    return m;
  }, []);
  useEffect(() => () => (mesh.geometry.dispose(), (mesh.material as THREE.Material).dispose(), void mesh.dispose()), [mesh]);
  return <primitive object={mesh} />;
}

/** October: leaves floating down the canal. They catch the searchlight when it passes. */
function Leaves({ sim }: { sim: SimRef }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const shape = useMemo(leafGeometry, []);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const flat = useMemo(() => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), []);
  const spin = useMemo(() => new THREE.Quaternion(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const size = useMemo(() => new THREE.Vector3(), []);
  useLayoutEffect(() => {
    LAYOUT.leaves.forEach((_, i) => ref.current!.setColorAt(i, TONES[i % TONES.length]));
    ref.current!.instanceColor!.needsUpdate = true;
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const front = sim.current.z + 22;
    LAYOUT.leaves.forEach((leaf, i) => {
      // world-fixed drift, wrapped into a window that travels with the boat
      const world = -leaf.z * 2 + leaf.drift * t;
      const z = front - ((((front - world) % 80) + 80) % 80);
      spin.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, leaf.yaw + t * leaf.drift * 2);
      q.copy(spin).multiply(flat);
      ref.current!.setMatrixAt(i, m.compose(pos.set(leaf.x + Math.sin(t * 0.3 + i) * 0.12, 0.016, z), q, size.set(leaf.s * 0.62, leaf.s * 0.62, leaf.s * 0.62)));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, LAYOUT.leaves.length]} frustumCulled={false} userData={{ noMirror: true }} layers={UNMIRRORED}>
      <primitive object={shape} attach="geometry" />
      <meshStandardMaterial roughness={0.7} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

/**
 * Blackout: a few slivers of lamplight past a curtain, and the halos in the damp air around them, the
 * street lanterns and the two searchlights. Two draw calls for all of it; the water mirrors them itself.
 */
function Lamplight() {
  const strips = useRef<THREE.InstancedMesh>(null);
  const halos = useMemo(() => new Cards(LAYOUT.slivers.length + LANTERNS.length + 2, "halo"), []);
  useEffect(() => () => halos.dispose(), [halos]);
  const color = useMemo(() => new THREE.Color(), []);
  useLayoutEffect(() => {
    const n = LAYOUT.slivers.length;
    LAYOUT.slivers.forEach((s, i) => {
      strips.current!.setMatrixAt(i, place(s.x - s.side * 0.1, s.y, s.z, { yaw: (-s.side * Math.PI) / 2 }));
      halos.color(i, 1, 0.55, 0.2);
    });
    strips.current!.instanceMatrix.needsUpdate = true;
    LANTERNS.forEach((l, i) => (halos.set(n + i, l.x, QUAY + 3.1, l.z, 4.6, 4.6, 0.75), halos.color(n + i, 1, 0.72, 0.36)));
    [POST_A, POST_B].forEach((p, i) => {
      halos.set(n + LANTERNS.length + i, p.x, p.y + LENS, p.z, 5.2, 5.2, 0.95);
      halos.color(n + LANTERNS.length + i, 1, 0.8, 0.48);
    });
  }, [halos]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    LAYOUT.slivers.forEach((s, i) => {
      const flicker = 0.8 + 0.12 * Math.sin(t * 7.3 + s.seed) + 0.08 * Math.sin(t * 13.1 + s.seed * 3);
      strips.current!.setColorAt(i, color.setRGB(1.5 * flicker, 0.82 * flicker, 0.34 * flicker));
      halos.set(i, s.x - s.side * 0.25, s.y, s.z, 4.2, 4.2, 0.62 * flicker);
    });
    strips.current!.instanceColor!.needsUpdate = true;
    halos.commit(t);
  });
  return (
    <>
      <instancedMesh ref={strips} args={[undefined, undefined, LAYOUT.slivers.length]} frustumCulled={false}>
        <planeGeometry args={[0.2, 1.25]} />
        <meshBasicMaterial fog={false} />
      </instancedMesh>
      <primitive object={halos.mesh} />
    </>
  );
}

const SLOOPS = COURSE.moored.slice(1);
const BARGE = 0.72; // the barge is 15 m long; this canal takes a smaller one

/** A barge with its mast down and two rowing boats, tied to the mooring posts and rocking on the water. */
function Moored() {
  const barge = useMemo(() => COURSE.moored.slice(0, 1).map((b) => place(b.x, 0, b.z, { s: BARGE })), []);
  const sloops = useMemo(() => SLOOPS.map((b) => place(b.x, 0, b.z)), []);
  return (
    <>
      <Things
        name="tjalk"
        spot
        placements={barge}
        live={(t, out) => COURSE.moored.slice(0, 1).forEach((b, i) => place(b.x, -0.06 + Math.sin(t * 0.7) * 0.015, b.z, { yaw: Math.sin(t * 0.2) * 0.006, roll: Math.sin(t * 0.55) * 0.008, s: BARGE }, out[i]))}
      />
      <Things
        name="sloep"
        tint="#a39c92"
        spot
        placements={sloops}
        live={(t, out) =>
          SLOOPS.forEach((b, i) => place(b.x, 0.03 + Math.sin(t * 1.1 + i * 2) * 0.025, b.z, { yaw: (i % 2 ? Math.PI : 0) + Math.sin(t * 0.4 + i) * 0.04, roll: Math.sin(t * 0.9 + i * 1.7) * 0.035 }, out[i]))
        }
      />
    </>
  );
}

/** Everything that moves by itself: leaves, light behind curtains, moored boats, ducks, wind. */
export function CanalLife({ sim }: { sim: SimRef }) {
  useFrame((_, delta) => {
    const s = sim.current;
    sway.uBoat.value.set(s.x, 0, s.z);
    sway.uRustle.value += (Math.min(1, s.v / 1.8) - sway.uRustle.value) * (1 - Math.exp(-5 * Math.min(delta, 0.05)));
  });
  return (
    <>
      <Leaves sim={sim} />
      <Fallen />
      <Lamplight />
      <Moored />
      <CanalDucks sim={sim} />
    </>
  );
}
