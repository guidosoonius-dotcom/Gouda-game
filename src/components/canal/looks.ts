/** How single models are finished when the kit bakes them (`flatten` in Kit.tsx). */
import type { KIND } from "./detailShader";

interface Tone {
  /** How much colour is kept and how bright it stays. Polyfork models are bright and saturated, the kit is dark and dusty. */
  sat?: number;
  gain?: number;
  /** How much darker what faces down is (0..1): bags in a heap stay apart, also where the sun does not come. */
  under?: number;
}

export interface Look extends Tone {
  /** The same for a single material of the model. */
  tone?: Record<string, Tone>;
  /** Surface for a model whose materials have no name (Polyfork): what the detail shader draws on it. */
  kind?: keyof typeof KIND;
  /** Smooth shading, except over edges sharper than this angle (radians). */
  smooth?: number;
  /** Surfaces of this model that are not what the name of their material says. */
  made?: Record<string, keyof typeof KIND>;
  /** The model moves: its pattern sticks to the model instead of to the world, or the grain would swim over it. */
  own?: boolean;
  /** Thinner than one point of the shadow map: it would only draw specks on itself. */
  thin?: boolean;
}

export const LOOKS: Record<string, Look> = {
  windvaan: { sat: 0.1, gain: 0.2 },
  dakladder: { sat: 0.75, gain: 0.55, kind: "wood" },
  ton: { sat: 0.6, gain: 0.65, kind: "wood" },
  drukkerij: { tone: { Lead: { sat: 0.6, gain: 0.4 }, Metal: { sat: 0.5, gain: 0.75 }, Soot: { gain: 0 } } },
  dakluik: { sat: 0.5, gain: 0.24, kind: "wood" },
  pan: { sat: 1, gain: 0.85, smooth: 0.9, thin: true },
  kat: { sat: 0.5, gain: 1, own: true, smooth: 1.1, kind: "fur" },
  wagen: { sat: 0.45, gain: 0.8, kind: "wood", own: true },
  boerderij: { sat: 0.72 },
  molen: { sat: 0.8 },
  wiel: { sat: 0.5, gain: 0.8, own: true, smooth: 0.6 },
  lamoen: { sat: 0.6, gain: 0.95, own: true, smooth: 0.8 },
  aanplakbord: { sat: 0.6, gain: 0.8, kind: "wood" },
  zandzakken: { smooth: 1.1, sat: 0.7, gain: 0.72, under: 0.75 },
  wachtpost: { smooth: 0.8, tone: { Sand: { sat: 0.7, gain: 0.72, under: 0.75 } } },
  prikkeldraad: { sat: 0.5, gain: 0.8 },
  slagboom: { kind: "wood" },
  schilderhuis: { kind: "wood" },
  zak: { own: true, smooth: 1.3, sat: 0.72, gain: 0.98, under: 0.6 },
  knotwilg: { gain: 5, sat: 0.8 },
  boom_kaal: { gain: 4, sat: 0.8 },
  schouw: { own: true },
  vracht: { own: true },
  fiets: { own: true, tone: { Metal: { sat: 0.25, gain: 0.9 } } },
  handkar: { own: true, tone: { Metal: { sat: 0.3, gain: 0.7 }, Wood: { sat: 0.75, gain: 0.9 } } },
  vliegtuig: { own: true },
  eend: { own: true, smooth: 1.1 },
  duif: { own: true, smooth: 1.1, made: { FeatherGrey: "fur" }, tone: { FeatherGrey: { sat: 0.5, gain: 0.8 } } },
  overvalwagen: { own: true, smooth: 0.5, tone: { Uniform: { sat: 0.8, gain: 0.62 }, Paper: { sat: 0.8, gain: 0.5 } } },
  zoeklicht: { own: true },
  // bombed: every pane is out, and the heaps are the insides of a house
  gevel_trap_schade: { made: { WindowDark: "broken" } },
  gevel_klok_schade: { made: { WindowDark: "broken" } },
  gevel_tuit_schade: { made: { WindowDark: "broken" } },
  ruine: { made: { WindowDark: "broken" } },
};

/** Added to a vertex's `kind` when the model is `own`; the detail shader takes it off again. */
export const OWN = 32;
