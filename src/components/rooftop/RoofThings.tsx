"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { kitBox } from "@/components/canal/kitBox";
import { Instanced, Model, spotCaster } from "@/components/canal/Kit";
import { MATERIALS } from "@/components/canal/materials";
import { rng } from "@/components/canal/layout";
import { ALLEYS, LADDER, SHEETS, TILES } from "./course";
import { GUTTER, HOUSES, RIDGE_Z, height, houseAt, roofAt } from "./layout";
import { SHEET_Z } from "./light";
import type { RoofSim } from "./sim";

type SimRef = React.RefObject<RoofSim>;
const Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), NONE = new THREE.Vector3(0, 0, 0);

// ---------- the ladder over the widest alley ----------

function Ladder() {
  const at = useMemo(() => {
    const { from, to } = ALLEYS[LADDER.alley];
    const z = RIDGE_Z + LADDER.dz;
    const a = new THREE.Vector3(from - 0.35, height(from - 0.1, z) + 0.03, z), b = new THREE.Vector3(to + 0.35, height(to + 0.1, z) + 0.03, z);
    const along = b.clone().sub(a);
    const length = along.length();
    const side = new THREE.Vector3(0, 0, 1);
    const m = new THREE.Matrix4().makeBasis(side, along.normalize(), side.clone().cross(along));
    return { position: a, quaternion: new THREE.Quaternion().setFromRotationMatrix(m), scale: [1, length / 3, 1] as [number, number, number] };
  }, []);
  return <Model name="dakladder" {...at} />;
}

// ---------- washing nobody took in ----------

const HIGH = { top: 1.85, hem: 0.16 };
/** A cloth on the line: it hangs in folds and stirs; with a searchlight behind it, it lights up like a lampshade. */
function Sheet({ sim, x, w }: { sim: SimRef; x: number; w: number }) {
  const [cloth, rest] = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, HIGH.top - HIGH.hem, 16, 6);
    return [g, Float32Array.from(g.attributes.position.array)];
  }, [w]);
  const posts = useMemo(
    () => kitMerge([-1, 1].map((s) => kitBox(0.07, HIGH.top + 0.12, 0.07, "#4a3a2a", "wood").translate(s * (w / 2 + 0.12), (HIGH.top + 0.12) / 2, 0)).concat(kitBox(w + 0.3, 0.015, 0.015, "#8b8474", "wood").translate(0, HIGH.top + 0.02, 0))),
    [w],
  );
  const material = useRef<THREE.MeshStandardMaterial>(null);
  useEffect(() => () => (cloth.dispose(), posts.dispose()), [cloth, posts]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const a = cloth.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const [px, py] = [rest[i * 3], rest[i * 3 + 1]];
      const free = 0.5 - py / (HIGH.top - HIGH.hem);
      a.setZ(i, free * (0.05 * Math.sin(px * 4.1 + x) + 0.07 * Math.sin(t * 1.1 + px * 1.3 + x) + 0.03 * Math.sin(t * 2.7 + px * 3.4)) + 0.02 * Math.sin(px * 9 + x));
      a.setY(i, py + 0.03 * Math.cos((px / w) * Math.PI * 4) * (0.5 - free));
    }
    a.needsUpdate = true;
    cloth.computeVertexNormals();
    const near = Math.max(0, ...sim.current.lights.map((l) => 1 - Math.abs(l.x - x) / (w / 2 + 2.6)));
    if (material.current) material.current.emissiveIntensity = 0.85 * near * near;
  });
  return (
    <group position={[x, roofAt(x, 0) + 0.06, SHEET_Z]} ref={spotCaster}>
      <mesh geometry={cloth} position-y={(HIGH.top + HIGH.hem) / 2} castShadow receiveShadow>
        <meshStandardMaterial ref={material} color="#a9a698" roughness={1} side={THREE.DoubleSide} emissive="#ffd9a0" emissiveIntensity={0} />
      </mesh>
      <mesh geometry={posts} material={MATERIALS.flat} castShadow />
    </group>
  );
}
const kitMerge = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts)!;

