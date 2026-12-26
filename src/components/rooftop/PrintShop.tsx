"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { kitBox } from "@/components/canal/kitBox";
import { spotCaster, useModel } from "@/components/canal/Kit";
import { MATERIALS } from "@/components/canal/materials";
import { asset } from "@/lib/asset";
import { ALLEY, OPEN, SKYLIGHT, knock, pressing, underDoor } from "./arrive";
import { HOUSES, RIDGE_Z, houseAt, roofAt } from "./layout";
import { PANE, createPane } from "./pane";
import type { RoofSim } from "./sim";

const roof = HOUSES[houseAt(SKYLIGHT.x)];
/** How steep that roof is: the skylight lies in it. */
export const PITCH = Math.atan(roof.slope);
const DEPTH = 9.5;
/** Where light gets out at the back door: under the leaf, and past the paper over it. */
const chinks = mergeGeometries([
  new THREE.PlaneGeometry(0.93, 0.024).rotateY(-Math.PI / 2).translate(-0.04, 0.16, 0),
  new THREE.PlaneGeometry(0.018, 0.3).rotateY(-Math.PI / 2).translate(-0.074, 2.38, 0.448),
  new THREE.PlaneGeometry(0.42, 0.014).rotateY(-Math.PI / 2).translate(-0.074, 2.215, 0.24),
]);

/** Hendrik's print shop from outside: the skylight at the end of the run, and the back door in the alley for whoever is late. */
export function PrintShop({ sim }: { sim: React.RefObject<RoofSim> }) {
  const model = useModel("drukkerij");
  const [curb, casement, frame, leaf] = useMemo(() => ["Dakraam", "Klep", "Achterdeur", "Blad"].map((n) => model.getObjectByName(n)!), [model]);
  const shop = useTexture(asset("/img/rooftop/drukkerij.webp"));
  const pane = useMemo(() => {
    shop.colorSpace = THREE.SRGBColorSpace;
    shop.anisotropy = 4;
    return createPane(shop);
  }, [shop]);
  useEffect(() => () => pane.material.dispose(), [pane]);
  const ground = useMemo(() => kitBox(ALLEY.w + 0.1, 0.06, DEPTH, "#3d3b38", "cobble"), []);
  useEffect(() => () => ground.dispose(), [ground]);
  const light = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(() => {
    const e = sim.current.end;
    casement.rotation.x = -OPEN * (e?.casement ?? 0);
    const u = pane.uniforms;
    u.uCurtain.value = e?.curtain ?? 0;
    u.uLamp.value = e ? e.lamp : 1;
    u.uBeat.value = pressing(e);
    // the leaf jumps in its frame at every blow
    leaf.rotation.y = e?.kind === "steeg" ? 0.012 * Math.max(0, 1 - knock(e) * 1.6) : 0;
    light.current?.color.setRGB(1, 0.62, 0.26).multiplyScalar(2.6 * underDoor(e));
  });

  return (
    <>
      <group position={[SKYLIGHT.x, roofAt(SKYLIGHT.x, SKYLIGHT.down), RIDGE_Z + SKYLIGHT.down]} rotation-x={PITCH}>
        <primitive ref={spotCaster} object={curb} />
        <primitive ref={spotCaster} object={casement}>
          <mesh material={pane.material} position={[0, 0.036, (SKYLIGHT.l + 0.05) / 2]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[PANE.w, PANE.l]} />
          </mesh>
        </primitive>
      </group>
      <group position={[ALLEY.door.x, 0, ALLEY.door.z]}>
        <primitive object={frame} />
        <primitive object={leaf} />
        <mesh geometry={chinks}>
          <meshBasicMaterial ref={light} />
        </mesh>
      </group>
      <mesh geometry={ground} material={MATERIALS.flat} position={[ALLEY.x, 0, RIDGE_Z]} receiveShadow />
    </>
  );
}
