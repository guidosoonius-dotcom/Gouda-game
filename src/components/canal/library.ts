/**
 * The picture library of the 3D scenes, made from generated photographs (Higgsfield) by
 * `assets/textures/materials.py` and `scenery.py`:
 * - nine building materials in one texture array (`uStof`): the colour as a ratio to its mean, so a
 *   model keeps its own colour;
 * - with "Hoge beeldkwaliteit" their relief in a second one (`uRelief`): slopes, worked out here from
 *   the heights in `height.webp`, and the height itself;
 * - loose pictures: leaves, plants, rooms behind the windows, a loop of flames, puffs of smoke.
 * One small texture of random numbers (`uRnd`) serves all noise in the shaders (see `surface.ts`).
 */
import * as THREE from "three";
import { asset } from "@/lib/asset";
import { TUNING } from "@/game/tuning";

/** Order of the layers; the shader counts on it (`LAYER` in detailShader.ts). */
export const LAYERS = ["brick", "tiles", "wood", "stone", "cobble", "plaster", "bark", "jute", "rubble"] as const;
/** The steepest slope the relief can hold in its 8 bits. */
export const SLOPE = 1.6;

const kit = (name: string) => asset(`/img/kit/${name}.webp`);

/** A tile of 256 x 256 random numbers, always the same ones. */
function randomTexture() {
  const data = new Uint8Array(256 * 256 * 4);
  let s = 0x9e3779b9;
  for (let i = 0; i < data.length; i++) {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    data[i] = (t ^ (t >>> 14)) & 255;
  }
  const tex = new THREE.DataTexture(data, 256, 256);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export const stof = {
  uStof: { value: null as THREE.DataArrayTexture | null },
  uRelief: { value: null as THREE.DataArrayTexture | null },
  uSize: { value: TUNING.gfx.library.map((l) => new THREE.Vector2(l.size[0], l.size[1])) },
  uRnd: { value: randomTexture() },
};

function picture(srgb: boolean) {
  const t = new THREE.Texture();
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Filled by `loadPictures`; materials may hold on to them before that. */
export const pictures = { leaves: picture(true), plants: picture(true), rooms: picture(true), flames: picture(false), smoke: picture(false) };
pictures.flames.generateMipmaps = false;
pictures.flames.minFilter = THREE.LinearFilter;

export async function loadPictures() {
  const loader = new THREE.ImageLoader();
  await Promise.all(
    (Object.keys(pictures) as (keyof typeof pictures)[]).map(async (name) => {
      pictures[name].image = await loader.loadAsync(kit(name));
      pictures[name].needsUpdate = true;
    }),
  );
  return true;
}

/** One material: the metres one picture covers, and how many metres its heights span. */
interface Layer {
  name: string;
  size: readonly number[];
  rise: number;
}

function array(data: Uint8Array, px: number, srgb: boolean) {
  const tex = new THREE.DataArrayTexture(data, px, px, data.length / (px * px * 4));
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** The pixels of a picture, rows bottom-up as the texture's v runs (a data texture is not flipped). */
async function pixels(url: string, w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const img = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  ctx.setTransform(1, 0, 0, -1, 0, h);
  ctx.drawImage(img, 0, 0, w, h);
  img.close();
  return ctx.getImageData(0, 0, w, h).data;
}

/** Slopes and height of every material, from the sheet of heights (three cells wide, top row first). */
function relief(sheet: Uint8ClampedArray, px: number, layers: readonly Layer[]) {
  const out = new Uint8Array(px * px * 4 * layers.length);
  const wide = px * 3;
  const rows = Math.ceil(layers.length / 3);
  layers.forEach(({ size, rise }, l) => {
    const x0 = (l % 3) * px;
    const y0 = (rows - 1 - Math.floor(l / 3)) * px;
    const at = (x: number, y: number) => sheet[((y0 + ((y + px) % px)) * wide + x0 + ((x + px) % px)) * 4];
    // metres per grey step, over the eight pixels of the Sobel kernel, into the range of a byte
    const gx = ((rise / 255) * (px / size[0]) * 127) / (8 * SLOPE);
    const gy = ((rise / 255) * (px / size[1]) * 127) / (8 * SLOPE);
    let o = l * px * px * 4;
    for (let y = 0; y < px; y++) {
      for (let x = 0; x < px; x++, o += 4) {
        const a = at(x - 1, y - 1), b = at(x, y - 1), c = at(x + 1, y - 1), d = at(x - 1, y), e = at(x + 1, y), f = at(x - 1, y + 1), g = at(x, y + 1), h = at(x + 1, y + 1);
        out[o] = Math.max(0, Math.min(255, 127.5 + (c + 2 * e + h - a - 2 * d - f) * gx));
        out[o + 1] = Math.max(0, Math.min(255, 127.5 + (f + 2 * g + h - a - 2 * b - c) * gy));
        out[o + 2] = at(x, y);
        out[o + 3] = 255;
      }
    }
  });
  return array(out, px, false);
}

/** Loads a set of materials: at full size with relief, or small and flat for a phone that needs the room. */
export async function loadLayers(url: (name: string) => string, layers: readonly Layer[], sheet: string, hifi: boolean) {
  const px = hifi ? 512 : 256;
  const data = new Uint8Array(px * px * 4 * layers.length);
  const [heights] = await Promise.all([
    hifi ? pixels(url(sheet), px * 3, px * Math.ceil(layers.length / 3)) : null,
    ...layers.map(async ({ name }, i) => data.set(await pixels(url(name), px, px), i * px * px * 4)),
  ]);
  return { colour: array(data, px, true), relief: heights ? relief(heights as Uint8ClampedArray, px, layers) : null };
}

/** The materials of the kit. */
export const loadMaterials = (hifi: boolean) => loadLayers(kit, TUNING.gfx.library, "height", hifi);
