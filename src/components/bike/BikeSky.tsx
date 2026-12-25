"use client";

import { useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { Sky } from "@/components/canal/Sky";
import { asset } from "@/lib/asset";
import { STREET } from "./sim";

/**
 * The sky of the raid: smoke over the burning railway yard. Beyond the shelter stands the station,
 * dissolving into the haze: a painting after a postcard of Gouda's own station (two gabled pavilions,
 * round-arched windows, a glass veranda), not a photograph.
 */
export function BikeSky() {
  const station = useTexture(asset("/img/bike/station.webp"));
  useMemo(() => void (station.colorSpace = THREE.SRGBColorSpace), [station]);
  return (
    <>
      <Sky from="bike" dist={238} width={330} height={221} y={102} env={1.1} haze="#5d3a34" hazeTop={0.26} follow={0.92} />
      {/* at its real size (the haze is in the painting, so the scene's fog stays off it) */}
      <mesh position={[6, 6.6, STREET.shelterZ - 46]} renderOrder={-5}>
        <planeGeometry args={[40, 30]} />
        <meshBasicMaterial map={station} transparent depthWrite={false} fog={false} color="#b39d90" />
      </mesh>
    </>
  );
}
