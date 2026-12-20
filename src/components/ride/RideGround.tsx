"use client";

import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useWetStreet } from "@/components/canal/WetStreet";
import { TUNING } from "@/game/tuning";
import { ROAD } from "./sim";

const HW = ROAD.halfWidth;
const BRIDGE = ROAD.stretches.find((s) => s.kind === "brug")!;
/** Where the town begins, just past the guard post (as in RideWorld). */
const TOWN = BRIDGE.to - 10;
/** The road and the land around it run from a little behind the start to past the mill. */
export const LAND = { front: 60, back: -330 };
const NOISE = `
  float rh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float rn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(rh(i), rh(i + vec2(1.0, 0.0)), f.x), mix(rh(i + vec2(0.0, 1.0)), rh(i + vec2(1.0, 1.0)), f.x), f.y); }`;

function tiled(t: THREE.Texture, gl: THREE.WebGLRenderer) {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  t.needsUpdate = true;
  return t;
}

/**
 * One material paints the whole polder in world space: winter grass (generated texture, sampled at
 * two scales so the repeat does not show), the sandy road with two wheel ruts and a ragged edge,
 * damp banks, and holes cut where the Gouwe and the ditch under the bridge lie lower.
 */
function useGroundMaterial() {
  const { gl } = useThree();
  const [grass, sand] = useTexture(["/img/rit/gras.webp", "/img/rit/zand.webp"]);
  return useMemo(() => {
    tiled(grass, gl);
    tiled(sand, gl);
    const T = TUNING.ride.look;
    const m = new THREE.MeshStandardMaterial({ map: grass, roughness: 0.97, envMapIntensity: 0.45 });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        uSand: { value: sand },
        uHW: { value: HW },
        uRut: { value: TUNING.ride.cartHalfWidth },
        uBridge: { value: new THREE.Vector2(BRIDGE.to, BRIDGE.from) },
        uTile: { value: new THREE.Vector2(T.grassTile, T.sandTile) },
        uHoles: { value: ROAD.holes.map((h) => new THREE.Vector3(h.x, h.z, h.r)) },
        uTown: { value: new THREE.Vector3(TOWN, ROAD.millZ + 12, -HW - 4) },
      });
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vGround;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          varying vec3 vGround;
          uniform sampler2D uSand;
          uniform float uHW, uRut;
          uniform vec2 uBridge, uTile;
          uniform vec3 uTown;
          uniform vec3 uHoles[${ROAD.holes.length}];
          float vPuddle;
          ${NOISE}`,
        )
        .replace(
          "#include <map_fragment>",
          `vec2 p = vGround.xz;
          float big = rn(p * 0.045) * 0.6 + rn(p * 0.17 + 7.0) * 0.4;
          // water: the Gouwe on the left until the bridge, and the ditch the bridge crosses
          float bank = uHW + 2.3 + (rn(vec2(p.y * 0.35, 3.0)) - 0.5) * 0.9;
          float gouwe = -p.x - bank;
          float ditch = min(p.y - uBridge.x - 1.2, uBridge.y - 1.2 - p.y);
          float river = p.y > uBridge.y ? gouwe : -9.0;
          if (max(river, ditch) > 0.0) discard;
          vec3 g = texture2D(map, p / uTile.x).rgb;
          vec3 g2 = texture2D(map, p.yx / (uTile.x * 3.1) + 0.37).rgb;
          g = mix(g, g2, 0.4) * (0.78 + 0.38 * big);
          // the road: sand with a ragged edge, two ruts where the wheels run, puddle-dark hollows
          float side = sign(p.x) * 5.0;
          float edge = uHW + 0.1 + (rn(vec2(p.y * 1.7, side)) - 0.5) * 0.3 + (rn(vec2(p.y * 6.0, side + 2.0)) - 0.5) * 0.16;
          float road = 1.0 - smoothstep(edge - 0.25, edge + 0.12, abs(p.x));
          vec3 s = texture2D(uSand, p / uTile.y).rgb * vec3(0.78, 0.73, 0.66) * (0.88 + 0.2 * big);
          // two ruts where every wheel runs, a lighter crown between them
          float rut = exp(-pow(abs(p.x) - uRut, 2.0) * 34.0) * (0.6 + 0.4 * rn(p * vec2(1.5, 0.25)));
          float crown = exp(-p.x * p.x * 1.4);
          s *= (1.0 - 0.34 * rut) * (1.0 + 0.06 * crown);
          // the holes: a ring of churned dark mud, a sharp wet lip, and a puddle that mirrors the sky
          vPuddle = 0.0;
          float mud = 0.0;
          float lip = 0.0;
          for (int i = 0; i < ${ROAD.holes.length}; i++) {
            vec2 d = (p - uHoles[i].xy) / vec2(1.0, 0.72);
            float l = length(d);
            float r = uHoles[i].z * (0.92 + 0.26 * rn(d / (l + 1e-3) * 1.6 + float(i) * 3.1));
            vPuddle = max(vPuddle, smoothstep(r, r * 0.84, l));
            mud = max(mud, smoothstep(r * 1.8, r * 0.95, l) * (0.75 + 0.25 * rn(p * 5.0)));
            lip = max(lip, exp(-pow((l - r) / (r * 0.1), 2.0)));
          }
          s = mix(s, s * vec3(0.4, 0.36, 0.31), mud);
          s *= 1.0 - 0.5 * lip;
          s = mix(s, vec3(0.2, 0.21, 0.22), vPuddle);
          // the verge between road and grass is trodden and darker; the banks are damp mud
          float verge = smoothstep(edge + 0.9, edge + 0.1, abs(p.x)) * (1.0 - road);
          g = mix(g, g * vec3(0.78, 0.72, 0.62), verge * 0.7);
          float damp = smoothstep(-0.9, 0.0, max(river, ditch));
          g = mix(g, vec3(0.16, 0.14, 0.11), damp * 0.75);
          // in town the verges are trodden sand and cinders up to the houses; the mill keeps its green
          float town = smoothstep(uTown.x + 5.0, uTown.x - 3.0, p.y) * (1.0 - step(p.y, uTown.y) * step(p.x, uTown.z));
          g = mix(g, s * vec3(0.72, 0.7, 0.68) * (0.85 + 0.3 * rn(p * 0.9)), town * 0.9);
          diffuseColor.rgb *= mix(g, s, road);`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
          roughnessFactor = mix(roughnessFactor, 0.04, vPuddle);`,
        )
        .replace(
          "#include <metalnessmap_fragment>",
          `#include <metalnessmap_fragment>
          metalnessFactor = mix(metalnessFactor, 0.55, vPuddle);`,
        );
    };
    return m;
  }, [grass, sand, gl]);
}

