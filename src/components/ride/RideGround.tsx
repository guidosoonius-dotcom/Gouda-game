"use client";

import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { kitBox } from "@/components/canal/kitBox";
import { rng } from "@/components/canal/layout";
import { stof } from "@/components/canal/library";
import { MATERIALS, sway } from "@/components/canal/materials";
import { rippleTexture } from "@/components/canal/mirror";
import { real, REAL_GLSL, UNMIRRORED } from "@/components/canal/real";
import { NOISE } from "@/components/canal/surface";
import { TUNING } from "@/game/tuning";
import { asset } from "@/lib/asset";
import { useGroundMaterial } from "./groundMaterial";
import { BRIDGE, HW, SUN, TOWN, WALK } from "./land";
import { ROAD } from "./sim";

/** The road and the land around it run from a little behind the start to past the mill. */
const LAND = { front: 60, back: -330 };
const f = (v: number) => v.toFixed(2);

/**
 * Deep green-brown water with a February sky in it: long lanes of wind between calm stretches, a slope
 * field of small waves (`mirror.ts`), the bank mirrored along the edge, and there the last thin sheets of ice.
 */
function useWaterMaterial() {
  return useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: "#26302a", metalness: 0, roughness: 0.06, envMapIntensity: 1 });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, stof, real, { uTime: sway.uTime, uRipple: { value: rippleTexture() } });
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWater;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWater = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>
        varying vec3 vWater;
        uniform float uTime;
        uniform sampler2D uRipple;
        ${NOISE}
        ${REAL_GLSL}
        // sheets of ice: cells with straight cracks between them (distance to the nearest crack, and which sheet)
        vec2 sheets(vec2 p) {
          vec2 c = floor(p), f = p - c;
          float a = 9.0, b = 9.0, id = 0.0;
          for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
            vec4 r = pick(c + vec2(x, y));
            float d = length(vec2(x, y) + 0.1 + 0.8 * r.xy - f);
            if (d < a) { b = a; a = d; id = r.z; } else b = min(b, d);
          }
          return vec2(b - a, id);
        }`)
        .replace(
          "#include <map_fragment>",
          `vec2 w = vWater.xz;
          float off = -w.x - ${f(HW + 2.3)};                                   // metres from the bank of the Gouwe
          float gouwe = step(w.x, 0.0) * step(${f(BRIDGE.from)}, w.y);
          float wind = smoothstep(0.32, 0.68, 0.6 * vnoise(vec2(w.x * 0.11 + uTime * 0.03, w.y * 0.035)) + 0.4 * vnoise(w * vec2(0.4, 0.13)));
          vec2 s1 = texture2D(uRipple, w * 0.17 + uTime * vec2(0.012, 0.008)).rg * 2.0 - 1.0;
          vec2 s2 = texture2D(uRipple, w.yx * 0.43 + uTime * vec2(-0.017, 0.012)).gr * 2.0 - 1.0;
          vec2 s3 = texture2D(uRipple, w * 1.13 + uTime * vec2(0.02, -0.03)).rg * 2.0 - 1.0;
          float calm = mix(1.0, 0.25 + 0.75 * smoothstep(0.0, 4.0, off), gouwe);
          vec2 slope = (s1 * 0.05 + s2 * 0.06 * (0.35 + wind) + s3 * 0.07 * wind) * calm;
          float ice = 0.0, crack = 0.0;
          float shore = mix(0.8, off, gouwe);
          float lies = 1.5 + 2.6 * vnoise(vec2(w.y * 0.13, 5.0)) * smoothstep(0.35, 0.6, vnoise(vec2(w.y * 0.05, 9.0)));
          if (shore < lies + 1.5) {
            vec2 c = sheets(w * 0.8 + 0.25 * vec2(vnoise(w * 0.9), vnoise(w * 0.9 + 5.0)));
            ice = smoothstep(0.05, -0.05, shore - lies + (c.y - 0.5) * 2.4) * smoothstep(0.02, 0.05, c.x) * smoothstep(0.42, 0.55, vnoise(vec2(w.y * 0.05, 9.0)) + 0.25 * (c.y - 0.5));
            crack = c.y;
          }
          float frost = ice * (0.55 + 0.45 * smoothstep(0.3, 0.7, vnoise(w * 2.1 + crack * 40.0)));
          slope *= 1.0 - ice;
          diffuseColor.rgb = mix(diffuseColor.rgb * (0.8 + 0.4 * vnoise(w * 0.05)), vec3(0.27, 0.31, 0.33) * (0.75 + 0.5 * crack), frost * 0.75);`,
        )
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(mix(0.05, 0.13, wind), 0.42, frost);")
        .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = normalize((viewMatrix * vec4(-slope.x, 1.0, -slope.y, 0.0)).xyz);")
        .replace(
          "#include <opaque_fragment>",
          `// from this high the water would hardly mirror at all; the sky in it is what makes it water
          vec3 eye = normalize(vWater - cameraPosition), up3 = normalize(vec3(-slope.x, 1.0, -slope.y));
          vec3 seen = reflect(eye, up3);
          vec3 sky = mix(vec3(0.62, 0.56, 0.47), vec3(0.13, 0.22, 0.36), smoothstep(0.05, 0.75, seen.y));
          sky += vec3(1.0, 0.74, 0.42) * 0.5 * pow(max(dot(seen, normalize(vec3(${SUN.map((v) => v.toFixed(1)).join(", ")}))), 0.0), 9.0);
          // along the bank it mirrors reeds and mud instead
          float under = gouwe * smoothstep(2.4, 0.1, off + slope.x * 9.0);
          // or, on a fast phone, what really stands on the bank (canal/real.ts)
          vec3 trust;
          vec4 mirrored = realAt(vWater, -eye, normalize(vec3(seen.x, abs(seen.y) + 0.02, seen.z)), 0.02, trust);
          sky = mix(mix(sky, vec3(0.075, 0.062, 0.038), under * 0.85), sky * (1.0 - mirrored.a) + mirrored.rgb, trust.x);
          float look = 0.13 + 0.87 * pow(1.0 - max(dot(-eye, up3), 0.0), 3.0);
          outgoingLight = mix(outgoingLight, outgoingLight * 0.6 + sky * look, 1.0 - frost * 0.85);
          #include <opaque_fragment>`,
        );
    };
    return m;
  }, []);
}

