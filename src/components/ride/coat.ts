import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const creased = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();

/** The brass on the harness is loose blocks as big as a fist: each shrinks round its own middle to a buckle. */
function buckles(g: THREE.BufferGeometry) {
  const [at, paint] = [g.getAttribute("position"), g.getAttribute("color")];
  const heaps: number[][] = [];
  for (let i = 0; i < at.count; i++) {
    if (paint.getX(i) < 0.25 || paint.getZ(i) > 0.2 * paint.getX(i) || at.getZ(i) > 0.6) continue; // what sits on the head is the right size
    const heap = heaps.find(([k]) => Math.abs(at.getX(k) - at.getX(i)) + Math.abs(at.getY(k) - at.getY(i)) + Math.abs(at.getZ(k) - at.getZ(i)) < 0.25);
    if (heap) heap.push(i);
    else heaps.push([i]);
  }
  const [box, mid, v] = [new THREE.Box3(), new THREE.Vector3(), new THREE.Vector3()];
  for (const heap of heaps) {
    box.makeEmpty();
    for (const i of heap) box.expandByPoint(v.fromBufferAttribute(at, i));
    box.getCenter(mid);
    for (const i of heap) at.setXYZ(i, ...v.fromBufferAttribute(at, i).lerp(mid, 0.4).toArray());
  }
  return g;
}

/** Round shading for the low-poly horse; the harness keeps its edges. Computed once per geometry. */
export function smoothed(g: THREE.BufferGeometry) {
  let out = creased.get(g);
  if (!out) creased.set(g, (out = buckles(toCreasedNormals(g, 1.0))));
  return out;
}

/**
 * The horse's winter coat over the model's vertex colours: a bay with a black mane, tail and legs, hair
 * that runs along the body and strands that fall across the neck, mud up to the knees, faint dapples on
 * the round of the rump, and a soft sheen where the light grazes it. Everything is drawn on the resting
 * pose, so it moves with the skin.
 */
export function coatMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, envMapIntensity: 0.8 });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRest;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vRest;
        float hh(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float hn(vec3 p) {
          vec3 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(hh(i), hh(i + vec3(1, 0, 0)), f.x), mix(hh(i + vec3(0, 1, 0)), hh(i + vec3(1, 1, 0)), f.x), f.y),
                     mix(mix(hh(i + vec3(0, 0, 1)), hh(i + vec3(1, 0, 1)), f.x), mix(hh(i + vec3(0, 1, 1)), hh(i + vec3(1, 1, 1)), f.x), f.y), f.z);
        }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        // what the model paints straw yellow is long hair, bright yellow is brass, off-white the blaze
        vec3 paint = diffuseColor.rgb;
        float mane = smoothstep(0.59, 0.66, paint.g / max(paint.r, 1e-3)) * step(paint.g / max(paint.r, 1e-3), 0.82) * step(0.3, paint.b / max(paint.r, 1e-3)) * step(0.3, paint.r);
        float brass = step(paint.b / max(paint.r, 1e-3), 0.2) * step(0.25, paint.r);
        // the crest of the neck, between the two halves of the mane
        mane = max(mane, step(abs(vRest.x), 0.035) * step(1.74, vRest.y) * step(0.02, vRest.z) * step(vRest.z, 0.8) * (1.0 - brass));
        float tone = dot(paint, vec3(0.3, 0.59, 0.11));
        diffuseColor.rgb = mix(paint, tone * vec3(1.55, 0.88, 0.55), 0.55) * 0.42;
        float hair = hn(vRest * vec3(70.0, 70.0, 9.0)) * 0.6 + hn(vRest * vec3(24.0, 24.0, 5.0)) * 0.4;
        float dapple = smoothstep(0.35, 0.75, hn(vRest * 9.0)) * smoothstep(1.0, 1.35, vRest.y);
        diffuseColor.rgb *= (0.7 + 0.6 * hair) * (1.0 + 0.2 * dapple) * mix(0.75, 1.12, smoothstep(0.7, 1.7, vRest.y));
        // locks of the mane, falling to one side in a slow curve
        float lock = hn(vec3(vRest.x * 5.0, vRest.y * 5.0, vRest.z * 34.0 + sin(vRest.x * 9.0) * 1.5)) * 0.65 + hn(vec3(vRest.xy * 14.0, vRest.z * 110.0)) * 0.35;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.034, 0.025, 0.019) * (0.3 + 1.9 * lock * lock), mane);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.44, 0.25, 0.075), brass);
        // mud of the road, splashed up the legs
        float mud = smoothstep(0.75, 0.1, vRest.y + (hn(vRest * 14.0) - 0.5) * 0.4);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.105, 0.08, 0.058) * (0.7 + 0.6 * hair), mud * 0.75);`,
      )
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(mix(0.72 - 0.16 * hair, 0.5 + 0.3 * (1.0 - lock), mane), 0.36, brass);")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = 0.75 * brass;")
      .replace(
        "#include <opaque_fragment>",
        `float graze = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
        outgoingLight += graze * (0.35 + 0.65 * hair) * vec3(0.13, 0.115, 0.1) * (1.0 - mud) * (1.0 - 0.6 * mane);
        #include <opaque_fragment>`,
      );
  };
  return m;
}
