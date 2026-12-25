"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { asset } from "@/lib/asset";
import { TUNING } from "@/game/tuning";

/**
 * The old town beyond the row of roofs: a painted skyline (Sint-Jan, the town hall, the Waag, the
 * roofs in between) hung between the 3D houses and the sky. It rides along with the camera like
 * the sky, at a nearer distance, so the 3D roofs pass in front of it and it fills the dark gap on
 * the left of the screen. One textured plane: no measurable cost.
 */
export function RoofSkyline() {
  const { camera } = useThree();
  const map = useTexture(asset("/img/rooftop/skyline.webp"));
  const rig = useRef<THREE.Group>(null);
  const S = TUNING.rooftop.skyline;
  const image = map.image as { width: number; height: number };
  useMemo(() => void (map.colorSpace = THREE.SRGBColorSpace), [map]);

  // the camera looks along +X: keep the painting straight ahead, at the same distance
  useFrame(() => rig.current?.position.set(camera.position.x, 0, camera.position.z));

  return (
    <group ref={rig} rotation-y={-Math.PI / 2}>
      <mesh position={[S.side, S.y, -S.dist]} renderOrder={-9}>
        <planeGeometry args={[S.width, S.width * (image.height / image.width)]} />
        <meshBasicMaterial map={map} color={S.tint} transparent fog={false} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}
