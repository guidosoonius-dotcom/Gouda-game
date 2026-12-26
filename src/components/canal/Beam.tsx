"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { GLEAM } from "./cards";
import { sway } from "./materials";
import { rippleTexture } from "./mirror";
import { UNMIRRORED } from "./real";

const UP = new THREE.Vector3(0, 1, 0);
const DIR = new THREE.Vector3();

const vert = /* glsl */ `
varying vec3 vN;
varying vec3 vV;
varying vec3 vW;
varying float vAlong;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalMatrix * normal;
  vV = -mv.xyz;
  vW = (modelMatrix * vec4(position, 1.0)).xyz;
  vAlong = 0.5 - position.y;
  gl_Position = projectionMatrix * mv;
}`;

const frag = /* glsl */ `
uniform vec3 uColor;
uniform float uPower;
uniform float uTime;
uniform float uFloor;
varying vec3 vN;
varying vec3 vV;
varying vec3 vW;
varying float vAlong;
float bh(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float bn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(bh(i), bh(i + vec3(1,0,0)), f.x), mix(bh(i + vec3(0,1,0)), bh(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(bh(i + vec3(0,0,1)), bh(i + vec3(1,0,1)), f.x), mix(bh(i + vec3(0,1,1)), bh(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main() {
  // a cone of lit air is thick in the middle and thin at its sides: no hard outline
  float thick = abs(dot(normalize(vN), normalize(vV)));
  thick = thick * thick * (3.0 - 2.0 * thick);
  // bright where the light leaves the lamp, spread thin (and gone just before the ground) at the far end
  float fall = 1.0 / (1.0 + 2.6 * vAlong) * (1.0 - smoothstep(0.82, 1.0, vAlong));
  float mist = 0.55 + 0.9 * bn(vW * 0.55 + vec3(uTime * 0.22, uTime * 0.05, uTime * 0.12)) * (0.6 + 0.6 * bn(vW * 1.7 - vec3(uTime * 0.3, 0.0, 0.0)));
  // the lower side of a slanting cone dips into the water: let it melt away before it does, or it draws a hard arch
  float low = smoothstep(uFloor, uFloor + 2.2, vW.y);
  float a = thick * fall * mist * uPower * low;
  a += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  gl_FragColor = vec4(uColor, max(a, 0.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/**
 * A searchlight's beam in the damp air: a cone whose edges melt away, with drifting mist in it.
 * `aim(from, to)` points it; radius is that of the pool of light at the far end; `floor` is the height
 * of the ground or water it falls on.
 */
export function useBeam(radius: number, power = 0.5, color = "#ffd98a", floor = -100) {
  const mesh = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.06, 1, 1, 36, 6, true);
    const m = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: { uColor: { value: new THREE.Color(color) }, uPower: { value: power }, uTime: sway.uTime, uFloor: { value: floor } },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      ...GLEAM,
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = 5;
    mesh.userData.noMirror = true;
    mesh.layers.set(UNMIRRORED); // a cone looks thick from the side; from under the water you would look right into it
    return mesh;
  }, [color, power, floor]);
  useEffect(() => () => (mesh.geometry.dispose(), mesh.material.dispose()), [mesh]);
  return useMemo(
    () => ({
      mesh,
      aim(from: THREE.Vector3, to: THREE.Vector3) {
        const len = DIR.copy(to).sub(from).length();
        mesh.position.copy(from).addScaledVector(DIR, 0.5);
        mesh.quaternion.setFromUnitVectors(UP, DIR.normalize().negate());
        mesh.scale.set(radius, len, radius);
      },
    }),
    [mesh, radius],
  );
}

const poolVert = /* glsl */ `
varying vec2 vP;
varying vec3 vW;
void main() {
  vP = position.xy * 2.0;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const poolFrag = /* glsl */ `
uniform vec3 uColor;
uniform float uPower;
uniform float uBand;
uniform float uTime;
uniform sampler2D uRipple;
varying vec2 vP;
varying vec3 vW;
void main() {
  float d = mix(length(vP), abs(vP.y), uBand);
  // the edge is soft but clear: inside the light means seen
  float edge = smoothstep(1.0, 0.86, d);
  // the same ripples as the water has: the light lies unevenly over them, and glitters on a crest here and there
  float r1 = texture2D(uRipple, vW.xz * 0.16 + uTime * vec2(0.012, -0.02)).b;
  float r2 = texture2D(uRipple, vW.zx * 0.47 + uTime * vec2(-0.03, 0.022)).b;
  float crest = smoothstep(0.6, 0.86, r1 * 0.45 + r2 * 0.62);
  float a = edge * (0.34 + 0.66 * exp(-d * d * 2.6)) * (0.62 + 0.3 * r1 + 0.3 * r2 + 0.75 * crest) + 0.1 * smoothstep(0.1, 0.0, abs(d - 0.93));
  gl_FragColor = vec4(uColor, max(a, 0.0) * uPower);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** The light lying on the water (or the tiles): a round pool, or a band across the whole width. */
export function usePool(band = false, power = 0.42, color = "#ffd48a") {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: poolVert,
        fragmentShader: poolFrag,
        uniforms: { uColor: { value: new THREE.Color(color) }, uPower: { value: power }, uBand: { value: band ? 1 : 0 }, uTime: sway.uTime, uRipple: { value: rippleTexture() } },
        transparent: true,
        depthWrite: false,
        ...GLEAM,
      }),
    [band, power, color],
  );
  useEffect(() => () => material.dispose(), [material]);
  return material;
}
