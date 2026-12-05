import { create } from "zustand";
import type { FactId } from "@/data/sources";

/**
 * Which fact's source window is open, for facts in running text (`FactText`). One sheet for the
 * whole game, mounted in `Game.tsx`; not persisted.
 */
export const useSourceSheet = create<{ id: FactId | null; open: (id: FactId) => void; close: () => void }>((set) => ({
  id: null,
  open: (id) => set({ id }),
  close: () => set({ id: null }),
}));