/** Grey-green water under a February sky, with slow ripples in several sizes. */
function useWaterMaterial() {
  return useMemo(() => {
    const time = { value: 0 };
    const m = new THREE.MeshStandardMaterial({ color: "#4a5a5c", metalness: 0.35, roughness: 0.1, envMapIntensity: 1.1 });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWater;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWater = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWater;\nuniform float uTime;").replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        vec2 w = vWater.xz;
        vec2 rip = vec2(
          sin(w.x * 1.3 + w.y * 0.5 + uTime * 0.9) + 0.6 * sin(w.x * 3.9 - w.y * 2.1 - uTime * 1.5) + 0.3 * sin(w.x * 9.0 + w.y * 6.0 + uTime * 2.4),
          sin(w.y * 1.1 - w.x * 0.7 + uTime * 0.7) + 0.6 * sin(w.y * 3.3 + w.x * 2.7 + uTime * 1.2) + 0.3 * sin(w.y * 10.0 - w.x * 5.0 - uTime * 2.1));
        normal = normalize(normal + (viewMatrix * vec4(rip.x, 0.0, rip.y, 0.0)).xyz * 0.035);`,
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

/** Polder and road (puddles in the holes drawn by the ground shader), cobbled stretches, the Gouwe and the ditch. */
export function Ground() {
  const ground = useGroundMaterial();
  const { material: water, time } = useWaterMaterial();
  const cobbles = ROAD.stretches.filter((s) => s.kind === "keien");
  const wet = useWetStreet(1, HW * 2, "#e2d9cb");
  const mats = useMemo(
    () =>
      cobbles.map((s) => {
        const m = wet.clone();
        m.map = wet.map!.clone();
        m.map.repeat.set((HW * 2) / 4.4, (s.from - s.to) / 4);
        m.map.needsUpdate = true;
        return m;
      }),
    [wet, cobbles],
  );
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
      {cobbles.map((s, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[0, 0.012, (s.from + s.to) / 2]} receiveShadow material={mats[i]}>
          <planeGeometry args={[HW * 2 + 0.4, Math.min(s.from - s.to, len)]} />
        </mesh>
      ))}
    </>
  );
}
