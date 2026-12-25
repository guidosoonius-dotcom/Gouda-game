"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useGameStore } from "@/store/useGameStore";
import { stof } from "./library";
import { glow, sway } from "./materials";
import { MIRROR_GLSL, type useMirror } from "./mirror";
import { BEND, NOISE, STOF } from "./surface";

export interface StreetLook {
  /** Colour of the dry clinkers. */
  color: string;
  /** Distance from the middle of the street to the house fronts: it is dark in that corner. */
  wall?: number;
  /** How much of the street is under water, about 0 to 1. */
  rain?: number;
  /** Size of the stones: 1 is a clinker of 20 by 6 cm, more for the setts of a quay. */
  scale?: number;
  /** The houses in the puddles. */
  mirror?: ReturnType<typeof useMirror>;
}

/**
 * Wet clinkers in herringbone, from the picture library: every brick is another one of the photo, water
 * stands in the hollows and joints and mirrors the sky, the houses and the fires.
 */
export function useWetStreet({ color, wall, rain = 0.5, scale = 1, mirror }: StreetLook) {
  const hifi = useGameStore((s) => s.settings.hifi);
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.02 });
    m.defines = { ...(hifi ? { HIFI: "" } : {}), ...(mirror ? { MIRROR: "" } : {}) };
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, glow, stof, mirror, { uTimeS: sway.uTime, uWall: { value: wall ?? 1000 }, uLay: { value: new THREE.Vector2(rain, scale) } });
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vSPos;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          varying vec3 vSPos;
          ${NOISE}
          ${STOF}
          ${BEND}
          #ifdef MIRROR
            ${MIRROR_GLSL}
          #endif
          uniform vec3 uFire[4];
          uniform float uTimeS;
          uniform float uWall;
          uniform vec2 uLay;`,
        )
        .replace(
          "#include <map_fragment>",
          `vec2 streetUv = vec2(vSPos.x, -vSPos.z) / uLay.y;
          Stof st = stofAt(4, streetUv, vec2(0.0));
          // the street has sunk here and there: that is where the water stands, up to the brim of the bricks
          float sunk = 0.55 * vnoise(vSPos.xz * 0.42) + 0.3 * vnoise(vSPos.xz * 1.3 + 40.0) + 0.15 * vnoise(vSPos.xz * 4.1 + 9.0);
          float level = (sunk - 0.86 + uLay.x * 0.6) * 4.0;
          float puddle = smoothstep(-0.25, 0.42, level - st.h * 0.28);
          float damp = smoothstep(-1.6, 0.15, level);
          float drift = 0.8 + 0.4 * vnoise(vSPos.xz * 0.23 + 7.0);
          diffuseColor.rgb *= max(mix(vec3(1.0), st.col, 1.3), 0.08) * drift * mix(1.0, 0.62, damp) * mix(1.0, 0.45, puddle);
          float edge = max(uWall - abs(vSPos.x), 0.0);
          diffuseColor.rgb *= 1.0 - 0.6 * exp(-edge * 2.6);`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
          // the tops of the bricks are worn matt, the joints between them hold water
          roughnessFactor = mix(0.42, 0.82, smoothstep(0.2, 0.75, st.h)) - 0.2 * damp;
          roughnessFactor = mix(roughnessFactor, 0.045, puddle);`,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
          #ifdef HIFI
            normal = bendNormal(normal, -vViewPosition, streetUv, st.slope * (1.0 - puddle));
            roughnessFactor = calmRoughness(roughnessFactor, normal);
          #endif`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          float fireLight = 0.0;
          for (int i = 0; i < 4; i++) { float d = distance(vSPos.xz, uFire[i].xy); fireLight += uFire[i].z / (1.0 + d * d * 0.02); }
          float fl = 0.8 + 0.2 * sin(uTimeS * 7.0 + vSPos.z);
          totalEmissiveRadiance += vec3(1.0, 0.36, 0.09) * fireLight * fl * 0.03;`,
        )
        .replace(
          "#include <lights_fragment_maps>",
          `#include <lights_fragment_maps>
          {
            vec3 v = normalize(cameraPosition - vSPos);
            // standing water lies flat; the wet bricks around it tilt with their relief
            vec3 nw = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
            nw = normalize(mix(nw, vec3(0.0, 1.0, 0.0) + (nw - vec3(0.0, 1.0, 0.0)) * 0.12, puddle));
            vec3 r = reflect(-v, nw);
            r.y = abs(r.y) + 0.01;
            r = normalize(r);
            #ifdef MIRROR
              vec4 rows = mirrorAt(vSPos, r, mix(1.4, 0.18, puddle));
              radiance = mix(radiance, rows.rgb, rows.a * (0.55 + 0.45 * puddle));
            #endif
            // a fire is a standing column of light: aim at the height the reflected ray passes it
            float path = 0.0;
            for (int i = 0; i < 4; i++) {
              if (uFire[i].z <= 0.0) continue;
              vec2 flat2 = uFire[i].xy - vSPos.xz;
              float away = length(flat2);
              float hit = clamp(vSPos.y + r.y * away / max(length(r.xz), 0.05), 0.8, 2.6 + uFire[i].z * 1.3);
              float s = max(dot(r, normalize(vec3(flat2.x, hit - vSPos.y, flat2.y))), 0.0);
              path += uFire[i].z * mix(pow(s, 26.0) * 0.13, pow(s, 260.0) * 1.3 + pow(s, 30.0) * 0.12, puddle) / (1.0 + away * 0.05);
            }
            float fr = 0.12 + 0.88 * pow(1.0 - max(dot(v, nw), 0.0), 4.0);
            totalEmissiveRadiance += vec3(1.0, 0.42, 0.12) * path * fr * fl * 1.5;
          }`,
        );
    };
    return m;
  }, [color, wall, rain, scale, hifi, mirror]);
  useEffect(() => () => material.dispose(), [material]);
  return material;
}
