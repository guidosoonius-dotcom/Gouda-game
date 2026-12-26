"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { COURSE } from "./sim";
import { BANK, HW, LAYOUT, QUAY, RIVER } from "./layout";
import { sway } from "./materials";
import { MIRROR_GLSL, rippleTexture, useMirror, type MirrorSpec } from "./mirror";
import { real, REAL_GLSL, UNMIRRORED } from "./real";
import { BANK_GLSL, openWater, useBank } from "./River";

const MIRROR: MirrorSpec = { half: HW, depth: 2.8, from: RIVER, to: 20, height: 13, quay: QUAY, crossZ: COURSE.bridgeZ };
/** Lights that draw a broken path over the water, at most this many at once (the nearest ones). */
const GLINTS = 10;
const RINGS = 10;

/** Street lanterns along the quays (alternating sides). */
export const LANTERNS = [-8, -36, -58, -86, -112].map((z, i) => ({ x: (i % 2 ? 1 : -1) * (HW + 0.9), z }));
const LIGHTS = [
  ...LANTERNS.map((l) => new THREE.Vector4(l.x, QUAY + 3.1, l.z, 1.1)),
  ...LAYOUT.slivers.map((s) => new THREE.Vector4(s.x, s.y, s.z, 0.6)),
];

/**
 * What moves on the water, written by the boat (`CanalActors`): the last rings (x, z, age 0..1,
 * strength) and the wake (heading, speed).
 */
export const surface = {
  uRings: { value: Array.from({ length: RINGS }, () => new THREE.Vector4(0, 0, 1, 0)) },
  uWake: { value: new THREE.Vector2() },
};
let ringAt = 0;
export function dropRing(x: number, z: number, strength: number) {
  surface.uRings.value[ringAt++ % RINGS].set(x, z, 0, strength);
}

/**
 * Dark canal water at night. The ripples are a real slope field, the reflections are real too: the
 * quays, houses, trees and the bridge as they stand (`mirror.ts`), the clouds of the painted sky,
 * and every lamp as a broken path of light. The boat leaves a wake, the oars leave rings, and both
 * bend what the water mirrors.
 */
