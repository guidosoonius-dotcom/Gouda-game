import * as THREE from "three";
import { TUNING } from "@/game/tuning";
import { lightTarget, Pass, screenTarget, SRGB } from "./fullscreen";
import { unshown, type Grade } from "./grade";

const X = TUNING.gfx.extra;

/**
 * Things that have no place in the real mirror: the water or street that mirrors, what lies flat on it, and the
 * painted sky (what the mirror leaves open shows the sky of the environment). They lie on a layer of their own,
 * which only the eye of the player sees: `layers={UNMIRRORED}`.
 */
export const UNMIRRORED = 2;

/** Read by every material that mirrors. While the mirror is off they point at nothing and `uRealOn.x` is 0. */
const NOTHING = new THREE.DataTexture(new Uint8Array(4), 1, 1);
NOTHING.needsUpdate = true;
export const real = {
  uReal: { value: NOTHING as THREE.Texture },
  uRealFar: { value: NOTHING as THREE.Texture },
  uRealMat: { value: new THREE.Matrix4() },
  /** How far the mirror has faded in, and how many of its pixels cover one metre at one metre. */
  uRealOn: { value: new THREE.Vector2() },
};

/**
 * GLSL: `realAt(p, v, r, blur, k)` is the light that the reflected ray `r` from `p` meets in the real mirror, times
 * how much of the sky it covers (in `a`). `v` points at the eye, `blur` is how far a bundle of rays spreads per
 * metre. `k.x` tells how far to trust the answer: 0 while the mirror is off and beyond the edges of its picture.
 * `realFree(k, d)` is how much of a lamp `d` metres away can be seen past the things the mirror shows there.
 */
export const REAL_GLSL = /* glsl */ `
uniform sampler2D uReal;
uniform sampler2D uRealFar;
uniform mat4 uRealMat;
uniform vec2 uRealOn;
vec2 realUv(vec3 q) { vec4 c = uRealMat * vec4(q, 1.0); return c.xy / max(c.w, 0.01); }
// how near the thing is that the mirror shows there, a little blurred
vec2 realNear(vec2 at) { return max(textureLod(uRealFar, at, 2.0).rg, 0.001); }
vec4 realLight(vec2 at, float t, float wide, float eye) {
  // rays spread on their way, but the open sky has nothing to blur, only the edges of what stands before it
  return textureLod(uReal, at, log2(max(1.0, wide * t * (1.0 - smoothstep(45.0, 80.0, t)) / (t + eye))));
}
vec4 realAt(vec3 p, vec3 v, vec3 r, float blur, out vec3 k) {
  k = vec3(0.0);
  if (uRealOn.x <= 0.0) return vec4(0.0);
  // how far off is what still water would show here; then along the bent ray to that distance, and once more from there
  vec2 a = realUv(p + vec3(-v.x, v.y, -v.z) * 3.0), na = realNear(a);
  float ta = 1.0 / na.x - 1.0;
  vec2 b = realUv(p + r * ta), nb = realNear(b);
  float tb = 1.0 / nb.x - 1.0;
  vec2 c = realUv(p + r * tb), nc = realNear(c);
  // right is an answer that is as near as where it was looked for. Where one thing ends and another begins none of
  // them is quite right: blended, the image bends there instead of crumbling
  vec2 off = abs(vec2(nb.x - na.x, nc.x - nb.x)) / vec2(nb.x + na.x, nc.x + nb.x);
  vec3 w = vec3(0.04, exp2(-10.0 * off));
  w /= w.x + w.y + w.z;
  // where the ripples squeeze the image together one pixel of the screen sees many of the mirror: the angle its rays
  // fan out over. Taken from the ray and not from where it lands, which jumps wherever something nearer begins
  float fan = min(max(length(dFdx(r)), length(dFdy(r))), 0.12);
  float eye = distance(p, cameraPosition), wide = max(blur, fan) * uRealOn.y;
  vec2 at = a * w.x + b * w.y + c * w.z;
  vec2 rim = smoothstep(vec2(0.0), vec2(0.03), at) * smoothstep(vec2(0.0), vec2(0.03), 1.0 - at);
  k = vec3(rim.x * rim.y * uRealOn.x, na * w.x + nb * w.y + nc * w.z);
  return realLight(a, ta, wide, eye) * w.x + realLight(b, ta, wide, eye) * w.y + realLight(c, tb, wide, eye) * w.z;
}
float realFree(vec3 k, float d) {
  // from the average nearness of what is there and its spread (as in soft shadows from a variance map)
  float gap = k.y - 1.0 / (0.6 + d * 0.9);
  float spread = max(k.z - k.y * k.y, 0.00001);
  return gap <= 0.0 ? 1.0 : mix(1.0, smoothstep(0.1, 1.0, spread / (spread + gap * gap)), k.x);
}`;

