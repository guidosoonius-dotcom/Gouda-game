"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { stof } from "@/components/canal/library";
import { real, REAL_GLSL } from "@/components/canal/real";
import { NOISE, STOF } from "@/components/canal/surface";
import { SLOPE } from "@/components/canal/library";
import { TUNING } from "@/game/tuning";
import { useGameStore } from "@/store/useGameStore";
import { BRIDGE, DITCHES, DOORS, HW, SHADOW, sunFlat, TOWN, useLand, WALK } from "./land";
import { ROAD } from "./sim";

const paved = ROAD.stretches.filter((s) => s.kind === "keien");
const f = (v: number) => v.toFixed(2);

const PARS = /* glsl */ `
varying vec3 vGround;
varying float vUp;
${NOISE}
${STOF}
${REAL_GLSL}
uniform highp sampler2DArray uLand;
#ifdef HIFI
uniform highp sampler2DArray uLandRelief;
#endif
uniform vec2 uLandSize[3];
uniform float uHW, uRut;
uniform vec2 uBridge, uWalk;
uniform vec3 uTown, uSun;
uniform vec3 uHoles[${ROAD.holes.length}];
uniform vec2 uPaved[${paved.length}];
uniform float uDitches[${DITCHES.length}];
float gPuddle, gWet, gSnow;
vec2 gSlope;   // slopes along x and -z: of the material, and of holes and banks
vec2 gTilt;
float sq(float x) { return x * x; }

// a picture of the ground at a place in metres; the coordinates may jump, their derivatives do not
Stof landAt(int layer, vec2 q, vec2 dx, vec2 dy) {
  Stof o;
  o.col = textureGrad(uLand, vec3(q, float(layer)), dx, dy).rgb * 3.0;
#ifdef HIFI
  vec4 r = textureGrad(uLandRelief, vec3(q, float(layer)), dx, dy);
  o.slope = (r.rg - 0.498) * ${(2 * SLOPE).toFixed(1)};
  o.h = r.b;
#else
  o.slope = vec2(0.0);
  o.h = clamp(dot(o.col, vec3(0.2126, 0.7152, 0.0722)) * 0.7, 0.0, 1.0);
#endif
  return o;
}
Stof blend(Stof a, Stof b, float k) { return Stof(mix(a.col, b.col, k), mix(a.slope, b.slope, k), mix(a.h, b.h, k)); }

// loose ground: two pieces of the photo, the one that stands higher wins, so the repeat never shows
Stof loose(int layer, vec2 m, vec2 mdx, vec2 mdy, vec2 other, float k) {
  vec2 s = uLandSize[layer];
  vec2 q = m / s + vec2(0.5, 0.0), dx = mdx / s * 0.8, dy = mdy / s * 0.8;
  Stof a = landAt(layer, q, dx, dy), b = landAt(layer, q + other, dx, dy);
  return blend(a, b, smoothstep(-0.12, 0.12, k * 1.6 - 0.8 + (b.h - a.h) * 0.7));
}

// setts in running bond, 9 across and 12 courses: every stone is another one of the photo
Stof setts(vec2 m, vec2 mdx, vec2 mdy) {
  vec2 s = uLandSize[2];
  vec2 q = m / s;
  float row = floor(q.y * 12.0);
  vec4 r = pick(vec2(q.x * 9.0 + 0.5 * mod(row + 1.0, 2.0), row));
  return landAt(2, q + vec2(floor(r.x * 9.0) / 9.0, floor(r.y * 6.0) / 6.0), mdx / s * 0.8, mdy / s * 0.8);
}
`;

