"use client";

import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { rippleTexture } from "@/components/canal/mirror";
import { TUNING } from "@/game/tuning";
import { BRIDGE, HW, tiled, useGroundMaterial } from "./groundMaterial";

/** The road and the land around it run from a little behind the start to past the mill. */
const LAND = { front: 60, back: -330 };
const f = (v: number) => v.toFixed(2);

/** Grey-green water under a February sky: a slope field of small waves (`mirror.ts`), glassy toward the reeds. */
function useWaterMaterial() {
  return useMemo(() => {
    const time = { value: 0 };
    const m = new THREE.MeshStandardMaterial({ color: "#7d8a86", metalness: 0.62, roughness: 0.07, envMapIntensity: 1.15 });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uTime: time, uRipple: { value: rippleTexture() } });
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWater;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWater = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWater;\nuniform float uTime;\nuniform sampler2D uRipple;").replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        vec2 w = vWater.xz;
        vec2 s1 = texture2D(uRipple, w * 0.09 + uTime * vec2(0.012, 0.008)).rg * 2.0 - 1.0;
        vec2 s2 = texture2D(uRipple, w.yx * 0.23 + uTime * vec2(-0.017, 0.012)).gr * 2.0 - 1.0;
        vec2 s3 = texture2D(uRipple, w * 0.61 + uTime * vec2(0.02, -0.03)).rg * 2.0 - 1.0;
        float calm = 0.35 + 0.65 * smoothstep(${f(HW + 2.4)}, ${f(HW + 6)}, -w.x);
        vec2 slope = (s1 * 0.12 + s2 * 0.09 + s3 * 0.05) * calm;
        normal = normalize((viewMatrix * vec4(-slope.x, 1.0, -slope.y, 0.0)).xyz);`,
      ).replace(
        "#include <opaque_fragment>",
        `// under the bank the water mirrors reeds and mud instead of the sky
        float under = smoothstep(${f(HW + 4.4)}, ${f(HW + 2.2)}, -vWater.x + slope.x * 9.0);
        outgoingLight *= mix(vec3(1.0), vec3(0.46, 0.43, 0.34), under * step(vWater.x, 0.0) * step(${f(BRIDGE.from)}, vWater.z));
        #include <opaque_fragment>`,
      );
    };
    return { material: m, time };
  }, []);
}

/** The bridge deck: generated weathered planks across the road. */
export function usePlanks(width: number, length: number) {
  const { gl } = useThree();
  const planks = useTexture("/img/rit/planken.webp");
  return useMemo(() => {
    const t = tiled(planks.clone(), gl);
    const tile = TUNING.ride.look.plankTile;
    t.repeat.set(width / tile, length / tile);
    return new THREE.MeshStandardMaterial({ map: t, color: "#d8d0c4", roughness: 0.9 });
  }, [planks, gl, width, length]);
}

/** Polder and road (all painted by one ground material), and the water that lies lower: the Gouwe and the ditches. */
export function Ground() {
  const ground = useGroundMaterial();
  const { material: water, time } = useWaterMaterial();
  useFrame((_, dt) => void (time.value += Math.min(dt, 0.05)));
  const len = LAND.front - LAND.back;
  const mid = (LAND.front + LAND.back) / 2;
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, mid]} receiveShadow material={ground}>
        <planeGeometry args={[280, len + 100]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.32, mid]} material={water}>
        <planeGeometry args={[280, len + 100]} />
      </mesh>
    </>
  );
}
