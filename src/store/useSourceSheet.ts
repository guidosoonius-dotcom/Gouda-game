import { create } from "zustand";
import type { DisputeId } from "@/data/disputes";
import type { FactId } from "@/data/sources";

interface SourceSheets {
  id: FactId | null;
  dispute: DisputeId | null;
  open: (id: FactId) => void;
  openDispute: (dispute: DisputeId) => void;
  close: () => void;
  closeDispute: () => void;
}

/**
 * The windows any text can open: where a fact comes from (`FactText`) and where sources disagree
 * (`DisputeButton`). Each is mounted once, in `Game.tsx`, above every screen: inside a scrolling page a
 * window is cut off by the fade at the bottom and ends up under the buttons. Not persisted.
 */
export const useSourceSheet = create<SourceSheets>((set) => ({
  id: null,
  dispute: null,
  open: (id) => set({ id }),
  openDispute: (dispute) => set({ dispute }),
  close: () => set({ id: null }),
  closeDispute: () => set({ dispute: null }),
}));
