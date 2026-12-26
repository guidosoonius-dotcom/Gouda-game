import * as THREE from "three";

/** One triangle that covers the whole target: no seam down the middle, as two would have. */
const triangle = new THREE.BufferGeometry();
triangle.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
export const LENS = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

/** GLSL: from the values of a picture to light and back, exactly as the screen does it (sRGB). */
export const SRGB = /* glsl */ `
vec3 toLight(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 toScreen(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }`;

/**
 * One step over a whole picture. The fragment shader gets `uv` (0 to 1) and writes its own outputs. The target is
 * always cleared first, although every pixel is overwritten: a phone would otherwise fetch the old picture back.
 */
export class Pass {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>;
  constructor(fragment: string, readonly uniforms: Record<string, THREE.IUniform>) {
    const material = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: "in vec3 position;\nout vec2 uv;\nvoid main() { uv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: `precision highp float;\nprecision highp int;\nin vec2 uv;\n${fragment}`,
      uniforms,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      blending: THREE.NoBlending,
    });
    this.mesh = new THREE.Mesh(triangle, material);
    this.mesh.frustumCulled = false;
  }
  draw(gl: THREE.WebGLRenderer, target: THREE.WebGLRenderTarget | null) {
    gl.setRenderTarget(target);
    gl.render(this.mesh, LENS);
  }
  dispose() {
    this.mesh.material.dispose();
  }
}

/** A target for light: half floats, so a lamp can be brighter than white. */
export const lightTarget = (width: number, height: number, options: THREE.RenderTargetOptions = {}) =>
  new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...options });

/**
 * A target that holds the picture just as the canvas would show it: same colours, same edges, 8 bits. three makes a
 * second set of shaders for every ordinary target (without grade and in another colour space); one that it takes for
 * the screen of a headset gets those of the canvas, so switching the extras on or off compiles nothing
 * (`tests/extra.test.ts` keeps an eye on this when three is updated).
 */
export function screenTarget(width: number, height: number, options: THREE.RenderTargetOptions = {}) {
  const t = new THREE.WebGLRenderTarget(width, height, {
    type: THREE.UnsignedByteType,
    format: THREE.RGBAFormat,
    internalFormat: "RGBA8",
    colorSpace: THREE.SRGBColorSpace,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    ...options,
  });
  (t as unknown as { isXRRenderTarget: boolean }).isXRRenderTarget = true;
  return t;
}
