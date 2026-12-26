import * as THREE from "three";

/** The glass in the casement, across and up the slope (m). */
export const PANE = { w: 1.21, l: 1.51 };
/** How far below the glass the shop lies, how many metres of it the picture covers, and which part of it is under the middle. */
const SHOP = { deep: 2, wide: 2.3, at: [0.4, 0.375] };

/**
 * The pane of the skylight. The shop below is a picture (made with Higgsfield, `assets/textures/scenery.py press`) that
 * lies two metres under the glass, so it shifts behind the bars as the camera moves. In front of it hangs the
 * blackout: a curtain that leaves a chink of light until somebody below pulls it aside.
 */
export function createPane(shop: THREE.Texture) {
  const uniforms = {
    uShop: { value: shop },
    /** 0 drawn .. 1 aside; the lamp in the shop; how far the press lets the light through the chink. */
    uCurtain: { value: 0 },
    uLamp: { value: 0 },
    uBeat: { value: 1 },
  };
  const material = new THREE.MeshStandardMaterial({ color: "#05070a", roughness: 0.07, metalness: 0, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vPane;\nvarying vec3 vEye;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPane = position.xy;\nvEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec2 vPane;
        varying vec3 vEye;
        uniform sampler2D uShop;
        uniform float uCurtain, uLamp, uBeat;
        float ph(float x) { return fract(sin(x * 127.1) * 43758.5453); }
        float pn(float x) { float i = floor(x), f = fract(x); return mix(ph(i), ph(i + 1.0), f * f * (3.0 - 2.0 * f)); }`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        if (gl_FrontFacing) {
          // old glass is not flat: the shop swims a little
          vec2 g = vPane + 0.006 * vec2(pn(vPane.y * 9.0) + pn(vPane.x * 5.0 + 3.0), pn(vPane.x * 8.0 + 7.0)) - 0.006;
          vec2 q = g + (g - vEye.xy) * ${SHOP.deep.toFixed(1)} / max(vEye.z, 0.5);
          vec2 at = vec2(${SHOP.at[0]}, ${SHOP.at[1]}) + q / ${SHOP.wide.toFixed(2)};
          vec2 rim = smoothstep(vec2(0.0), vec2(0.06), at) * smoothstep(vec2(0.0), vec2(0.06), 1.0 - at);
          vec3 shop = texture(uShop, at).rgb * rim.x * rim.y * 3.4;
          // the curtain hangs in folds, and the folds close up as it goes
          float edge = mix(-${(PANE.w / 2).toFixed(3)} + 0.014, ${(PANE.w / 2).toFixed(3)} * 0.8, uCurtain);
          float ragged = edge + 0.012 * pn(vPane.y * 7.0 + 2.0) + 0.05 * uCurtain * (pn(vPane.y * 2.3 + 5.0) - 0.5);
          float along = (vPane.x - ragged) / (${(PANE.w / 2).toFixed(3)} - edge);
          float cloth = smoothstep(-0.004, 0.004, vPane.x - ragged);
          float fold = 0.5 + 0.5 * sin(along * 46.0 + 2.2 * pn(along * 7.0) + 0.8 * pn(vPane.y * 3.0));
          vec3 dark = vec3(0.05, 0.028, 0.014) * (0.15 + 0.85 * fold) * (0.35 + 0.65 * uCurtain);
          float chink = mix(0.35 + 0.65 * uBeat, 1.0, uCurtain);
          // with the lamp out there is only a little moon left down there
          vec3 moonlit = dot(shop, vec3(0.3, 0.5, 0.2)) * vec3(0.022, 0.034, 0.056) * uCurtain;
          totalEmissiveRadiance += mix(shop * chink, dark, cloth) * uLamp + mix(moonlit, vec3(0.0), cloth) * (1.0 - uLamp);
        }`,
      )
      // the glass mirrors the sky; the lamp that keeps the courier readable has no place in it
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular = vec3(0.0);");
  };
  return { material, uniforms };
}
