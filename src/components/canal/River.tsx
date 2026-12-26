"use client";

/**
 * What lies beyond the lock: the Hollandse IJssel. Until the 1950s the harbour ended here in open water
 * (fact `sluis.rivier`). The river itself is drawn by `Water`; this file has the far bank, how it lies
 * mirrored in the water, and the gates of the lock.
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useFigure } from "./Figure";
import { useModel } from "./Kit";
import { asset } from "@/lib/asset";
import { BANK } from "./layout";
import { MITRE, swing } from "./outro";
import { crouch } from "./poses";
import { COURSE, type Sim } from "./sim";

const F = (v: number) => v.toFixed(2);

export function useBank() {
  const map = useTexture(asset("/img/canal/oever.webp"));
  return useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, [map]);
}

/** Over the river the moon stands low, as the sky is painted: its path runs all the way to the far bank. */
export const openWater = {
  uLowMoon: { value: new THREE.Vector3(-0.1, 0.21, -1).normalize() },
  uPath: { value: 5 },
  /** How far the left gate stands open, 0 to 1. */
  uGate: { value: 0 },
};

/** GLSL for the water: what a ray meets that runs out along the harbour, the shut gates or the far bank. */
export const BANK_GLSL = /* glsl */ `
uniform sampler2D uBank;
uniform vec3 uLowMoon;
uniform float uPath;
uniform float uGate;
vec3 beyondLock(vec3 seen, vec3 p, vec3 r, float covered) {
  if (r.z > -0.02 || p.z > ${F(COURSE.lockZ + 60)}) return seen;
  float t = (${F(BANK.z)} - p.z) / r.z;
  vec3 h = p + r * t;
  vec2 uv = vec2((h.x - ${F(BANK.x)}) / ${F(BANK.width)} + 0.5, h.y / ${F(BANK.height)});
  if (abs(uv.x - 0.5) < 0.5 && uv.y < 1.0) {
    vec4 b = textureLod(uBank, uv, clamp(log2(1.0 + t * 0.12), 0.0, 5.0));
    // mirrored, the bank is as dark as it stands there itself, in the haze over the river
    seen = mix(seen, mix(b.rgb * vec3(0.05, 0.07, 0.11), vec3(0.004, 0.013, 0.025), 0.45), b.a * (1.0 - covered));
  }
  // the gates: each door runs at an angle from its heel post to the point in the middle, toward the river
  float side = p.x < 0.0 ? -${F(Math.tan(MITRE))} : ${F(Math.tan(MITRE))};
  float foot = ${F(COURSE.lockZ - COURSE.halfWidth * Math.tan(MITRE))} + side * p.x;
  if (p.z > foot) {
    vec3 g = p + r * ((foot - p.z) / min(r.z - side * r.x, -0.02));
    float gap = uGate * step(-2.9, g.x) * step(g.x, 0.0);
    seen = mix(seen, vec3(0.013, 0.011, 0.009), (1.0 - smoothstep(1.7, 2.3, g.y)) * step(abs(g.x), ${F(COURSE.halfWidth + 0.4)}) * (1.0 - gap));
  }
  return seen;
}`;

/** The dike across the river, with its farms and willows. No light burns there: it is blacked out too. */
export function FarBank() {
  const map = useBank();
  const material = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uAir = { value: new THREE.Color("#22384c") };
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform vec3 uAir;")
        // against the light of the moon: dark, with the mist of the river before its foot
        .replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb = mix(min(diffuseColor.rgb, 0.04) * vec3(0.3, 0.42, 0.62), uAir, mix(0.62, 0.2, smoothstep(0.0, 0.42, vMapUv.y)));");
    };
    m.customProgramCacheKey = () => "bank";
    return m;
  }, [map]);
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh position={[BANK.x, BANK.height / 2 - 0.1, BANK.z]} material={material} renderOrder={-5} userData={{ noMirror: true }}>
      <planeGeometry args={[BANK.width, BANK.height]} />
    </mesh>
  );
}

const HEEL = -COURSE.halfWidth;
/** Where the lock keeper has his hands on the beam, and where he stands behind it: metres from the heel post, metres back. */
const GRIP = 1.75;
const BEHIND = 0.52;
const HEAD_TOP = 1.6;
const BEAM_TOP = 2.36;
const HAND = new THREE.Vector3();
const POLE = new THREE.Vector3();
const TMP = new THREE.Vector3();

/** The lock. Someone waits behind the beam of the left gate, and leans on it when the boat is there. */
export function Lock({ sim }: { sim: React.RefObject<Sim> }) {
  const model = useModel("sluisdeur");
  const left = useMemo(() => model.getObjectByName("LeafL")!, [model]);
  const keeper = useFigure("man", 1, "#7d8794");
  const st = useRef({ up: 0, step: 0, last: 0 });
  useFrame((_, delta) => {
    const s = sim.current;
    const a = st.current;
    const open = s.out.gate;
    openWater.uGate.value = open;
    left.rotation.y = swing(open);
    // he crouches out of the light until the boat has come, then walks the beam round
    a.up += ((s.status === "done" && s.outcome !== "omweg" ? 1 : 0) - a.up) * (1 - Math.exp(-5 * Math.min(delta, 0.05)));
    a.step += Math.abs(swing(open) - swing(a.last)) * GRIP;
    a.last = open;
    const turn = MITRE + swing(open);
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    keeper.root.visible = s.z < COURSE.lockZ + 60;
    if (!keeper.root.visible) return;
    keeper.root.position.set(HEEL - cos * GRIP - sin * BEHIND, HEAD_TOP, COURSE.lockZ + sin * GRIP - cos * BEHIND);
    keeper.root.rotation.y = Math.atan2(sin, cos);
    keeper.root.updateMatrixWorld(true);
    keeper.begin();
    keeper.clip("walk", keeper.steps("walk", a.step), a.up * (open < 0.99 ? 0.8 : 0.1));
    keeper.turn("Spine02", keeper.dir(1, 0, 0, TMP), 0.55 * a.up);
    for (const side of ["Left", "Right"] as const) {
      const out = side === "Left" ? 1 : -1;
      HAND.copy(keeper.root.position).setY(BEAM_TOP).addScaledVector(keeper.dir(0, 0, 1, TMP), BEHIND).addScaledVector(keeper.dir(1, 0, 0, TMP), out * 0.24);
      keeper.reach("Arm", side, HAND, keeper.dir(out, -0.4, -0.6, POLE));
    }
    keeper.blend(1 - a.up, crouch);
  });
  return (
    <>
      <primitive object={model} position={[0, 0, COURSE.lockZ]} />
      <primitive object={keeper.root} />
    </>
  );
}