// ---------- loose tiles ----------

/** Of every loose spot: three tiles that lie askew, and the dark under them. */
const ASKEW = [
  { x: -0.17, z: 0.05, yaw: 0.2, up: 0.02, tip: -0.03 },
  { x: 0.09, z: -0.14, yaw: -0.16, up: 0.035, tip: 0.05 },
  { x: 0.13, z: 0.2, yaw: 0.42, up: 0.02, tip: -0.02 },
];
/** No two came out of the oven alike. */
const BAKED = [new THREE.Color(1.25, 1, 0.72), new THREE.Color(1, 0.96, 0.95), new THREE.Color(1.2, 0.9, 0.62)];
const SPOTS = TILES.map((q) => {
  const h = HOUSES[houseAt(q.x)];
  return { ...q, y: height(q.x, RIDGE_Z + q.dz), pitch: Math.atan(h.slope), tint: h.tint };
});

/** You see them in time if you look: clay that catches the moon at the wrong angle. Run over them and one goes down the roof. */
function LooseTiles({ sim }: { sim: SimRef }) {
  const r = useMemo(() => rng(77), []);
  const turns = useMemo(() => SPOTS.map(() => r() * 0.5 - 0.25), [r]);
  const gone = useRef<number[]>(SPOTS.map(() => -1));
  const placements = useMemo(() => SPOTS.flatMap(() => ASKEW.map(() => new THREE.Matrix4())), []);
  const tints = useMemo(() => SPOTS.flatMap(({ tint }) => ASKEW.map((_, j) => new THREE.Color(...tint).multiplyScalar(0.95 + j * 0.16).multiply(BAKED[j]))), []);
  const holes = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = new THREE.Matrix4();
    SPOTS.forEach((q, i) => holes.current!.setMatrixAt(i, m.compose(P.set(q.x, q.y + 0.012, RIDGE_Z + q.dz), Q.setFromEuler(E.set(q.pitch - Math.PI / 2, 0, 0)), ONE)));
    holes.current!.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <>
      <instancedMesh ref={holes} args={[undefined, undefined, SPOTS.length]} frustumCulled={false}>
        <planeGeometry args={[0.54, 0.6]} />
        <meshStandardMaterial color="#07080a" roughness={1} polygonOffset polygonOffsetFactor={-1} />
      </instancedMesh>
      <Instanced
        name="pan"
        placements={placements}
        tints={tints}
        live={(t, out) =>
          SPOTS.forEach((q, i) => {
            const state = sim.current.tiles[i];
            if (state < 2) gone.current[i] = -1;
            else if (gone.current[i] < 0) gone.current[i] = t;
            ASKEW.forEach((a, j) => {
              const m = out[i * ASKEW.length + j];
              const f = gone.current[i] < 0 ? 0 : Math.max(0, t - gone.current[i] - j * 0.09);
              // down the slope, faster and faster, and over the gutter
              const slid = 6 * f * f;
              const down = q.dz + (a.z + slid) * Math.cos(q.pitch);
              const over = Math.max(0, down - GUTTER);
              const yaw = turns[i] + a.yaw * (state ? 1.35 : 1) + f * (j - 1) * 2.4;
              Q.setFromEuler(E.set(q.pitch + a.tip + over * 1.6, 0, 0)).multiply(TURN.setFromAxisAngle(UP, yaw));
              P.set(q.x + a.x, q.y + a.up - (a.z + slid) * Math.sin(q.pitch) - over * over * 1.4, RIDGE_Z + Math.min(down, GUTTER + over * 0.5));
              m.compose(P, Q, f > 1.7 ? NONE : ONE);
            });
          })
        }
      />
    </>
  );
}
const TURN = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);

/** What the way over the roofs is made of besides the houses: a ladder, washing to hide behind, tiles to mind. */
export function RoofThings({ sim }: { sim: SimRef }) {
  return (
    <>
      <Ladder />
      {SHEETS.map((q) => (
        <Sheet key={q.x} sim={sim} {...q} />
      ))}
      <LooseTiles sim={sim} />
    </>
  );
}
