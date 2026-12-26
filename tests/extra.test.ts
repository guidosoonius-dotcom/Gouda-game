import { readFileSync } from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { shown, toLight, unshown, type Grade } from "@/components/canal/grade";
import { Painter, type ExtraChoice } from "@/components/canal/paint";
import { notes, type SceneId } from "@/components/canal/quality";
import { real } from "@/components/canal/real";
import { TUNING } from "@/game/tuning";

const X = TUNING.gfx.extra;
const GAMES: Record<SceneId, string> = { roof: "rooftop/RoofGame", canal: "canal/CanalGame", bike: "bike/BikeGame", ride: "ride/RideGame" };
const source = (id: SceneId) => readFileSync(path.resolve("src/components", `${GAMES[id]}.tsx`), "utf8");
const ids = Object.keys(X.scenes) as SceneId[];

/** The grade a game gives its canvas, read from the file itself: the components cannot be loaded without a browser. */
function gradeOf(id: SceneId): Pick<Grade, "contrast" | "lift"> {
  const text = source(id).match(/const GRADE: Grade = \{[\s\S]*?\n?\};/)![0];
  const lift = text.match(/lift: \[([^\]]+)\]/)?.[1].split(",").map(Number) as [number, number, number] | undefined;
  return { contrast: Number(text.match(/contrast: ([\d.]+)/)![1]), lift };
}

describe("de extra grafische stand: de afspraken met three", () => {
  // `screenTarget` borrows the shaders of the canvas by calling itself the screen of a headset. If three ever does this
  // another way, every material would be compiled a second time in the middle of a game, or show the wrong colours.
  const three = (file: string) => readFileSync(path.resolve("node_modules/three/src/renderers", file), "utf8").replace(/\s+/g, "");
  it("a target for a headset still gets the shaders of the canvas", () => {
    const programs = three("webgl/WebGLPrograms.js");
    expect(programs).toContain("if(currentRenderTarget===null||currentRenderTarget.isXRRenderTarget===true){toneMapping=renderer.toneMapping;");
    expect(programs).toContain("outputColorSpace:(currentRenderTarget===null)?renderer.outputColorSpace:(currentRenderTarget.isXRRenderTarget===true?currentRenderTarget.texture.colorSpace:");
    const renderer = three("WebGLRenderer.js");
    expect(renderer).toContain("(_currentRenderTarget===null)?_this.outputColorSpace:(_currentRenderTarget.isXRRenderTarget===true?_currentRenderTarget.texture.colorSpace:");
    expect(renderer).toContain("if(_currentRenderTarget===null||_currentRenderTarget.isXRRenderTarget===true){toneMapping=_this.toneMapping;");
    expect(three("shaders/UniformsUtils.js")).toContain("if(currentRenderTarget.isXRRenderTarget===true){returncurrentRenderTarget.texture.colorSpace;");
  });
});

describe("de extra grafische stand: van beeld terug naar licht", () => {
  it.each(ids)("%s: what the screen shows leads back to the light it came from", (id) => {
    const grade = gradeOf(id);
    const table = unshown(grade, 4);
    const back = (v: number) => table[Math.round(v * 255)] * toLight(Math.round(v * 255) / 255);
    for (const light of [0.1, 0.25, 0.5, 0.8]) expect(back(shown(light, grade)) / light, `light ${light}`).toBeGreaterThan(0.93);
    for (const light of [0.1, 0.25, 0.5, 0.8]) expect(back(shown(light, grade)) / light, `light ${light}`).toBeLessThan(1.07);
    // white stands for a lamp, and on the way there nothing jumps
    expect(back(1)).toBeCloseTo(4, 1);
    const seen = Array.from({ length: 255 }, (_, i) => back((i + 1) / 255));
    seen.forEach((v, i) => i && expect(v, `step ${i}`).toBeGreaterThanOrEqual(seen[i - 1]));
    expect(table.every(Number.isFinite)).toBe(true);
  });

  it("has a look for every game, and every game asks for its own", () => {
    expect(ids.sort()).toEqual(Object.keys(GAMES).sort());
    for (const id of ids) {
      expect(source(id)).toContain(`<GameCanvas id="${id}"`);
      expect(X.scenes[id].spread.length).toBe(5);
    }
  });
});

