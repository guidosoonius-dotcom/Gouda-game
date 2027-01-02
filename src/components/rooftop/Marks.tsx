"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TUNING } from "@/game/tuning";
import { prefersStill } from "@/lib/still";
import { GUTTER, HOUSES, RIDGE_Z, height, houseAt, roofAt } from "./layout";
import type { RoofEvent, RoofSim } from "./sim";

const HEARD = TUNING.rooftop.noise.heard;
/** At most this many at once. */
const MAX = 28;

interface Ring {
  at: THREE.Vector3;
  tilt: number;
  r: number;
  /** 0: nobody hears this; 1: the whole street does. */
  heat: number;
  age: number;
  life: number;
}

/** Every sound as a ring over the roof, as wide as it carries: you see what you can hear. One draw call. */
export class Rings {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private at = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage);
  private look = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3).setUsage(THREE.DynamicDrawUsage);
  private rings: Ring[] = [];

  constructor() {
    const g = new THREE.InstancedBufferGeometry();
    const plane = new THREE.PlaneGeometry(2, 2);
    g.index = plane.index;
    g.setAttribute("position", plane.attributes.position);
    g.setAttribute("aAt", this.at);
    g.setAttribute("aLook", this.look);
    g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -6,
      polygonOffsetUnits: -12,
      vertexShader: /* glsl */ `
        attribute vec4 aAt;
        attribute vec3 aLook; // radius, strength, heat
        varying vec2 vAt;
        varying vec3 vLook;
        void main() {
          vec2 p = position.xy * aLook.x;
          float s = sin(aAt.w), c = cos(aAt.w);
          gl_Position = projectionMatrix * viewMatrix * vec4(aAt.x + p.x, aAt.y - p.y * s, aAt.z + p.y * c, 1.0);
          vAt = position.xy;
          vLook = aLook;
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vAt;
        varying vec3 vLook;
        void main() {
          float d = length(vAt);
          float wide = clamp(0.1 / vLook.x, 0.03, 0.16);
          float line = smoothstep(1.0 - 2.2 * wide, 1.0 - wide, d) * (1.0 - smoothstep(1.0 - wide, 1.0, d));
          float a = (line + 0.16 * d * d * step(d, 1.0)) * vLook.y;
          vec3 col = mix(vec3(0.78, 0.84, 0.95), mix(vec3(1.0, 0.68, 0.22), vec3(1.0, 0.22, 0.1), smoothstep(0.55, 1.0, vLook.z)), smoothstep(0.08, 0.45, vLook.z));
          gl_FragColor = vec4(col, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;
  }

  /** A sound this loud (0 to 1) at (x, z); `heat` is how near it all is to being heard. */
  add(x: number, z: number, loud: number, heat: number) {
    const dz = z - RIDGE_Z;
    const floor = height(x, z);
    const onRidge = dz < 0.5;
    const y = onRidge ? roofAt(x, 0) + 0.16 : floor < 0 ? roofAt(x, dz) : floor + 0.06;
    const tilt = onRidge || dz > GUTTER - 0.2 ? 0 : Math.atan(HOUSES[houseAt(x)].slope);
    this.rings.push({ at: new THREE.Vector3(x, y, z), tilt, r: Math.min(7, 0.42 + 8.5 * loud), heat, age: 0, life: 0.5 + 0.7 * loud });
    if (this.rings.length > MAX) this.rings.shift();
  }

  step(dt: number, still = false) {
    this.rings = this.rings.filter((r) => (r.age += dt / r.life) < 1);
    this.rings.forEach((r, i) => {
      const grown = still ? 0.85 : 1 - (1 - r.age) ** 2.4;
      this.at.setXYZW(i, r.at.x, r.at.y, r.at.z, r.tilt);
      this.look.setXYZ(i, r.r * (0.25 + 0.75 * grown), (1 - r.age) ** 1.3 * (0.34 + 0.5 * r.heat), r.heat);
    });
    this.at.needsUpdate = this.look.needsUpdate = true;
    this.mesh.geometry.instanceCount = this.rings.length;
  }

  get count() {
    return this.rings.length;
  }
  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

/** Draws what was heard: `events` is filled by `RoofLoop` and emptied here. */
export function Marks({ sim, events }: { sim: React.RefObject<RoofSim>; events: React.RefObject<RoofEvent[]> }) {
  const rings = useMemo(() => new Rings(), []);
  const clock = useRef(0);
  useEffect(() => () => rings.dispose(), [rings]);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    clock.current += dt;
    const { noise } = sim.current;
    for (const e of events.current.splice(0)) {
      if ("loud" in e) rings.add(e.x, e.z, e.loud, Math.min(1, Math.max(e.loud * 1.4, noise / HEARD) * 0.9));
      else if (e.type === "heard") rings.add(e.x, sim.current.z, 0.8, 1);
    }
    rings.step(dt, prefersStill());
  });
  return <primitive object={rings.mesh} />;
}
