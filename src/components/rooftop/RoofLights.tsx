"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useBeam } from "@/components/canal/Beam";
import { Post } from "@/components/canal/CanalGuards";
import { Cards } from "@/components/canal/cards";
import { SPOT_LAYER, spotOnly } from "@/components/canal/Kit";
import { TUNING } from "@/game/tuning";
import { lightX } from "./arrive";
import { TOWER, TOWERS } from "./course";
import { GUTTER, HOUSES, RIDGE_Z, TOWER_TOP, ridgeAt, roofAt, type RoofHouse } from "./layout";
import type { RoofSim } from "./sim";
import { headlights, torch } from "./streetLight";

const T = TUNING.rooftop;
const LENS = TOWERS.map((t) => new THREE.Vector3(t.x, TOWER.y, TOWER.z));
/** How bright a beam is where it lands. */
const BRIGHT = 11;
/** The two lamps of this scene: the number of lights never changes, what they are does (see `Lamps`). */
const HANDOVER = { torch: 62, tower: 86 };

/** The shaft of light in the air goes on this far past the ridge. */
const ON = 1.3;
const FAR = new THREE.Vector3();

/** Where the middle of beam `i` crosses the roofs. */
const aimOf = (i: number, s: RoofSim, out: THREE.Vector3) => {
  const x = lightX(i, s);
  return out.set(x, ridgeAt(x) + 0.35, RIDGE_Z);
};

/** One searchlight on its tower: the crew, the beam in the damp air, and its lens in `halo`. */
function Tower({ sim, i, halo }: { sim: React.RefObject<RoofSim>; i: number; halo: Cards }) {
  const beam = useBeam(T.light.r * 0.92 * ON, 0.7, "#ffe4b0");
  const foot = useMemo(() => LENS[i].clone().setY(TOWER_TOP), [i]);
  const aim = useRef(new THREE.Vector3());
  useFrame(({ camera }) => {
    const lens = LENS[i];
    beam.aim(lens, FAR.copy(aimOf(i, sim.current, aim.current)).sub(lens).multiplyScalar(ON).add(lens));
    // the lens flares when it looks our way
    const facing = Math.max(0, aim.current.clone().sub(lens).normalize().dot(camera.position.clone().sub(lens).normalize()));
    const size = 3.2 + 5 * facing * facing;
    halo.set(i, lens.x, lens.y, lens.z, size, size, 0.75 + 0.6 * facing);
  });
  return (
    <>
      <Post foot={foot} aim={aim} />
      <primitive object={beam.mesh} />
    </>
  );
}

/** What keeps the light off the street side is the ridge of every house, and what keeps the torch off the tiles its front. Only the shadow maps of the lamps see these. */
const wall = (h: RoofHouse, high: number, z: number) => new THREE.PlaneGeometry(h.x1 - h.x0, high).translate((h.x0 + h.x1) / 2, high / 2, z);
const ridges = mergeGeometries(HOUSES.flatMap((h) => [wall(h, h.ridge - 0.04, RIDGE_Z), wall(h, h.slope ? roofAt((h.x0 + h.x1) / 2, GUTTER) - 0.05 : h.ridge + 0.5, RIDGE_Z + GUTTER + 0.1)]));
function Ridges() {
  return (
    <mesh ref={(m) => void m?.layers.set(SPOT_LAYER)} geometry={ridges} castShadow frustumCulled={false}>
      <meshBasicMaterial side={THREE.DoubleSide} />
    </mesh>
  );
}

type Role = (s: RoofSim, lamp: THREE.SpotLight, target: THREE.Object3D) => void;
const tower = (i: number): Role => (s, lamp, target) => {
  aimOf(i, s, target.position);
  lamp.position.copy(LENS[i]);
  const away = lamp.position.distanceTo(target.position);
  // as wide where it crosses the ridge as the rules say; far along the row it comes in so flat that it may be narrower
  const flat = Math.abs(target.position.x - LENS[i].x) / away;
  lamp.angle = Math.atan((T.light.r * (1 - 0.45 * flat)) / away);
  lamp.penumbra = 0.35;
  lamp.color.setRGB(1, 0.75, 0.42);
  lamp.intensity = BRIGHT * away ** 1.5;
};
const TOWER_0 = tower(0), TOWER_1 = tower(1);

/**
 * Two lamps, whatever happens: one more would cost every surface of the whole run. The first is the near tower, and when that
 * is far behind you the headlights of the van; the second is the torch in the street, until the far tower takes over.
 */
function Lamps({ sim }: { sim: React.RefObject<RoofSim> }) {
  const lamps = useRef<(THREE.SpotLight | null)[]>([null, null]);
  const targets = useMemo(() => [new THREE.Object3D(), new THREE.Object3D()], []);
  const roles = useRef<[Role, Role]>([TOWER_0, torch]);
  useFrame(() => {
    const s = sim.current;
    const far = s.x > HANDOVER.tower && (s.lights[0].x < s.x - 12 || s.raid !== null);
    roles.current[0] = far ? headlights : TOWER_0;
    roles.current[1] = s.x > HANDOVER.torch && s.patrol.on < 0.03 ? TOWER_1 : s.x < HANDOVER.torch ? torch : roles.current[1];
    roles.current.forEach((role, i) => {
      const lamp = lamps.current[i];
      if (!lamp) return;
      role(s, lamp, targets[i]);
      targets[i].updateMatrixWorld();
    });
  });
  return (
    <>
      {targets.map((target, i) => (
        <group key={i}>
          <primitive object={target} />
          <spotLight ref={(l) => (spotOnly(l), void (lamps.current[i] = l))} target={target} intensity={0} angle={0.2} distance={90} decay={1.5} castShadow={TUNING.gfx.spotShadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-camera-near={1} />
        </group>
      ))}
    </>
  );
}

/** The searchlights on the lookout towers, the glare of their lenses, and where all that light falls. */
export function RoofLights({ sim }: { sim: React.RefObject<RoofSim> }) {
  const halo = useMemo(() => {
    const cards = new Cards(TOWERS.length, "halo");
    TOWERS.forEach((_, i) => cards.color(i, 1, 0.78, 0.42));
    return cards;
  }, []);
  useEffect(() => () => halo.dispose(), [halo]);
  useFrame(({ clock }) => halo.commit(clock.elapsedTime));
  return (
    <>
      {TOWERS.map((_, i) => (
        <Tower key={i} sim={sim} i={i} halo={halo} />
      ))}
      <primitive object={halo.mesh} />
      <Ridges />
      <Lamps sim={sim} />
    </>
  );
}