/** A phone that only keeps time: how long a picture takes without extras, with the glow, and with the mirror too. */
function phone(cost: [number, number, number], extensions = ["EXT_color_buffer_half_float"]) {
  let clock = 0;
  let level = 0;
  let shadows: boolean[] = [];
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 0.5, 0.1, 200);
  camera.position.set(0, 5, 0);
  const seen = { plain: 0, passes: 0, mirrors: 0 };
  const gl = {
    capabilities: { maxSamples: 4 },
    extensions: { has: (e: string) => extensions.includes(e) },
    shadowMap: { autoUpdate: true },
    info: { autoReset: true, reset() {} },
    getDrawingBufferSize: (v: THREE.Vector2) => v.set(585, 1266),
    getClearColor: (c: THREE.Color) => c,
    getClearAlpha: () => 1,
    setClearColor() {},
    setRenderTarget() {},
    getContext: () => ({ readPixels: () => void (clock += cost[level]) }),
    render(what: THREE.Object3D, eye: THREE.Camera) {
      if (what !== scene) return void (seen.passes++, (level = Math.max(level, 1)));
      shadows.push(gl.shadowMap.autoUpdate);
      if (eye === camera) seen.plain++;
      else (seen.mirrors++, (level = 2));
    },
  };
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  const make = (id: SceneId, choice: ExtraChoice = "auto", hifi = true) => {
    const p = new Painter(gl as unknown as THREE.WebGLRenderer, id, gradeOf(id) as Grade, () => {});
    p.choose(choice, hifi);
    return p;
  };
  const paint = (p: Painter, pictures: number, dt = 1 / 60) => {
    for (let i = 0; i < pictures; i++) (level = 0), (shadows = []), p.paint(scene, camera, dt);
    return shadows;
  };
  return { make, paint, seen, wait: (ms: number) => void (clock += ms) };
}
const { curtain } = vi.hoisted(() => ({ curtain: { open: false } }));
vi.mock("@/components/canal/curtain", () => ({ setCurtain: (v: boolean) => void (curtain.open = v) }));
const held = (p: Painter) => (p as unknown as { extras: object | null }).extras;

describe("de extra grafische stand: het tekenen", () => {
  beforeEach(() => {
    const box = new Map<string, string>();
    curtain.open = false;
    vi.stubGlobal("window", { devicePixelRatio: 3 });
    vi.stubGlobal("localStorage", { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v) });
    return () => (vi.unstubAllGlobals(), vi.restoreAllMocks());
  });

  it("costs a slow phone nothing: the curtain opens as soon as it did, and nothing extra was ever made", () => {
    const { make, paint, seen } = phone([60, 90, 140]);
    const p = make("bike");
    paint(p, 4);
    expect(curtain.open).toBe(false);
    paint(p, 1);
    expect([curtain.open, p.quality.extra, seen.passes, held(p)]).toEqual([true, 0, 0, null]);
    paint(p, 100);
    expect([seen.plain, seen.passes]).toEqual([105, 0]);
  });

  it("gives a fast phone everything, from the first picture it shows", () => {
    const { make, paint, seen } = phone([4, 6, 9]);
    const p = make("bike");
    expect(paint(p, 5)).toEqual([true, false]); // the mirror makes the shadows, the picture uses the same ones
    expect([curtain.open, p.quality.extra, seen.mirrors]).toEqual([true, 2, 1]);
    expect(real.uRealOn.value.x).toBe(1);
    expect(notes().got?.bike).toBe(2);
    p.dispose();
    expect([held(p), real.uRealOn.value.x]).toEqual([null, 0]);
  });

  it("stops at the glow when only the mirror is too much, and where there is nothing to mirror", () => {
    const one = phone([6, 12, 45]);
    const p = one.make("canal");
    one.paint(p, 40);
    expect([curtain.open, p.quality.extra]).toEqual([true, 1]);
    one.seen.mirrors = 0;
    one.paint(p, 20);
    expect(one.seen.mirrors).toBe(0);
    const two = phone([4, 6, 9]);
    const roof = two.make("roof");
    two.paint(roof, 10);
    expect([roof.quality.extra, two.seen.mirrors]).toEqual([1, 0]);
  });

  it("listens to the player: on is on, off is off, and neither jumps", () => {
    const { make, paint, seen } = phone([30, 60, 90]);
    const p = make("ride", "on");
    paint(p, 5);
    expect([curtain.open, p.quality.extra, seen.mirrors]).toEqual([true, 2, 2]);
    p.choose("off", true);
    paint(p, 3);
    expect(real.uRealOn.value.x).toBeGreaterThan(0.5);
    paint(p, 60);
    expect([held(p), real.uRealOn.value.x]).toEqual([null, 0]);
    const plain = make("ride", "auto", false); // a player who wants a plain picture gets no question either
    paint(plain, 5);
    expect([plain.quality.extra, held(plain)]).toEqual([0, null]);
  });

  it("leaves a graphics chip that cannot count in light alone, whatever the player chose", () => {
    const { make, paint, seen } = phone([4, 6, 9], []);
    for (const choice of ["auto", "on"] as const) {
      const p = make("canal", choice);
      paint(p, 10);
      expect([curtain.open, p.quality.extra, seen.passes, held(p)]).toEqual([true, 0, 0, null]);
    }
    expect(notes().got?.canal).toBe(0);
  });

  it("does not take the canvas away twice", () => {
    const { make, paint, wait } = phone([4, 6, 9]);
    const p = make("canal", "on");
    paint(p, 10);
    // behind another app every canvas may go: that says nothing about the extras
    wait(5000);
    p.lost();
    expect(notes()).toEqual({ most: {} });
    paint(p, 1);
    p.lost();
    expect(notes().got?.canal).toBe(1);
    const again = make("canal", "on");
    paint(again, 10);
    expect(again.quality.extra).toBe(1);
    again.lost();
    const last = make("canal", "on");
    paint(last, 10);
    expect(last.quality.extra).toBe(0);
    // another game may still try
    const other = make("bike");
    paint(other, 10);
    expect(other.quality.extra).toBe(2);
  });
});