/** The bridge deck: generated weathered planks across the road. */
export function usePlanks(width: number, length: number) {
  const { gl } = useThree();
  const planks = useTexture(asset("/img/rit/planken.webp"));
  return useMemo(() => {
    const t = planks.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    const tile = TUNING.ride.look.plankTile;
    t.repeat.set(width / tile, length / tile);
    return new THREE.MeshStandardMaterial({ map: t, color: "#d8d0c4", roughness: 0.9 });
  }, [planks, gl, width, length]);
}

/** Pavements a step above the street, behind kerbs of worn blue stone. */
function Pavements({ ground }: { ground: THREE.Material }) {
  const ends = { left: WALK.leftTo, right: ROAD.millZ - 46 };
  const kerbs = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const r = rng(31);
    for (const [side, to] of [[-1, ends.left], [1, ends.right]] as const)
      for (let z = TOWN; z > to; ) {
        const l = 0.85 + r() * 0.35;
        const tone = new THREE.Color("#6d6f6e").multiplyScalar(0.72 + r() * 0.5);
        parts.push(kitBox(WALK.kerb, WALK.high + 0.06, l - 0.012, `#${tone.getHexString()}`, "plaster").rotateY((r() - 0.5) * 0.012).translate(side * (HW + WALK.kerb / 2), WALK.high / 2 - 0.02 + (r() - 0.5) * 0.012, z - l / 2));
        z -= l;
      }
    return mergeGeometries(parts)!;
  }, [ends.left, ends.right]);
  useEffect(() => () => kerbs.dispose(), [kerbs]);
  return (
    <>
      <mesh geometry={kerbs} material={MATERIALS.flat} castShadow receiveShadow />
      {([[-1, ends.left, WALK.left], [1, ends.right, WALK.right]] as const).map(([side, to, wide]) => (
        <mesh key={side} rotation-x={-Math.PI / 2} position={[side * (HW + WALK.kerb / 2 + (wide + 1) / 2), WALK.high, (TOWN + to) / 2]} receiveShadow material={ground}>
          <planeGeometry args={[wide + 1, TOWN - to]} />
        </mesh>
      ))}
    </>
  );
}

/** Polder and road (all painted by one ground material), and the water that lies lower: the Gouwe and the ditches. */
export function Ground() {
  const ground = useGroundMaterial();
  const water = useWaterMaterial();
  const len = LAND.front - LAND.back;
  const mid = (LAND.front + LAND.back) / 2;
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, mid]} receiveShadow material={ground} layers={UNMIRRORED}>
        <planeGeometry args={[280, len + 100]} />
      </mesh>
      <Pavements ground={ground} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.32, mid]} receiveShadow material={water} layers={UNMIRRORED}>
        <planeGeometry args={[280, len + 100]} />
      </mesh>
    </>
  );
}
