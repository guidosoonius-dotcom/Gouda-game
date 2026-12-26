"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { asset } from "@/lib/asset";
import { stof } from "./library";
import { sway } from "./materials";
import { UNMIRRORED } from "./real";

interface Props {
  /** Folder in `public/img/` with `sky.webp` (what the camera sees) and `sky_env.webp` (all around). */
  from: string;
  /** Direction the camera looks, as a rotation about Y: 0 is down -Z, -PI/2 is along +X. */
  yaw?: number;
  /** Turns the painting alone, for a camera that only looks past it (the reflections keep their sun). A function
   *  when another part of it comes into view later on. */
  turn?: number | (() => number);
  /** Distance of the painting from the camera; keep it inside the camera's far plane. */
  dist: number;
  width: number;
  height: number;
  /** Height of the painting's centre above the ground. */
  y: number;
  /** Strength of the painting as environment map (reflections on water, glass, helmets). */
  env?: number;
  /** Multiplies the painting, and how much of its own colour is left (1: all), to sit it in the scene. */
  tint?: string;
  sat?: number;
  /** Colour the air has at the horizon, and up to which height of the painting (0 to 1) it reaches. */
  haze?: string;
  hazeTop?: number;
  /** From which height of the painting the haze thins out (a painting that hangs low has its horizon higher up). */
  hazeFrom?: number;
  /** How much of the camera's sideways motion the painting follows (1: none of it is seen). */
  follow?: number;
}

/**
 * A photographic sky hung far behind the scene. It follows the camera, so it has no parallax and never
 * shows an edge; the clouds slide and slowly change shape. The whole sky around it becomes the
 * environment map, so water, wet stones and glass reflect these clouds rather than a flat colour.
 */
export function Sky({ from, yaw = 0, turn = 0, dist, width, height, y, env = 1, tint = "#ffffff", sat = 1, haze, hazeTop = 0.4, hazeFrom = 0, follow = 1 }: Props) {
  const { gl, scene, camera } = useThree();
  const [sky, around] = useTexture([asset(`/img/${from}/sky.webp`), asset(`/img/${from}/sky_env.webp`)]);
  const rig = useRef<THREE.Group>(null);

  const material = useMemo(() => {
    sky.colorSpace = around.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map: sky, color: tint, fog: false, depthWrite: false, toneMapped: false });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        uTime: sway.uTime,
        uRnd: stof.uRnd,
        uHaze: { value: new THREE.Color(haze ?? "#000000") },
        uSky: { value: new THREE.Vector3(sat, haze ? hazeTop : 0, hazeFrom) },
      });
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uTime;\nuniform sampler2D uRnd;\nuniform vec3 uHaze;\nuniform vec3 uSky;\nvec2 soft(vec2 p) { vec2 i = floor(p), f = p - i; return textureLod(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0, 0.0).rg; }")
        .replace(
          "#include <map_fragment>",
          `vec2 q = vec2(0.03 + vMapUv.x * 0.94, vMapUv.y);
          q.x += 0.03 * sin(uTime * 0.006);
          q += (soft(q * vec2(9.0, 7.0) + uTime * vec2(0.02, 0.005)) - 0.5) * 0.011 * smoothstep(0.02, 0.25, vMapUv.y);
          vec3 sky = texture2D(map, q).rgb;
          diffuseColor.rgb *= mix(vec3(dot(sky, vec3(0.2126, 0.7152, 0.0722))), sky, uSky.x);
          if (uSky.y > 0.0) diffuseColor.rgb = mix(uHaze, diffuseColor.rgb, smoothstep(uSky.z, uSky.y, vMapUv.y + 0.03 * (soft(vMapUv * vec2(5.0, 3.0) + 3.0).x - 0.5)));`,
        );
    };
    m.customProgramCacheKey = () => "sky";
    return m;
  }, [sky, around, tint, sat, haze, hazeTop, hazeFrom]);
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const equirect = around.clone();
    equirect.mapping = THREE.EquirectangularReflectionMapping;
    equirect.needsUpdate = true;
    const map = pmrem.fromEquirectangular(equirect);
    scene.environment = map.texture;
    scene.environmentIntensity = env;
    // The painting looks along the camera; turn the environment so its moon sits in front as well.
    scene.environmentRotation.set(0, yaw, 0);
    return () => {
      scene.environment = null;
      scene.environmentRotation.set(0, 0, 0);
      map.dispose();
      equirect.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, around, env, yaw]);

  // dev aid: lets scripts read the renderer statistics (draw calls, triangles)
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __gl: gl, __scene: scene, __cam: camera });
  }, [gl, scene, camera]);

  useFrame(({ clock }) => {
    sway.uTime.value = clock.elapsedTime; // the one clock of everything that moves by itself in a scene
    const g = rig.current;
    if (!g) return;
    // Sideways is perpendicular to the view: x for a camera looking down Z, z for one looking along X.
    const sx = Math.cos(yaw), sz = -Math.sin(yaw);
    const side = camera.position.x * sx + camera.position.z * sz;
    const ahead = camera.position.x * -sz + camera.position.z * sx;
    g.position.set(sx * side * follow - sz * ahead, 0, sz * side * follow + sx * ahead);
    g.rotation.y = yaw + (typeof turn === "function" ? turn() : turn);
  });

  return (
    <group ref={rig}>
      <mesh position={[0, y, -dist]} renderOrder={-10} material={material} layers={UNMIRRORED}>
        <planeGeometry args={[width, height]} />
      </mesh>
    </group>
  );
}
