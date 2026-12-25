/**
 * Everything green (or straw-yellow), cut out of generated photographs: the leaf cards of the trees
 * (`leaves.webp`) and the plants of `Plants.tsx` (`plants.webp`: reeds, grass, willow shoots). One
 * clock makes them all sway in the same wind.
 */
import * as THREE from "three";
import { pictures } from "./library";

/** Shared by every swaying material: one clock, the boat's position, how hard it brushes the reeds. */
export const sway = { uTime: { value: 0 }, uBoat: { value: new THREE.Vector3() }, uRustle: { value: 0 } };

/** Far away a cut-out thins to nothing, because its mips average the gaps in: make up for that. */
const FULL = `#include <map_fragment>
vec2 leafPx = vMapUv * vec2(textureSize(map, 0));
float leafLod = max(0.0, 0.5 * log2(max(dot(dFdx(leafPx), dFdx(leafPx)), dot(dFdy(leafPx), dFdy(leafPx)))));
diffuseColor.a *= 1.0 + leafLod * 0.3;`;

/** The same normal on both faces of a card: it stands for a round bush, not for a sheet of paper. */
const ROUND = `#include <normal_fragment_begin>
normal = normalize(vNormal);
nonPerturbedNormal = normal;`;

/** Leaves and stalks hardly shine: without this a crown against the moon gets a white rim. */
const MATT = `#include <lights_physical_fragment>
material.specularColor *= 0.35;
material.specularF90 = 0.12;`;

const IPOS = `
#ifdef USE_INSTANCING
  vec3 ipos = instanceMatrix[3].xyz;
#else
  vec3 ipos = modelMatrix[3].xyz;
#endif`;

/** Height of the crown's centre in the tree model (build_boom.py): leaf cards are lit as one ball. */
const CROWN_Y = 5.3;

/**
 * Leaf cards of the trees: normals pointing out of the crown so it shades as one round mass, darker
 * inside and underneath where the light does not reach, every tree at its own stage of autumn, a slow
 * sway of the whole crown and a flutter of the outer leaves.
 */
export function leafMaterial() {
  const m = new THREE.MeshStandardMaterial({ map: pictures.leaves, vertexColors: true, roughness: 0.78, side: THREE.DoubleSide, alphaTest: 0.5, alphaToCoverage: true });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sway);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;\nvarying vec3 vTone;")
      .replace(
        "#include <beginnormal_vertex>",
        `vec3 objectNormal = normalize(position - vec3(0.0, ${CROWN_Y.toFixed(1)}, 0.0));
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3(tangent.xyz);
        #endif`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        ${IPOS}
        float lift = smoothstep(2.5, 7.5, position.y);
        transformed.x += sin(uTime * 0.7 + ipos.x * 0.3 + ipos.z * 0.2) * 0.12 * lift * lift;
        transformed += objectNormal * sin(uTime * 3.1 + dot(position, vec3(3.1, 2.3, 2.7)) + ipos.x) * 0.035 * lift;
        vec3 out3 = (position - vec3(0.0, ${CROWN_Y.toFixed(1)}, 0.0)) / vec3(2.9, 2.5, 2.9);
        float shade = mix(0.22, 1.0, smoothstep(0.35, 1.0, length(out3))) * mix(0.45, 1.1, smoothstep(-0.9, 0.7, out3.y));
        float turn = fract(sin(dot(ipos.xz, vec2(12.9898, 78.233))) * 43758.5453);
        vTone = shade * mix(vec3(0.92, 0.72, 0.5), vec3(0.62, 0.7, 0.5), turn) * (0.8 + 0.4 * fract(turn * 7.0));`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vTone;")
      .replace(
        "#include <map_fragment>",
        `${FULL}
        diffuseColor.rgb *= vTone;
        // a card seen from the side would be a stripe: let it go
        vec3 flat3 = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
        diffuseColor.a *= smoothstep(0.12, 0.42, abs(dot(flat3, normalize(vViewPosition))));`,
      )
      .replace("#include <normal_fragment_begin>", ROUND)
      .replace("#include <lights_physical_fragment>", MATT);
  };
  m.customProgramCacheKey = () => "leaf";
  return m;
}

/** Wind, and the boat brushing past; the picture on a card is chosen per plant (`cell`). */
const plantVertex = (shader: { vertexShader: string; uniforms: object }) => {
  Object.assign(shader.uniforms, sway);
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nattribute vec4 cell;\nuniform float uTime;\nuniform vec3 uBoat;\nuniform float uRustle;\nvarying float vUp;")
    .replace("#include <uv_vertex>", "#include <uv_vertex>\nvMapUv = cell.xy + uv * cell.zw;\nvUp = uv.y;")
    .replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      ${IPOS}
      float h = max(transformed.y, 0.0);
      float bend = h * h * 0.5;
      float gust = sin(uTime * 0.31 + ipos.x * 0.05 + ipos.z * 0.09) * 0.5 + 0.5;
      float wind = (sin(uTime * 1.4 + ipos.x * 0.9 + ipos.z * 0.7) + 0.5 * sin(uTime * 2.3 + ipos.z * 1.3)) * (0.4 + 0.9 * gust);
      float brush = uRustle * smoothstep(3.2, 0.6, distance(ipos.xz, uBoat.xz)) * sin(uTime * 11.0 + ipos.x * 5.0 + h * 3.0);
      transformed.x += (wind * 0.045 + brush * 0.06) * bend;
      transformed.z += cos(uTime * 1.1 + ipos.x) * 0.025 * bend;`,
    );
};

/** Upright cards: lit mostly from above, darker down between the stems. */
export function plantMaterial() {
  const m = new THREE.MeshStandardMaterial({ map: pictures.plants, roughness: 0.9, side: THREE.DoubleSide, alphaTest: 0.45, alphaToCoverage: true });
  m.onBeforeCompile = (shader) => {
    plantVertex(shader);
    shader.vertexShader = shader.vertexShader.replace(
      "#include <beginnormal_vertex>",
      `vec3 objectNormal = normalize(vec3(position.x * 0.9, 0.75, position.z * 0.9));
      #ifdef USE_TANGENT
        vec3 objectTangent = vec3(tangent.xyz);
      #endif`,
    );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vUp;")
      .replace("#include <map_fragment>", `${FULL}\ndiffuseColor.rgb *= mix(0.32, 1.08, smoothstep(0.0, 0.55, vUp));`)
      .replace("#include <normal_fragment_begin>", ROUND)
      .replace("#include <lights_physical_fragment>", MATT);
  };
  m.customProgramCacheKey = () => "plant";
  return m;
}

/** The shadow of a plant has its outline too. */
export function plantShadow() {
  const m = new THREE.MeshDepthMaterial({ map: pictures.plants, alphaTest: 0.45, side: THREE.DoubleSide });
  m.onBeforeCompile = plantVertex;
  m.customProgramCacheKey = () => "plant-shadow";
  return m;
}