const PAINT = /* glsl */ `
vec2 p = vGround.xz;
vec2 m = vec2(p.x, -p.y), mdx = dFdx(m), mdy = dFdy(m);
vec4 far = vnoise4(p * 0.045), broad = vnoise4(p * 0.17 + 7.0), mid = vnoise4(p * 0.9 + 3.0), fine = vnoise4(p * 3.7);
float big = far.x * 0.6 + broad.x * 0.4;
float rag = fine.x * 0.6 + mid.x * 0.4;

// water: the Gouwe on the left until the bridge, the ditch the bridge crosses, and the ditches between the fields
float bank = uHW + 2.3 + (vnoise(vec2(p.y * 0.35, 3.0)) - 0.5) * 0.9 + (mid.y - 0.5) * 0.25;
float river = p.y > uBridge.y ? -p.x - bank : -9.0;
// the banks are straight under the bridge and ragged beside it
vec2 nib = (vec2(vnoise(vec2(p.x * 0.42, 5.0)), vnoise(vec2(p.x * 0.42, 15.0))) - 0.5) * 1.7 + (mid.zw - 0.5) * 0.35;
nib = (nib + 0.35) * smoothstep(0.35, 2.2, abs(p.x) - uHW);
float ditch = min(p.y - uBridge.x - 1.2 + nib.x, uBridge.y - 1.2 - p.y + nib.y);
float sloot = -9.0, beside = 1.0;
for (int i = 0; i < ${DITCHES.length}; i++) {
  float off = p.y - uDitches[i] - (vnoise(vec2(p.x * 0.05, 9.0)) - 0.5) * 3.0;
  float w = 0.75 + (vnoise(vec2(p.x * 0.3, float(i) * 9.0)) - 0.5) * 0.5 - abs(off);
  if (w > sloot) { sloot = w; beside = sign(off); }
}
sloot = min(sloot, p.x - uHW - 3.4);
float shore = -max(max(river, ditch), sloot);
if (shore < 0.0 && vUp > 0.5 && vGround.y < 0.05) discard;
if (vGround.y > 0.05) shore = 9.0;

float side = sign(p.x), walk = side > 0.0 ? uWalk.y : uWalk.x;
float out2 = abs(p.x) - uHW;                                      // metres beyond the edge of the road
float town = smoothstep(uTown.x + 2.6, uTown.x - 1.4, p.y + (rag - 0.5) * 2.0) * (1.0 - step(p.y, uTown.y) * step(p.x, uTown.z));
gPuddle = 0.0;
gWet = 0.0;
gTilt = vec2(0.0);
gSlope = vec2(0.0);

// --- grass: each strip between two ditches was mown and grazed differently
Stof g = loose(1, m, mdx, mdy, vec2(0.37, 0.61), broad.y);
vec3 field = mix(vec3(0.150, 0.136, 0.062), vec3(0.186, 0.152, 0.080), vnoise(vec2(floor(p.y / 26.0) * 7.0, 3.0)));
vec3 col = g.col * mix(field, vec3(0.112, 0.118, 0.048), smoothstep(0.55, 0.75, broad.z)) * (0.72 + 0.5 * big);
gSlope = g.slope;
float height = g.h * 0.35;
// trodden and muddy toward the road, and wet clay where the bank goes down to the water
float yard = step(p.y, uTown.y) * step(p.x, uTown.z) * smoothstep(0.30, 0.55, 0.5 * broad.y + 0.5 * mid.z + 0.12 * step(uTown.y - 24.0, p.y));   // carts turn in the yard of the mill
float trod = max(smoothstep(1.1, 0.0, out2 + (mid.z - 0.5) * 1.1), yard);
col = mix(col, g.col * vec3(0.150, 0.117, 0.080), trod * 0.75);
float slip = clamp(1.0 - shore / 1.25, 0.0, 1.0);
vec2 inland = river > max(ditch, sloot) ? vec2(1.0, 0.0) : vec2(0.0, ditch > sloot ? sign(uBridge.x + uBridge.y - 2.0 * p.y) : -beside);
gTilt += inland * 0.7 * slip * smoothstep(0.0, 0.3, slip);
col = mix(col, vec3(0.052, 0.041, 0.029) * (0.6 + 0.8 * g.h), smoothstep(0.62, 0.95, slip + (fine.y - 0.5) * 0.25));
gWet = smoothstep(0.6, 1.0, slip);

// --- the road
float wob = (vnoise(vec2(p.y * 1.3, side * 5.0)) - 0.5) * 0.34 + (rag - 0.5) * 0.22;
float road = smoothstep(-0.16, 0.12, 0.16 + wob - out2);
road = mix(road, step(out2, 0.0), town);
// the yard of the mill is paved up to the doors: at its edges the setts sink away into the earth
float apron = 0.0;
if (p.y < uTown.y && side < 0.0) apron = smoothstep(0.0, 1.5, min(p.x - (${f(DOORS.x - 1)}), 7.0 - abs(p.y - (${f(DOORS.z - 1.5)}))) + (rag - 0.5) * 2.0 + (broad.x - 0.5) * 2.5);
road = max(road, apron);
float rut = 0.0;
if (road > 0.001) {
  float dryer = broad.w;
  Stof s = loose(0, m, mdx, mdy, vec2(0.0, 0.43), mid.w);
  float along = 0.65 * vnoise(vec2(p.y * 0.23, side * 3.0 + 20.0)) + 0.35 * vnoise(vec2(p.y * 0.9, side * 7.0 + 40.0));
  rut = exp(-sq((abs(p.x) - uRut) * 5.4));
  s.slope *= 0.7;
  vec3 sand = mix(vec3(1.0), s.col, 0.72) * vec3(0.226, 0.176, 0.126) * (0.76 + 0.46 * big);
  float soak = clamp(rut * (0.55 + 0.6 * along) + smoothstep(0.62, 0.3, s.h) * 0.35 * (1.0 - dryer), 0.0, 1.0);
  sand *= mix(1.0, 0.56, soak);
  // here and there thaw water stands in a rut
  float strip = smoothstep(0.0, 0.07, smoothstep(0.55, 0.85, along) * 0.8 - (1.0 - rut) * 0.75 - s.h * 0.4 - (fine.z - 0.5) * 0.25) * (1.0 - town);
  Stof r = Stof(sand, s.slope, s.h);
  float pave = 0.0;
  for (int i = 0; i < ${paved.length}; i++) pave = max(pave, smoothstep(-1.4, 2.0, min(uPaved[i].x - p.y, p.y - uPaved[i].y) + (rag - 0.5) * 2.2));
  if (pave > 0.001) {
    // setts: where the paved stretch begins the sand still covers them and only the heads show
    Stof k = setts(m, mdx, mdy);
    float shows = smoothstep(0.0, 0.3, pave * mix(step(out2, 0.3), 1.0, apron) * 1.55 - (1.0 - k.h) * 0.85 - (1.0 - smoothstep(0.0, 0.5, -out2 + wob)) * 0.8 * (1.0 - town) * (1.0 - apron));
    vec3 stone = k.col * vec3(0.150, 0.136, 0.120) * (0.72 + 0.5 * big);
    // earth in the joints, polished heads where the wheels run
    stone = mix(vec3(0.050, 0.040, 0.030), stone, smoothstep(0.12, 0.5, k.h));
    r = blend(r, Stof(stone * (1.0 - 0.14 * rut), k.slope, k.h), shows);
    soak = mix(soak, 0.34 + 0.3 * rut + 0.25 * (1.0 - k.h), shows);
    strip *= 1.0 - shows;
  }
  // wet along the kerb
  soak = max(soak, town * smoothstep(-0.5, -0.05, out2) * 0.8);
  col = mix(col, r.col, road);
  gSlope = mix(gSlope, r.slope, road);
  height = mix(height, r.h, road);
  gWet = mix(gWet, soak * 0.75, road);
  gPuddle = strip * road;

  // --- the potholes: broken edge, a wall that drops into the shade, mud, and at the bottom water with the sky in it
  for (int i = 0; i < ${ROAD.holes.length}; i++) {
    vec2 d = (p - uHoles[i].xy) / vec2(1.0, 0.76);
    float l = length(d);
    if (l > uHoles[i].z * 2.2) continue;
    float R = uHoles[i].z * (0.9 + 0.3 * vnoise(d / (l + 1e-3) * 1.7 + float(i) * 13.0));
    float crumbs = smoothstep(R * 1.95, R * 0.95, l + (rag - 0.5) * 0.35);
    float inside = smoothstep(R * 1.03, R * 0.93, l);
    float sun = dot(d, uSun.xy);
    float rim = -sun + sqrt(max(R * R - l * l + sun * sun, 0.0));    // metres to the edge on the side of the sun
    float shade = inside * smoothstep(0.46 * R, 0.22 * R, rim);
    float pool = smoothstep(0.80 * R, 0.70 * R, l + (fine.w - 0.5) * 0.16 * R);
    vec3 mud = vec3(0.092, 0.070, 0.049) * (0.55 + 0.7 * s.h);
    col = mix(col, mud, crumbs * 0.72);
    col = mix(col, mud * 0.62, inside);
    col *= 1.0 - 0.6 * shade * (1.0 - pool);
    gSlope = mix(gSlope, s.slope, crumbs * 0.8);
    // the way up and down: over the pushed-up rim, down into the bowl
    float t = clamp((l - R * 0.62) / (R * 0.4), 0.0, 1.0), e = (l - R * 1.1) / (0.16 * R);
    gTilt += vec2(d.x, -d.y / 0.76) / max(l, 1e-3) * (1.6 * t * (1.0 - t) * 4.0 * (1.0 - pool) - 0.5 * e * exp(-e * e));
    gWet = max(gWet, crumbs * 0.8);
    gPuddle = max(gPuddle, pool);
    height = mix(height, 0.2, crumbs);
  }
}

// --- pavements in town: clinkers, dirty along the walls (the kerb in between is a real one)
if (town > 0.001 && out2 > 0.0) {
  Stof w = stofAt(4, m.yx * vec2(1.0, -1.0), vec2(0.0));
  vec3 clinker = w.col * vec3(0.128, 0.100, 0.082) * (0.74 + 0.45 * big) * (1.0 - 0.5 * smoothstep(walk - 1.0, walk + 0.2, out2 + (mid.x - 0.5) * 0.5));
  col = mix(col, clinker, town);
  gSlope = mix(gSlope, vec2(-w.slope.y, w.slope.x), town);
  height = mix(height, w.h, town);
  gWet = mix(gWet, 0.25, town);
}

// --- what is left of the snow: grubby and full of holes, along the road, in the lee of the kerb, in the fields
float drift = 0.52 * far.y + 0.26 * broad.w + 0.22 * mid.w;
float cover = smoothstep(0.58, 0.90, drift) * (1.0 - road) * (1.0 - town);
float edge = exp(-sq((out2 - 0.42 - (mid.x - 0.5) * 1.1) * 1.9)) * 0.8 * smoothstep(0.50, 0.80, 0.55 * broad.x + 0.45 * mid.y) * (1.0 - town) * (1.0 - apron);
// swept off the street against the kerb, and what slid off the roofs along the walls: heaps, not a line
float along = p.y + (mid.y - 0.5) * 0.8;
float heap = smoothstep(0.50, 0.78, 0.6 * vnoise(vec2(along * 0.34, side * 4.0 + 1.0)) + 0.4 * vnoise(vec2(along * 1.1, side * 9.0 + 3.0)));
float lee = town * heap * max(smoothstep(-0.75 - 0.5 * rag, -0.1, out2) * step(out2, 0.0), smoothstep(walk - 0.9 - 0.7 * rag, walk - 0.1, out2)) * 0.95;
cover = max(max(cover, edge), lee) * (1.0 - smoothstep(0.35, 0.8, slip));
float crumble = 0.5 * fine.x + 0.3 * vnoise(p * 9.0) + 0.2 * mid.z;
float lies = cover * 1.05 - 0.75 * crumble - 0.40 * height + 0.06;
gSnow = smoothstep(0.02, 0.16, lies) * (1.0 - gPuddle);
// thin at the edge, where the earth shows through; trodden and dusty, whitest where it lies thick
vec3 snow = mix(vec3(0.27, 0.26, 0.25), vec3(0.47, 0.50, 0.54), smoothstep(0.05, 0.42, lies)) * (0.72 + 0.5 * crumble);
col = mix(col, snow, gSnow * mix(0.7, 1.0, smoothstep(0.1, 0.35, lies)));
gSlope *= 1.0 - 0.94 * gSnow;
gWet = max(gWet * (1.0 - gSnow), 0.6 * smoothstep(-0.12, 0.05, lies) * (1.0 - gSnow));

gSlope *= 1.0 - gPuddle;
gTilt *= 1.0 - gPuddle;
col = mix(col * mix(1.0, 0.72, gWet), vec3(0.30, 0.32, 0.34), gPuddle);
diffuseColor.rgb *= col;`;