/** How much light a pixel stands for that is white on the screen, and how far away the open sky is taken to be (m). */
const WHITE = 5;
const SKY = 100;

/**
 * The mirror's picture as the materials can use it: back from what a screen shows to light, and next to it how near
 * to the mirror each thing is (1 at the surface, 0 far away) with its square, which can both be averaged. Glow that
 * floats before the open sky covers nothing, yet it counts.
 */
const TURN = /* glsl */ `
uniform sampler2D tPicture;
uniform sampler2D tDepth;
uniform sampler2D tCurve;
uniform mat4 uBack;
uniform vec3 uEye;
uniform float uPlane;
layout(location = 0) out vec4 oLight;
layout(location = 1) out vec4 oFar;
${SRGB}
vec3 light(vec3 c) {
  c = min(c, 1.0);
  return toLight(c) * texture(tCurve, vec2(max(c.r, max(c.g, c.b)) * 0.99609375 + 0.001953125, 0.5)).r;
}
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec4 c = texelFetch(tPicture, at, 0);
  oLight = vec4(max(light(c.rgb), c.a * light(c.rgb / max(c.a, 0.004))), c.a);
  float z = texelFetch(tDepth, at, 0).r;
  vec4 h = uBack * vec4(vec3(uv, z) * 2.0 - 1.0, 1.0);
  vec3 to = h.xyz / h.w - uEye;
  float whole = length(to);
  float far = z < 1.0 ? clamp(whole - whole * (uPlane - uEye.y) / max(to.y, 0.0001), 0.0, ${SKY.toFixed(1)}) : ${SKY.toFixed(1)};
  float near = 1.0 / (1.0 + far);
  oFar = vec4(near, near * near, 0.0, 1.0);
}`;

const PLANE = new THREE.Plane();
const Q = new THREE.Vector4();
const C = new THREE.Vector4();
const UP = new THREE.Vector3(0, 1, 0);
const M = new THREE.Matrix4();
const BLACK = new THREE.Color(0);
/** From -1..1 to 0..1. */
const BIAS = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

/**
 * A real mirror lying flat at `height`: the whole scene drawn once more, at half the size, by an eye as far below the
 * water as the camera is above it. What moves over the water or the street is in it: the boat, a guard with his
 * lamp, flames, whoever runs past. Everything below the mirror is cut away.
 */
export class RealMirror {
  private readonly picture: THREE.WebGLRenderTarget;
  private readonly light: THREE.WebGLRenderTarget;
  private readonly curve: THREE.DataTexture;
  private readonly turn: Pass;
  private readonly eye = new THREE.PerspectiveCamera();
  private readonly colour = new THREE.Color();

