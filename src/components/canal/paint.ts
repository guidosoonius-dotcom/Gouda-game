import * as THREE from "three";
import { TUNING } from "@/game/tuning";
import { setCurtain } from "./curtain";
import { screenTarget } from "./fullscreen";
import { Glow } from "./glow";
import type { Grade } from "./grade";
import { allowed, answer, Probe, Quality, took, tooMuch, type Extra, type SceneId } from "./quality";
import { RealMirror, UNMIRRORED } from "./real";

const X = TUNING.gfx.extra;
/** Frames drawn before the curtain opens; the reflections are baked in the third (`mirror.ts`). */
const BAKED = 3;
const BEHIND = 5;

export type ExtraChoice = "auto" | "on" | "off";

/** The picture and what lies over it; made when it is first needed, and gone again when it no longer is. */
class Extras {
  readonly glow: Glow;
  readonly mirror: RealMirror | null;
  private readonly picture: THREE.WebGLRenderTarget;
  private readonly was = new THREE.Vector2();

  constructor(gl: THREE.WebGLRenderer, id: SceneId, grade: Grade) {
    const look = X.scenes[id];
    const samples = (n: number) => Math.min(n, gl.capabilities.maxSamples);
    this.glow = new Glow(look, grade);
    this.mirror = look.mirror === null ? null : new RealMirror(look.mirror, grade, samples(X.mirrorSamples));
    this.picture = screenTarget(1, 1, { samples: samples(X.samples), resolveDepthBuffer: false, storeMultisampledDepthBuffer: false });
  }

  get passes() {
    return [...this.glow.passes, ...(this.mirror?.passes ?? [])];
  }

  draw(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, glow: number, mirror: number) {
    const size = gl.getDrawingBufferSize(SIZE);
    if (!size.equals(this.was)) {
      this.was.copy(size);
      this.picture.setSize(size.x, size.y);
      this.glow.size(size.x, size.y);
      this.mirror?.size(size.x, size.y);
    }
    // the mirror comes first and makes the shadows; the picture itself can use the same ones
    const auto = gl.shadowMap.autoUpdate;
    if (mirror > 0 && this.mirror?.draw(gl, scene, camera, mirror)) gl.shadowMap.autoUpdate = false;
    gl.setRenderTarget(this.picture);
    gl.render(scene, camera);
    gl.shadowMap.autoUpdate = auto;
    this.glow.draw(gl, this.picture, glow);
  }

  dispose() {
    this.picture.dispose();
    this.glow.dispose();
    this.mirror?.dispose();
  }
}
const SIZE = new THREE.Vector2();

/**
 * Draws a 3D scene: just the scene, or with the extras of `quality.ts`. It decides behind the curtain what this phone
 * can take, keeps an eye on the pace afterwards, and opens the curtain once the first pictures are there.
 */
export class Painter {
  readonly quality: Quality;
  private probe: Probe | null = null;
  private extras: Extras | null = null;
  private frame = 0;
  private last = -Infinity;
  /** How far the glow and the mirror have faded in. */
  private glow = 0;
  private mirror = 0;

  constructor(private readonly gl: THREE.WebGLRenderer, private readonly id: SceneId, private readonly grade: Grade, private readonly setDpr: (dpr: number) => void) {
    this.quality = new Quality(window.devicePixelRatio || 1);
  }

  /** The player's choice in the settings; `hifi` off means: spare this phone. */
  choose(choice: ExtraChoice, hifi: boolean) {
    // glow and mirror count in light, brighter than white: not every graphics chip can draw that
    const able = ["EXT_color_buffer_float", "EXT_color_buffer_half_float"].some((e) => this.gl.extensions.has(e));
    const most = able ? allowed(this.id, choice === "on") : 0;
    const ask = choice === "auto" && hifi;
    this.probe = ask && most ? new Probe(most) : null;
    if (ask && !most) answer(this.id, 0);
    this.quality.set(choice === "on" ? most : 0, choice === "on");
  }

  /** The shaders of the extras, for behind the curtain. */
  warm() {
    if (!this.probe && !this.quality.extra) return Promise.resolve();
    this.extras ??= new Extras(this.gl, this.id, this.grade);
    return Promise.all(this.extras.passes.map((p) => this.gl.compileAsync(p.mesh, new THREE.Camera())));
  }

  paint(scene: THREE.Scene, camera: THREE.PerspectiveCamera, dt: number) {
    const { gl, quality, probe } = this;
    if (process.env.NODE_ENV !== "production") (gl.info.autoReset = false), gl.info.reset();
    this.last = performance.now();
    camera.layers.enable(UNMIRRORED);
    // the first frames make the shadow maps, hand the pictures to the graphics chip and bake the reflections
    if (++this.frame <= BAKED) return gl.render(scene, camera);
    const asked = probe?.next ?? null;
    if (probe && asked !== null) {
      const from = performance.now();
      this.draw(scene, camera, asked, 1);
      // reading one pixel back waits until the picture is really finished
      const ctx = gl.getContext();
      ctx.readPixels(0, 0, 1, 1, ctx.RGBA, ctx.UNSIGNED_BYTE, PIXEL);
      probe.took(performance.now() - from);
      if (probe.level === null) return;
      quality.set(probe.level, false);
      answer(this.id, probe.level);
    } else {
      const { dpr } = quality;
      if (quality.tick(dt) && quality.dpr !== dpr) this.setDpr(quality.dpr);
      if (quality.failed) {
        tooMuch(this.id, quality.failed.level, quality.failed.lasting);
        answer(this.id, quality.extra);
        quality.failed = null;
      }
      this.draw(scene, camera, quality.extra, this.frame <= BEHIND ? 1 : dt / X.fade);
    }
    if (this.frame >= BEHIND) setCurtain(true);
  }

  /** `step`: how much further the extras fade in or out in this picture. */
  private draw(scene: THREE.Scene, camera: THREE.PerspectiveCamera, extra: Extra, step: number) {
    const to = (now: number, goal: number) => (now < goal ? Math.min(goal, now + step) : Math.max(goal, now - step));
    this.glow = to(this.glow, extra ? 1 : 0);
    this.mirror = to(this.mirror, extra === 2 ? 1 : 0);
    if (!this.mirror) this.extras?.mirror?.off();
    if (this.glow) return (this.extras ??= new Extras(this.gl, this.id, this.grade)).draw(this.gl, scene, camera, this.glow, this.mirror);
    this.drop();
    this.gl.render(scene, camera);
  }

  private drop() {
    this.extras?.dispose();
    this.extras = null;
  }

  /** The canvas was taken away. Behind another app or in a pause that says nothing; while drawing, the extras were too much. */
  lost() {
    if (!this.quality.extra || performance.now() - this.last > X.blame * 1000) return;
    took(this.id, this.quality.extra);
    answer(this.id, allowed(this.id));
  }

  dispose() {
    this.drop();
  }
}
const PIXEL = new Uint8Array(4);
