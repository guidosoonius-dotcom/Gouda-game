"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useModel } from "@/components/canal/Kit";
import { DOOR } from "./door";
import type { Stage } from "./stage";

/** How far the leaves stand open (radians), and how bright the one lamp behind them is. */
const OPEN = 1.75;
const LAMP = 17;

/** The word on the board over the door. */
function useBoard() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 96;
    const g = c.getContext("2d")!;
    g.fillStyle = "#1c2a3c";
    g.fillRect(0, 0, 512, 96);
    g.strokeStyle = "#e9e2d0";
    g.lineWidth = 5;
    g.strokeRect(6, 6, 500, 84);
    g.fillStyle = "#e9e2d0";
    g.font = "bold 54px 'Archivo Narrow', 'Arial Narrow', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("SCHUILKELDER", 256, 52);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/** The house with the cellar: two leaves that stand open, stairs going down behind them, and light from a single lamp. */
export function Shelter({ stage }: { stage: React.RefObject<Stage> }) {
  const house = useModel("schuilkelder");
  const board = useBoard();
  const leaves = useMemo(() => ["DoorL", "DoorR"].map((name) => house.getObjectByName(name)!), [house]);
  const lamp = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    const { door } = stage.current.end;
    leaves.forEach((leaf, i) => void (leaf.rotation.y = (i ? OPEN : -OPEN) * door));
    // (it stays in the scene when the door is shut: one light fewer would recompile every shader)
    const t = clock.elapsedTime;
    lamp.current!.intensity = LAMP * door * (0.95 + 0.05 * Math.sin(t * 7.3) * Math.sin(t * 2.1));
  });
  return (
    <group position={[DOOR.x, 0, DOOR.z]}>
      <primitive object={house} />
      <mesh position={[-0.09, 3.55, 0]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[3.2, 0.6]} />
        <meshStandardMaterial map={board} emissive="#e9e2d0" emissiveMap={board} emissiveIntensity={0.35} roughness={0.8} />
      </mesh>
      <pointLight ref={lamp} position={[0.42, 1.95, 0]} color="#ffc27a" intensity={LAMP} distance={9} decay={1.8} />
    </group>
  );
}