/**
 * One material paints the whole polder in world space, so nothing has a hard edge: winter grass, the
 * sand road with its two ruts, setts whose heads stand out of the sand where a paved stretch begins,
 * clinkers on the pavements, the potholes, muddy banks, the last of the snow, and holes cut where the
 * Gouwe and the ditches lie lower. The pictures are photographs with their own relief (`land.ts`).
 */
export function useGroundMaterial() {
  const hifi = useGameStore((s) => s.settings.hifi);
  const land = useLand(hifi);
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.95, envMapIntensity: 0.75 });
    m.defines = hifi ? { HIFI: "" } : {};
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, stof, real, {
        uLand: { value: land.colour },
        uLandRelief: { value: land.relief },
        uLandSize: { value: TUNING.ride.look.ground.map((l) => new THREE.Vector2(l.size[0], l.size[1])) },
        uHW: { value: HW },
        uRut: { value: TUNING.ride.cartHalfWidth },
        uBridge: { value: new THREE.Vector2(BRIDGE.to, BRIDGE.from) },
        uWalk: { value: new THREE.Vector2(WALK.left, WALK.right) },
        uHoles: { value: ROAD.holes.map((h) => new THREE.Vector3(h.x, h.z, h.r)) },
        uPaved: { value: paved.map((s) => new THREE.Vector2(s.from, s.to)) },
        uDitches: { value: DITCHES },
        uTown: { value: new THREE.Vector3(TOWN, WALK.leftTo, 0) }, // left of the middle the kerb ends at the yard
        uSun: { value: new THREE.Vector3(sunFlat.x, sunFlat.y, SHADOW) },
      });
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vGround;\nvarying float vUp;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvUp = (modelMatrix * vec4(normal, 0.0)).y;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>\n${PARS}`)
        .replace("#include <map_fragment>", PAINT)
        .replace(
          "#include <roughnessmap_fragment>",
          `float roughnessFactor = mix(mix(0.96, 0.46, clamp(gWet, 0.0, 1.0)), 0.7, gSnow);
          roughnessFactor = mix(roughnessFactor, 0.035, gPuddle);`,
        )
        .replace("#include <metalnessmap_fragment>", "float metalnessFactor = 0.82 * gPuddle;")
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
          if (vUp > 0.5) {
            vec2 s = gSlope + gTilt;
            normal = normalize((viewMatrix * vec4(-s.x, 1.0, s.y, 0.0)).xyz);
          }`,
        )
        .replace(
          "#include <lights_fragment_maps>",
          `#include <lights_fragment_maps>
          if (gPuddle > 0.01) {
            // on a fast phone the horse and the wagon stand in the puddles too (canal/real.ts)
            vec3 v = normalize(cameraPosition - vGround);
            vec3 trust;
            vec4 mirrored = realAt(vGround, v, vec3(-v.x, v.y, -v.z), 0.004, trust);
            radiance = mix(radiance, radiance * (1.0 - mirrored.a) + mirrored.rgb, trust.x * gPuddle);
          }`,
        );
    };
    return m;
  }, [land, hifi]);
  useEffect(() => () => material.dispose(), [material]);
  return material;
}