function useWater(moonAt: [number, number, number]) {
  const mirror = useMirror(MIRROR);
  const bank = useBank();
  return useMemo(() => {
    const moon = new THREE.Vector3(...moonAt).normalize();
    const glints = { value: Array.from({ length: GLINTS }, () => new THREE.Vector4(0, 0, 0, 0)) };
    const m = new THREE.MeshStandardMaterial({ color: "#12262b", metalness: 0, roughness: 0.13 });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, mirror, real, surface, openWater, {
        uBank: { value: bank },
        uTime: sway.uTime,
        uBoat: sway.uBoat,
        uRipple: { value: rippleTexture() },
        uGlints: glints,
        uMoon: { value: moon },
        uReeds: { value: COURSE.reeds.map((r) => new THREE.Vector3(r.x, r.z, r.r)) },
      });
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWater;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWater = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          varying vec3 vWater;
          uniform float uTime;
          uniform vec3 uBoat;
          uniform vec2 uWake;
          uniform vec4 uRings[${RINGS}];
          uniform vec4 uGlints[${GLINTS}];
          uniform vec3 uReeds[${COURSE.reeds.length}];
          uniform sampler2D uRipple;
          uniform vec3 uMoon;
          vec3 wNormal;
          vec3 wSpark;
          float wFoam;
          float wShade;
          ${MIRROR_GLSL}
          ${REAL_GLSL}
          ${BANK_GLSL}`,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `{
            vec2 p = vWater.xz;
            // three fields of waves that slide over each other, so nothing repeats
            vec2 s1 = texture2D(uRipple, p * 0.085 + uTime * vec2(0.006, 0.011)).rg * 2.0 - 1.0;
            vec2 s2 = texture2D(uRipple, p.yx * 0.21 + uTime * vec2(-0.013, 0.009)).gr * 2.0 - 1.0;
            vec2 s3 = texture2D(uRipple, p * 0.57 + uTime * vec2(0.024, -0.031)).rg * 2.0 - 1.0;
            // flatter with distance, where a pixel covers many waves; a gust now and then roughens a patch
            float gust = 0.72 + 0.5 * smoothstep(0.35, 0.75, texture2D(uRipple, p * 0.013 + uTime * 0.004).b);
            vec2 slope = (s1 * 0.085 + s2 * 0.06 + s3 * 0.034) * gust;
            // rings of the oars, spreading and dying out
            for (int i = 0; i < ${RINGS}; i++) {
              vec4 r = uRings[i];
              if (r.z >= 1.0) continue;
              vec2 d = p - r.xy;
              float l = length(d) + 0.001;
              float R = 0.25 + r.z * (1.7 + 2.4 * r.w);
              float near = (l - R) / 0.24;
              float w = exp(-near * near) * (1.0 - r.z);
              slope += d / l * cos((l - R) * 15.0) * w * (0.28 + r.w);
            }
            // the wake: two arms trailing from the bow, with the churned water between them
            vec2 b = p - uBoat.xz;
            float ch = cos(uWake.x), sh = sin(uWake.x);
            vec2 q = vec2(b.x * ch + b.y * sh, -b.x * sh + b.y * ch);
            float aft = q.y + 1.9;
            float fast = clamp(uWake.y / 2.2, 0.0, 1.0);
            float arm = 0.12 + aft * 0.34;
            float dArm = (abs(q.x) - arm) / (0.2 + aft * 0.045);
            float trail = step(0.0, aft) * exp(-aft * 0.16) * fast;
            slope += vec2(sign(q.x), 0.45) * exp(-dArm * dArm) * sin(dArm * 3.0 + 0.7) * trail * 0.3;
            float inside = step(1.4, q.y) * smoothstep(0.75, 0.0, abs(q.x)) * exp(-(q.y - 1.4) * 0.42) * fast;
            slope += (s3 * 0.3 + s2 * 0.2) * inside;
            float crest = dArm * 1.5 - 0.5;
            wFoam = trail * exp(-crest * crest) * smoothstep(0.15, 0.65, s3.x * 0.6 + s2.y * 0.5 + 0.25) * exp(-aft * 0.25);
            // where the hull lies close to the water, nothing but the dark hull is mirrored
            float hull = length(vec2(q.x / 0.86, (q.y - 0.2) / 2.1));
            wShade = 1.0 - 0.62 * smoothstep(1.3, 0.9, hull);
            wNormal = normalize(vec3(-slope.x, 1.0, -slope.y));
            // the smallest ripples only matter to the moon: they break its image into loose sparks
            vec2 s4 = texture2D(uRipple, p.yx * 1.9 + uTime * vec2(-0.05, 0.041)).rg * 2.0 - 1.0;
            vec2 fine = slope * 1.15 + s4 * 0.1 * gust;
            wSpark = normalize(vec3(-fine.x, 1.0, -fine.y));
            // light that enters the water is scattered: a lamp only shows the small ripples in it, softly
            vec2 soft = s2 * 0.022 + s3 * 0.03;
            normal = normalize((viewMatrix * vec4(-soft.x, 1.0, -soft.y, 0.0)).xyz);
          }`,
        )
        .replace(
          "#include <lights_fragment_maps>",
          `#include <lights_fragment_maps>
          {
            vec3 v = normalize(cameraPosition - vWater);
            vec3 r = reflect(-v, wNormal);
            r.y = abs(r.y) + 0.02;
            r = normalize(r); // longer than 1 would blow up the narrow highlights below
            #ifdef USE_ENVMAP
              vec3 sky = getIBLRadiance(geometryViewDir, normalize((viewMatrix * vec4(wNormal, 0.0)).xyz), 0.16);
            #else
              vec3 sky = vec3(0.02, 0.035, 0.06);
            #endif
            float river = smoothstep(${(COURSE.lockZ - 1).toFixed(1)}, ${(COURSE.lockZ - 9).toFixed(1)}, vWater.z);
            vec4 rows = vWater.z < ${RIVER.toFixed(1)} ? vec4(0.0) : mirrorAt(vWater, r, 0.75);
            vec3 seen = mix(sky, rows.rgb * 1.7, rows.a);
            seen = beyondLock(seen, vWater, r, rows.a);
            // the reeds stand in the water: their dark stems lie over the reflection, toward the viewer
            for (int i = 0; i < ${COURSE.reeds.length}; i++) {
              vec2 d = (vWater.xz - uReeds[i].xy - vec2(0.0, 0.9)) / vec2(uReeds[i].z * 0.85, uReeds[i].z * 1.05);
              float k = smoothstep(1.15, 0.35, length(d));
              float stems = 0.6 + 0.4 * sin((vWater.x + wNormal.x * 1.6) * 17.0 + float(i));
              seen = mix(seen, vec3(0.012, 0.016, 0.012), k * stems * 0.85);
            }
            // on a fast phone all of that is really mirrored, with the boat, the guards and their lamps (real.ts)
            vec3 trust;
            vec4 mirrored = realAt(vWater, v, r, 0.03, trust);
            // what is dim is shown a little stronger than it is, what a searchlight falls on is not, and a lamp itself
            // stays bright. Where such a beam falls on the water you look into it, rather than at what it mirrors
            float strong = dot(mirrored.rgb, vec3(1.0));
            mirrored.rgb *= 1.7 / ((1.0 + 0.9 * strong) * (1.0 + 10.0 * dot(reflectedLight.directDiffuse, vec3(0.33)))) + 0.5 * smoothstep(8.0, 13.0, strong);
            seen = mix(seen, sky * (1.0 - mirrored.a) + mirrored.rgb, trust.x);
            float c = max(dot(v, wNormal), 0.0);
            float fresnel = mix(0.09 + 0.91 * pow(1.0 - c, 4.0), 0.15 + 0.85 * pow(1.0 - c, 3.5), trust.x);
            vec3 light = seen * fresnel * 1.35;
            // every lamp near by, mirrored: the ripples break it into a path toward the viewer
            for (int i = 0; i < ${GLINTS}; i++) {
              vec3 d = uGlints[i].xyz - vWater;
              float dist = length(d);
              float s = max(dot(r, d / dist), 0.0);
              light += vec3(1.0, 0.6, 0.25) * uGlints[i].w * realFree(trust, dist) * fresnel * (pow(s, 380.0) * 5.0 + pow(s, 50.0) * 0.35) / (1.0 + dist * 0.05);
            }
            // the moon breaks into sparks on the crests, in a path that runs from it to the viewer
            vec3 rs = reflect(-v, wSpark);
            float moon = max(dot(normalize(vec3(rs.x, abs(rs.y) + 0.02, rs.z)), normalize(mix(uMoon, uLowMoon, river))), 0.0);
            light += vec3(0.72, 0.85, 1.0) * (pow(moon, 1600.0) * 0.32 + pow(moon, 240.0) * 0.03 + pow(moon, 22.0) * 0.014) * (1.0 + river * uPath) * (1.0 - mirrored.a * trust.x);
            totalEmissiveRadiance += light * mix(wShade, 1.0, trust.x) + vec3(0.32, 0.4, 0.46) * wFoam * 0.5;
            radiance = vec3(0.0);
            irradiance *= wShade;
            iblIrradiance *= wShade;
            reflectedLight.directDiffuse *= wShade * (1.0 - 0.3 * trust.x);
            // the highlights above are drawn per ripple; three's own would add one big glare
            reflectedLight.directSpecular = vec3(0.0);
          }`,
        );
    };
    return { material: m, glints };
  }, [mirror, moonAt, bank]);
}

/** One sheet of water: the canal between its quays, and the river across the harbour mouth. */
function sheet() {
  const flat = (x: number, from: number, to: number) => new THREE.PlaneGeometry(x * 2, from - to).rotateX(-Math.PI / 2).translate(0, 0, (from + to) / 2);
  return mergeGeometries([flat(HW + 0.5, 20, RIVER), flat(130, RIVER, BANK.z - 4)]);
}

export function Water({ moon }: { moon: [number, number, number] }) {
  const { material, glints } = useWater(moon);
  const order = useMemo(() => LIGHTS.map((_, i) => i), []);
  const geometry = useMemo(sheet, []);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    for (const r of surface.uRings.value) if (r.z < 1) r.z = Math.min(1, r.z + dt / 2.4);
    // the lamps nearest to where the player looks
    const z = sway.uBoat.value.z - 14;
    order.sort((a, b) => Math.abs(LIGHTS[a].z - z) - Math.abs(LIGHTS[b].z - z));
    glints.value.forEach((g, i) => {
      const l = LIGHTS[order[i]];
      g.copy(l);
      g.w = l.w * THREE.MathUtils.smoothstep(46 - Math.abs(l.z - z), 0, 12) * (0.92 + 0.08 * Math.sin(sway.uTime.value * 7 + order[i] * 2.4));
    });
  });
  return (
    <mesh geometry={geometry} material={material} receiveShadow userData={{ noMirror: true }} layers={UNMIRRORED} />
  );
}
