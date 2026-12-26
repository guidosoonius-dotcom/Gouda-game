import * as THREE from "three";
import { Pass, SRGB, lightTarget } from "./fullscreen";
import { unshown, type Grade } from "./grade";

export interface GlowLook {
  /** From how much light something glows (1: a white wall in the light of the scene), and how strongly. */
  from: number;
  strength: number;
  /** The weight of each size of glow, from a rim around the lamp to a haze over half the picture. */
  spread: readonly number[];
  /** What the air makes of the colour: smoke lets the red of a fire through and keeps the rest. */
  tint?: readonly number[];
}

/** How much light a pixel stands for that is white on the screen. */
const WHITE = 4;

/**
 * The first step, to half the size: back from what the screen shows to the light it stood for, and only what
 * shines. Four small averages, each weighed by its own brightness, so that a lamp of one pixel does not flicker.
 */
const TAKE = /* glsl */ `
uniform sampler2D tPicture;
uniform sampler2D tCurve;
uniform vec2 uPixel;
uniform vec2 uFrom;
out vec4 o;
${SRGB}
vec3 light(vec2 at) {
  vec3 c = texture(tPicture, at).rgb;
  float top = max(c.r, max(c.g, c.b));
  c = toLight(c) * texture(tCurve, vec2(top * 0.99609375 + 0.001953125, 0.5)).r;
  float m = max(c.r, max(c.g, c.b));
  float soft = clamp(m - uFrom.x + uFrom.y, 0.0, 2.0 * uFrom.y);
  soft = soft * soft / (4.0 * uFrom.y);
  return c * max(soft, m - uFrom.x) / max(m, 1e-4);
}
void main() {
  vec3 sum = vec3(0.0);
  float weight = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 to = vec2(float(i & 1), float(i >> 1)) * 2.0 - 1.0;
    vec3 c = light(uv + to * uPixel);
    float w = 1.0 / (1.0 + max(c.r, max(c.g, c.b)));
    sum += c * w;
    weight += w;
  }
  o = vec4(sum / weight, 1.0);
}`;

/** Halving: thirteen looks at the larger picture, so nothing small jumps between two pixels of the smaller one. */
const HALVE = /* glsl */ `
uniform sampler2D tFrom;
uniform vec2 uPixel;
out vec4 o;
vec3 at(float x, float y) { return texture(tFrom, uv + vec2(x, y) * uPixel).rgb; }
void main() {
  vec3 c = at(0.0, 0.0) * 0.125;
  c += (at(-1.0, -1.0) + at(1.0, -1.0) + at(-1.0, 1.0) + at(1.0, 1.0)) * 0.125;
  c += (at(-2.0, 0.0) + at(2.0, 0.0) + at(0.0, -2.0) + at(0.0, 2.0)) * 0.0625;
  c += (at(-2.0, -2.0) + at(2.0, -2.0) + at(-2.0, 2.0) + at(2.0, 2.0)) * 0.03125;
  o = vec4(c, 1.0);
}`;

/** And back up: each size adds itself to the wider glow under it, spread by a soft tent. */
const SPREAD = /* glsl */ `
uniform sampler2D tFrom;
uniform sampler2D tOwn;
uniform vec2 uPixel;
uniform vec2 uWeight;
out vec4 o;
vec3 at(float x, float y) { return texture(tFrom, uv + vec2(x, y) * uPixel).rgb; }
void main() {
  vec3 c = at(0.0, 0.0) * 4.0;
  c += (at(-1.0, 0.0) + at(1.0, 0.0) + at(0.0, -1.0) + at(0.0, 1.0)) * 2.0;
  c += at(-1.0, -1.0) + at(1.0, -1.0) + at(-1.0, 1.0) + at(1.0, 1.0);
  o = vec4(c / 16.0 * uWeight.x + texture(tOwn, uv).rgb * uWeight.y, 1.0);
}`;

/**
 * The picture with the glow over it. Where nothing glows it stays exactly what it was, and it never gets whiter than
 * white: the light fills up what is left. A little noise, less than one step, hides the steps in a wide faint glow.
 */
