"use client";

import { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { TUNING } from "@/game/tuning";
import { useGameStore } from "@/store/useGameStore";
import { ROAD } from "./sim";

export const HW = ROAD.halfWidth;
export const BRIDGE = ROAD.stretches.find((s) => s.kind === "brug")!;
/** Where the town begins, just past the guard post. */
export const TOWN = BRIDGE.to - 10;
const NOISE = `
  float rh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float rn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(rh(i), rh(i + vec2(1.0, 0.0)), f.x), mix(rh(i + vec2(0.0, 1.0)), rh(i + vec2(1.0, 1.0)), f.x), f.y); }`;

export function tiled(t: THREE.Texture, gl: THREE.WebGLRenderer) {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  t.needsUpdate = true;
  return t;
}

/** Ditches between the fields, to the right of the road: where they run (z) and how wide they are. */
export const DITCHES = [-12, -64, -112, -164];

/**
 * One material paints the whole polder in world space, so nothing has a hard edge: winter grass with
 * frost in its hollows, the sandy road with two wheel ruts, cobbles whose stones stand out of the
 * sand where a paved stretch begins, brick pavements in town, the potholes (in sand and cobbles
 * alike), damp banks, and holes cut where the Gouwe and the ditches lie lower. With "Hoge
 * beeldkwaliteit" the brightness of the textures becomes relief.
 */
export function useGroundMaterial() {
  const { gl } = useThree();
  const hifi = useGameStore((s) => s.settings.hifi);
  const [grass, sand, cobble] = useTexture(["/img/rit/gras.webp", "/img/rit/zand.webp", "/img/bike/cobble.webp"]);
  return useMemo(() => {
    const stone = tiled(cobble.clone(), gl);
    tiled(grass, gl);
    tiled(sand, gl);
    const T = TUNING.ride.look;
    const paved = ROAD.stretches.filter((s) => s.kind === "keien");
    const m = new THREE.MeshStandardMaterial({ map: grass, roughness: 0.97, envMapIntensity: 0.6 });
    if (hifi) m.defines = { RELIEF: "" };
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        uSand: { value: sand },
        uCobble: { value: stone },
        uHW: { value: HW },
        uRut: { value: TUNING.ride.cartHalfWidth },
        uBridge: { value: new THREE.Vector2(BRIDGE.to, BRIDGE.from) },
        uTile: { value: new THREE.Vector2(T.grassTile, T.sandTile) },
        uHoles: { value: ROAD.holes.map((h) => new THREE.Vector3(h.x, h.z, h.r)) },
        uPaved: { value: paved.map((s) => new THREE.Vector2(s.from, s.to)) },
        uDitches: { value: DITCHES },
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
          uniform sampler2D uCobble;
          uniform float uHW, uRut;
          uniform vec2 uBridge, uTile;
          uniform vec3 uTown;
          uniform vec3 uHoles[${ROAD.holes.length}];
          uniform vec2 uPaved[${paved.length}];
          uniform float uDitches[${DITCHES.length}];
          float vPuddle;
          float vDamp;
          float vHeight;
          vec3 gLift(vec3 pos, vec3 n, float h) {
            vec3 sx = dFdx(pos), sy = dFdy(pos);
            vec3 r1 = cross(sy, n), r2 = cross(n, sx);
            float det = dot(sx, r1);
            return normalize(abs(det) * n - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2));
          }
          ${NOISE}`,
        )
        .replace(
          "#include <map_fragment>",
          `vec2 p = vGround.xz;
          float big = rn(p * 0.045) * 0.6 + rn(p * 0.17 + 7.0) * 0.4;
          float fine = rn(p * 2.3) * 0.6 + rn(p * 6.7) * 0.4;
          // water: the Gouwe on the left until the bridge, the ditch the bridge crosses, and the ditches between the fields
          float bank = uHW + 2.3 + (rn(vec2(p.y * 0.35, 3.0)) - 0.5) * 0.9;
          float gouwe = -p.x - bank;
          float ditch = min(p.y - uBridge.x - 1.2, uBridge.y - 1.2 - p.y);
          float river = p.y > uBridge.y ? gouwe : -9.0;
          float sloot = -9.0;
          for (int i = 0; i < ${DITCHES.length}; i++) sloot = max(sloot, 0.75 + (rn(vec2(p.x * 0.3, float(i))) - 0.5) * 0.5 - abs(p.y - uDitches[i] - (rn(vec2(p.x * 0.05, 9.0)) - 0.5) * 3.0));
          sloot = min(sloot, p.x - uHW - 3.4);
          float wet = max(max(river, ditch), sloot);
          if (wet > 0.0) discard;
          vec3 g = texture2D(map, p / uTile.x).rgb;
          vec3 g2 = texture2D(map, p.yx / (uTile.x * 3.1) + 0.37).rgb;
          g = mix(g, g2, 0.4) * (0.72 + 0.48 * big);
          // fields: each strip between two ditches was mown and grazed differently
          g *= mix(vec3(0.92, 0.98, 0.86), vec3(1.08, 1.0, 0.88), rn(vec2(floor(p.y / 26.0), 3.0)));
          // frost that the thin sun has not reached yet
          float frost = smoothstep(0.5, 0.78, big * 0.75 + fine * 0.35) * smoothstep(0.02, 0.22, dot(g, vec3(0.333)));
          g = mix(g, vec3(0.5, 0.54, 0.53), frost * 0.27);
          vHeight = dot(g, vec3(0.333)) * 0.05;

          // the road: sand with a ragged edge, two ruts where the wheels run, puddle-dark hollows
          float side = sign(p.x) * 5.0;
          float edge = uHW + 0.1 + (rn(vec2(p.y * 1.7, side)) - 0.5) * 0.3 + (rn(vec2(p.y * 6.0, side + 2.0)) - 0.5) * 0.16;
          float road = 1.0 - smoothstep(edge - 0.25, edge + 0.12, abs(p.x));
          vec3 sandTex = texture2D(uSand, p / uTile.y).rgb;
          vec3 s = sandTex * vec3(0.78, 0.73, 0.66) * (0.84 + 0.28 * big);
          float rut = exp(-pow(abs(p.x) - uRut, 2.0) * 34.0) * (0.6 + 0.4 * rn(p * vec2(1.5, 0.25)));
          float crown = exp(-p.x * p.x * 1.4);
          s *= (1.0 - 0.38 * rut) * (1.0 + 0.06 * crown);
          float sandH = dot(sandTex, vec3(0.333)) * 0.06 - rut * 0.03;

          // cobbles: the stones stand out of the sand; where a paved stretch begins or frays at the
          // sides, sand still fills the joints and only the heads show
          vec3 stoneTex = texture2D(uCobble, p / 3.1).rgb;
          float head = smoothstep(0.015, 0.11, dot(stoneTex, vec3(0.333)));
          float pave = 0.0;
          for (int i = 0; i < ${paved.length}; i++) {
            float along = min(uPaved[i].x - p.y, p.y - uPaved[i].y);
            pave = max(pave, smoothstep(-1.6, 2.6, along + (fine - 0.5) * 1.6));
          }
          pave *= 1.0 - smoothstep(edge - 0.55, edge + 0.25, abs(p.x) + (fine - 0.5) * 0.4) * (1.0 - step(p.y, uTown.x + 1.0));
          vec3 st = stoneTex * vec3(1.5, 1.44, 1.36) * (0.8 + 0.36 * big) * (1.0 - 0.16 * rut);
          float shows = smoothstep(0.0, 0.32, pave * 1.5 - (1.0 - head) * 0.75);
          float stones = shows * step(0.01, pave);
          s = mix(s, st, stones);
          float lay = mix(sandH, head * 0.05, stones);

          // the holes: a ring of churned dark mud, a sharp wet lip, and a puddle that mirrors the sky
          vPuddle = 0.0;
          float mud = 0.0;
          float lip = 0.0;
          float sky = 1.0; // the far side of a puddle mirrors what stands behind it, the near side the sky
          for (int i = 0; i < ${ROAD.holes.length}; i++) {
            vec2 d = (p - uHoles[i].xy) / vec2(1.0, 0.72);
            float l = length(d);
            float r = uHoles[i].z * (0.92 + 0.26 * rn(d / (l + 1e-3) * 1.6 + float(i) * 3.1));
            vPuddle = max(vPuddle, smoothstep(r, r * 0.84, l));
            if (l < r) sky = smoothstep(-0.75, 0.15, d.y / r + 0.35 * (rn(vec2(p.x * 5.0, float(i))) - 0.5));
            mud = max(mud, smoothstep(r * 1.8, r * 0.95, l) * (0.75 + 0.25 * rn(p * 5.0)));
            lip = max(lip, exp(-pow((l - r) / (r * 0.1), 2.0)));
          }
          s = mix(s, mix(s, sandTex * 0.7, 0.6 * step(0.3, mud)) * vec3(0.54, 0.49, 0.43), mud * 0.9);
          s *= 1.0 - (0.38 + 0.25 * stones) * lip;
          s = mix(s, vec3(0.34, 0.35, 0.35) * mix(0.42, 1.1, sky), vPuddle);
          lay = mix(lay, sandH - 0.05, mud) + lip * 0.03;

          // the verge between road and grass is trodden and darker; the banks are damp mud
          float verge = smoothstep(edge + 0.9, edge + 0.1, abs(p.x)) * (1.0 - road);
          g = mix(g, g * vec3(0.78, 0.72, 0.62), verge * 0.7);
          float damp = smoothstep(-0.9, 0.0, wet);
          g = mix(g, vec3(0.13, 0.11, 0.085), damp * 0.8);
          // in town the verges are cobbled up to the houses, dirty along the walls; the mill keeps its green
          float town = smoothstep(uTown.x + 3.0, uTown.x - 2.0, p.y + (fine - 0.5) * 2.0) * (1.0 - step(p.y, uTown.y) * step(p.x, uTown.z));
          // the pavement: a hardstone kerb with a joint every metre, then worn grey clinkers
          float walkway = abs(p.x) - uHW;
          float band = smoothstep(0.02, 0.05, walkway) * smoothstep(0.32, 0.29, walkway);
          float kerbJoint = smoothstep(0.012, 0.03, abs(fract(p.y / 1.1) - 0.5) * 1.1 - 0.0);
          vec3 kerb = vec3(0.3, 0.3, 0.285) * (0.75 + 0.5 * fine) * (0.8 + 0.3 * rn(vec2(floor(p.y / 1.1 + 0.5), side))) * mix(0.45, 1.0, kerbJoint);
          vec3 slab = texture2D(uCobble, p.yx / 2.3).rgb;
          float slabHead = smoothstep(0.015, 0.11, dot(slab, vec3(0.333)));
          vec3 yard = mix(vec3(0.05, 0.047, 0.042), dot(slab, vec3(0.3, 0.59, 0.11)) * vec3(1.9, 1.84, 1.72), slabHead) * (0.72 + 0.4 * big);
          yard *= mix(1.0, 0.6, smoothstep(1.6, 2.7, walkway)); // dirt gathers along the walls
          yard *= mix(1.0, 0.45, smoothstep(0.42, 0.33, walkway));
          yard = mix(yard, kerb, band);
          head = mix(head, 1.0 + 0.6 * band, town * step(0.0, walkway));
          g = mix(g, yard, town);
          // the road ends sharp against the kerb, with a wet gutter; in the polder it frays
          road = mix(road, 1.0 - smoothstep(0.02, 0.05, walkway), town);
          s *= 1.0 - 0.4 * town * smoothstep(-0.45, -0.05, walkway);
          vHeight = mix(mix(vHeight, head * 0.05, town), lay, road);
          vDamp = max(damp, max(rut * 0.6, mud)) * 0.6 + 0.35 * stones * (1.0 - head);
          diffuseColor.rgb *= mix(g, s, road);`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
          roughnessFactor = mix(roughnessFactor, 0.42, clamp(vDamp, 0.0, 1.0));
          roughnessFactor = mix(roughnessFactor, 0.04, vPuddle);`,
        )
        .replace(
          "#include <metalnessmap_fragment>",
          `#include <metalnessmap_fragment>
          metalnessFactor = mix(metalnessFactor, 0.8, vPuddle);`,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
          #ifdef RELIEF
            normal = gLift(-vViewPosition, normal, vHeight * (1.0 - vPuddle) * smoothstep(60.0, 14.0, length(vViewPosition)));
          #endif`,
        );
    };
    return m;
  }, [grass, sand, cobble, gl, hifi]);
}
