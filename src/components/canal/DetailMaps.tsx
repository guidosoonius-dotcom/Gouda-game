"use client";

import { useLayoutEffect } from "react";
import { preload, suspend } from "suspend-react";
import { useGameStore } from "@/store/useGameStore";
import { loadMaterials, loadPictures } from "./library";
import { setLibrary } from "./materials";

const PICTURES = "kit-pictures";
const MATERIALS = "kit-materials";
const pictures = () => loadPictures();
const materials = (_: string, hifi: boolean) => loadMaterials(hifi);

/** Start loading while the dossier is open, so the minigame does not wait for it. */
export function preloadDetailMaps() {
  if (typeof window === "undefined") return;
  preload(pictures, [PICTURES]);
  preload(materials, [MATERIALS, useGameStore.getState().settings.hifi]);
}

/**
 * Puts the picture library on the kit before the warm-up compiles the scene (it sits in front of
 * `Warmup` in the canvas' Suspense): sharp and with relief for "Hoge beeldkwaliteit", else smaller
 * and flat.
 */
export function DetailMaps() {
  const hifi = useGameStore((s) => s.settings.hifi);
  suspend(pictures, [PICTURES]);
  const maps = suspend(materials, [MATERIALS, hifi]);
  useLayoutEffect(() => setLibrary(maps), [maps]);
  return null;
}