const LAY = /* glsl */ `
uniform sampler2D tPicture;
uniform sampler2D tGlow;
uniform vec3 uStrength;
out vec4 o;
${SRGB}
void main() {
  vec3 c = toLight(texelFetch(tPicture, ivec2(gl_FragCoord.xy), 0).rgb);
  c = 1.0 - (1.0 - c) * exp(-texture(tGlow, uv).rgb * uStrength);
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  o = vec4(toScreen(c) + (grain - 0.5) * 0.98 / 255.0, 1.0);
}`;

/** A glow around lamps, fire and the moon, as a lens and damp air give it. All of it happens after the picture is drawn. */
export class Glow {
  private readonly curve: THREE.DataTexture;
  private readonly down: THREE.WebGLRenderTarget[];
  private readonly up: THREE.WebGLRenderTarget[];
  private readonly take: Pass;
  private readonly halve: Pass;
  private readonly spread: Pass;
  private readonly lay: Pass;

  constructor(private readonly look: GlowLook, grade: Grade) {
    const steps = unshown(grade, WHITE);
    this.curve = new THREE.DataTexture(Uint16Array.from(steps, (v) => THREE.DataUtils.toHalfFloat(v)), steps.length, 1, THREE.RedFormat, THREE.HalfFloatType);
    this.curve.minFilter = this.curve.magFilter = THREE.LinearFilter;
    this.curve.needsUpdate = true;
    this.down = look.spread.map(() => lightTarget(1, 1));
    this.up = look.spread.slice(1).map(() => lightTarget(1, 1));
    const pixel = () => ({ value: new THREE.Vector2() });
    this.take = new Pass(TAKE, { tPicture: { value: null }, tCurve: { value: this.curve }, uPixel: pixel(), uFrom: { value: new THREE.Vector2(look.from, look.from * 0.4) } });
    this.halve = new Pass(HALVE, { tFrom: { value: null }, uPixel: pixel() });
    this.spread = new Pass(SPREAD, { tFrom: { value: null }, tOwn: { value: null }, uPixel: pixel(), uWeight: { value: new THREE.Vector2() } });
    this.lay = new Pass(LAY, { tPicture: { value: null }, tGlow: { value: null }, uStrength: { value: new THREE.Vector3() } });
  }

  get passes() {
    return [this.take, this.halve, this.spread, this.lay];
  }

  /** For a picture of this many pixels. */
  size(width: number, height: number) {
    this.down.forEach((t, i) => t.setSize(Math.max(1, Math.round(width / 2 ** (i + 1))), Math.max(1, Math.round(height / 2 ** (i + 1)))));
    this.up.forEach((t, i) => t.setSize(this.down[i].width, this.down[i].height));
  }

  /** Lays the glow over `picture` and puts the result on the canvas. `amount`: 0 to 1, while it comes and goes. */
  draw(gl: THREE.WebGLRenderer, picture: THREE.WebGLRenderTarget, amount: number) {
    const { take, halve, spread, lay, down, up, look } = this;
    take.uniforms.tPicture.value = picture.texture;
    take.uniforms.uPixel.value.set(1 / picture.width, 1 / picture.height);
    take.draw(gl, down[0]);
    for (let i = 1; i < down.length; i++) {
      halve.uniforms.tFrom.value = down[i - 1].texture;
      halve.uniforms.uPixel.value.set(1 / down[i - 1].width, 1 / down[i - 1].height);
      halve.draw(gl, down[i]);
    }
    for (let i = up.length - 1; i >= 0; i--) {
      const from = i === up.length - 1 ? down[i + 1] : up[i + 1];
      spread.uniforms.tFrom.value = from.texture;
      spread.uniforms.tOwn.value = down[i].texture;
      spread.uniforms.uPixel.value.set(1 / from.width, 1 / from.height);
      spread.uniforms.uWeight.value.set(i === up.length - 1 ? look.spread[i + 1] : 1, look.spread[i]);
      spread.draw(gl, up[i]);
    }
    lay.uniforms.tPicture.value = picture.texture;
    lay.uniforms.tGlow.value = up[0].texture;
    lay.uniforms.uStrength.value.fromArray(look.tint ?? [1, 1, 1]).multiplyScalar(look.strength * amount);
    lay.draw(gl, null);
  }

  dispose() {
    this.curve.dispose();
    [...this.down, ...this.up].forEach((t) => t.dispose());
    this.passes.forEach((p) => p.dispose());
  }
}
