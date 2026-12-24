"use client";

import { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { TUNING } from "@/game/tuning";
import { useGameStore } from "@/store/useGameStore";
import { glow, sway } from "./materials";
import { MIRROR_GLSL, type useMirror } from "./mirror";

/**
 * Wet clinkers: the generated cobble texture with puddles that mirror the sky and the fires. With
 * "Hoge beeldkwaliteit" the stones get relief from the same image, water stays in the joints
 * (dark there means low and shiny) and the puddles gather in them. With a `mirror` the puddles show
 * the houses that stand along the street; the fires always draw a path of light toward the viewer.
 */
export function useWetStreet(repeatY: number, width: number, tint: string, mirror?: ReturnType<typeof useMirror>) {
  const { gl } = useThree();
  const hifi = useGameStore((s) => s.settings.hifi);
  const map = useTexture("/img/bike/cobble.webp");
  return useMemo(() => {
    const t = map.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(width / 4.4, repeatY);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    t.needsUpdate = true;
    const m = new THREE.MeshStandardMaterial({ map: t, color: tint, roughness: 0.62, metalness: 0.05 });
    if (hifi) {
      m.bumpMap = t;
      m.bumpScale = TUNING.gfx.hifi.streetBump;
      m.defines = { HIFI: "" };
    }
    if (mirror) m.defines = { ...m.defines, MIRROR: "" };
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, glow, mirror, { uTimeS: sway.uTime });
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vSPos;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          varying vec3 vSPos;
          #ifdef MIRROR
            ${MIRROR_GLSL}
          #endif
          uniform vec3 uFire[4];
          uniform float uTimeS;
          float sh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float sn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
            return mix(mix(sh(i), sh(i + vec2(1.0, 0.0)), f.x), mix(sh(i + vec2(0.0, 1.0)), sh(i + vec2(1.0, 1.0)), f.x), f.y); }
          float puddleAt(vec2 p) { float n = 0.55 * sn(p * 0.55) + 0.3 * sn(p * 1.7 + 4.0) + 0.15 * sn(p * 6.1 + 9.0); return smoothstep(0.54, 0.67, n); }`,
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
          float puddle = puddleAt(vSPos.xz);
          #ifdef HIFI
            float low = 1.0 - smoothstep(0.025, 0.05, dot(sampledDiffuseColor.rgb, vec3(0.333)));
            puddle = max(puddle, low * smoothstep(0.42, 0.62, puddleAt(vSPos.xz * 1.9 + 11.0)));
          #endif
          diffuseColor.rgb *= mix(1.0, 0.5, puddle);`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
          #ifdef HIFI
            // the tops of the stones are worn matt, the joints between them hold water
            roughnessFactor = mix(0.3, 0.8, smoothstep(0.03, 0.1, dot(sampledDiffuseColor.rgb, vec3(0.333))));
          #endif
          roughnessFactor = mix(roughnessFactor, 0.05, puddle);`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          float fireLight = 0.0;
          for (int i = 0; i < 4; i++) { float d = distance(vSPos.xz, uFire[i].xy); fireLight += uFire[i].z / (1.0 + d * d * 0.02); }
          float fl = 0.8 + 0.2 * sin(uTimeS * 7.0 + vSPos.z);
          totalEmissiveRadiance += vec3(1.0, 0.36, 0.09) * fireLight * fl * (0.03 + 0.07 * puddle);`,
        )
        .replace(
          "#include <lights_fragment_maps>",
          `#include <lights_fragment_maps>
          {
            vec3 v = normalize(cameraPosition - vSPos);
            // standing water lies flat; the wet stones around it tilt with their relief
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
  }, [map, gl, repeatY, width, tint, hifi, mirror]);
}

