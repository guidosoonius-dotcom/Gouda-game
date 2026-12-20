"use client";

import { useEffect, useState } from "react";

/** Animated film grain overlay for scene photographs. */
export function Grain({ id, opacity = 0.22, blend = true }: { id: string; opacity?: number; blend?: boolean }) {
  return (
    <svg
      className={`anim-grain pointer-events-none absolute -left-5 -top-5 h-[calc(100%+40px)] w-[calc(100%+40px)] ${blend ? "mix-blend-overlay" : ""}`}
      style={{ opacity }}
      aria-hidden="true"
    >
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
}

/** Static paper fibre texture for parchment and newsprint. */
export function PaperTexture({ id }: { id: string }) {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-50 mix-blend-multiply" aria-hidden="true">
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" />
        <feColorMatrix type="matrix" values="0 0 0 0 .55  0 0 0 0 .5  0 0 0 0 .42  0 0 0 .22 0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
}

let grainTile: string | null = null;

/**
 * A tile of film grain: soft clumps of light and dark specks around zero, so that laid over the picture
 * with plain alpha it adds texture without the grey veil a uniform noise leaves. Made once per page.
 */
function makeGrainTile(size = 160, amp = 0.55) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const img = g.createImageData(size, size);
  const raw = new Float32Array(size * size).map(() => Math.random() * 2 - 1);
  const at = (x: number, y: number) => raw[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // a little of the neighbours in each grain: clumps, not single-pixel static
      const v = at(x, y) * 0.6 + (at(x + 1, y) + at(x, y + 1) + at(x - 1, y) + at(x, y - 1)) * 0.18;
      const i = (y * size + x) * 4;
      const lum = v > 0 ? 255 : 0;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = lum;
      img.data[i + 3] = Math.min(255, Math.abs(v) * amp * 255);
    }
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL("image/png");
}

/** Film grain over a 3D canvas: plain alpha only (a blend mode would cost a full-screen pass). */
export function FilmGrain({ opacity }: { opacity: number }) {
  const [tile, setTile] = useState<string | null>(grainTile);
  useEffect(() => void (tile ?? setTile((grainTile ??= makeGrainTile()))), [tile]);
  if (!tile) return null;
  return (
    <div
      className="anim-grain pointer-events-none absolute -left-5 -top-5 h-[calc(100%+40px)] w-[calc(100%+40px)]"
      style={{ opacity, backgroundImage: `url(${tile})`, backgroundSize: "160px 160px" }}
      aria-hidden="true"
    />
  );
}