  constructor(private readonly height: number, grade: Grade, samples: number) {
    this.picture = screenTarget(1, 1, { samples, depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType), storeMultisampledDepthBuffer: false });
    this.light = lightTarget(1, 1, { count: 2 });
    for (const t of this.light.textures) (t.generateMipmaps = true), (t.minFilter = THREE.LinearMipmapLinearFilter);
    this.light.textures[1].format = THREE.RGFormat;
    const steps = unshown(grade, WHITE);
    this.curve = new THREE.DataTexture(Uint16Array.from(steps, (v) => THREE.DataUtils.toHalfFloat(v)), steps.length, 1, THREE.RedFormat, THREE.HalfFloatType);
    this.curve.minFilter = this.curve.magFilter = THREE.LinearFilter;
    this.curve.needsUpdate = true;
    this.turn = new Pass(TURN, {
      tPicture: { value: this.picture.texture },
      tDepth: { value: this.picture.depthTexture },
      tCurve: { value: this.curve },
      uBack: { value: new THREE.Matrix4() },
      uEye: { value: new THREE.Vector3() },
      uPlane: { value: height },
    });
    this.eye.matrixAutoUpdate = this.eye.matrixWorldAutoUpdate = false;
  }

  get passes() {
    return [this.turn];
  }

  /** For a picture of this many pixels. */
  size(width: number, height: number) {
    const w = Math.max(1, Math.round(width * X.mirrorScale)), h = Math.max(1, Math.round(height * X.mirrorScale));
    this.picture.setSize(w, h);
    this.light.setSize(w, h);
  }

  /** The eye under the water, and a near plane that lies along the surface. */
  private place(camera: THREE.PerspectiveCamera) {
    const { eye, height } = this;
    const m = eye.matrixWorld.copy(camera.matrixWorld).elements;
    // mirrored up and down, and the right-hand side turned over once more so that front faces stay front faces
    m[0] = -m[0]; m[2] = -m[2];
    m[5] = -m[5]; m[9] = -m[9];
    m[13] = 2 * height - m[13];
    eye.matrixWorldInverse.copy(eye.matrixWorld).invert();
    const p = eye.projectionMatrix.copy(camera.projectionMatrix).elements;
    p[8] = -p[8];
    PLANE.set(UP, -height - 0.01).applyMatrix4(eye.matrixWorldInverse);
    C.set(PLANE.normal.x, PLANE.normal.y, PLANE.normal.z, PLANE.constant);
    Q.set((Math.sign(C.x) + p[8]) / p[0], (Math.sign(C.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
    C.multiplyScalar(2 / C.dot(Q));
    p[2] = C.x; p[6] = C.y; p[10] = C.z + 1; p[14] = C.w;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
  }

  /** Draws the mirror for this camera. False when the camera is not above it. The shadows are made on the way. */
  draw(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, amount: number) {
    camera.updateMatrixWorld();
    if (camera.matrixWorld.elements[13] < this.height + 0.1) return this.off(), false;
    this.place(camera);
    const { eye, turn, picture, light } = this;
    const { background } = scene;
    gl.getClearColor(this.colour);
    const alpha = gl.getClearAlpha();
    scene.background = null;
    gl.setClearColor(BLACK, 0);
    gl.setRenderTarget(picture);
    gl.render(scene, eye);
    scene.background = background;
    M.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    turn.uniforms.uBack.value.copy(M).invert();
    turn.uniforms.uEye.value.setFromMatrixPosition(eye.matrixWorld);
    turn.draw(gl, light);
    gl.setClearColor(this.colour, alpha);
    real.uReal.value = light.textures[0];
    real.uRealFar.value = light.textures[1];
    real.uRealMat.value.multiplyMatrices(BIAS, M);
    real.uRealOn.value.set(amount, (light.height * camera.projectionMatrix.elements[5]) / 2);
    return true;
  }

  off() {
    real.uReal.value = real.uRealFar.value = NOTHING;
    real.uRealOn.value.set(0, 0);
  }

  dispose() {
    this.off();
    this.picture.dispose();
    this.light.dispose();
    this.curve.dispose();
    this.turn.dispose();
  }
}
