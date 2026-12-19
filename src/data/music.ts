/**
 * The music: one theme (Suno, "D1") in variants per chapter and place, chosen by the author.
 * Files: `public/audio/*.m4a`, made by `assets/music/build.sh` from the Suno downloads; loop points
 * by `assets/music/loops.py` (bar-aligned from Suno's beat map for the two rhythmic chase pieces).
 */
import type { View } from "@/store/useGameStore";
import { CHAPTERS, type TaskKind } from "./chapters";

export type TrackId = "kaart" | "proloog" | "sintjan" | "daken" | "oosthaven" | "nachtvaart" | "vluchtspoor" | "epiloog";

export interface Track {
  /** Suno song id, the source of the file. */
  suno: string;
  /** What it is, for the credits. */
  title: string;
  /** Plays from 0; at `end` it crossfades back to `start` over `xf` seconds (short: two passages
   *  that are not quite alike must not blur). No loop: plays once. */
  loop?: { start: number; end: number; xf: number };
  /** Tonic of the tension layer in the minigames (Hz, low octave). */
  root?: number;
}

export const TRACKS: Record<TrackId, Track> = {
  kaart: { suno: "efec0849-6c5e-4e73-88a0-fe48348073c6", title: "Titel en kaart: het thema, rustig", loop: { start: 3.81, end: 118.4, xf: 1.5 } },
  proloog: { suno: "7e15b343-eb03-4233-bd43-91a8c7001de6", title: "Proloog, Gouda 2026", loop: { start: 3.81, end: 73.7, xf: 1.5 } },
  sintjan: { suno: "db035cfb-76b7-43e5-a4a9-9e6d33806558", title: "Avond 1, de Sint-Jan: koraal", loop: { start: 44.49, end: 129.68, xf: 1.5 } },
  daken: { suno: "657e583b-bca2-4fdb-b336-499bc242b971", title: "Avond 2, over de daken", loop: { start: 8.877, end: 106.268, xf: 0.5 }, root: 73.42 },
  oosthaven: { suno: "d71d6a34-64c6-47b8-a06f-450b13bb5369", title: "Avond 3, Oosthaven 31: piano", loop: { start: 5.2, end: 125.6, xf: 1.5 } },
  nachtvaart: { suno: "14724554-c235-46e6-86fe-ffcf95551c4b", title: "Avond 4, nachtvaart: barcarolle", loop: { start: 22.76, end: 131.24, xf: 1.5 }, root: 65.41 },
  vluchtspoor: { suno: "31ce78a3-832c-4498-aa95-59bf7881a63a", title: "Avond 5, vluchtspoor", loop: { start: 4.362, end: 132.527, xf: 0.5 }, root: 73.42 },
  epiloog: { suno: "7f1179fa-dfb3-4cb5-b415-b2c79c875a83", title: "Epiloog, mei 1945" },
};

export const trackSrc = (id: TrackId) => `/audio/${id}.m4a`;

/** Each place has its variant; side stories take the variant of their place or time. */
export const PLACE_TRACK: Record<number, TrackId> = {
  1: "sintjan",
  2: "daken",
  3: "oosthaven",
  4: "nachtvaart",
  5: "vluchtspoor",
  7: "nachtvaart", // the ride along the Gouwe: the barcarolle, calm until the guard post
  11: "kaart", // het Weeshuis, 1939: before the war, the theme at rest
  12: "sintjan", // het Stadhuis, juni 1940
  13: "oosthaven", // de Synagoge, 1943
  14: "kaart", // de Markt, ordinary life
  15: "kaart",
  16: "kaart",
  17: "kaart",
};

/** The minigames where the music follows the danger (calm, then tense). */
export const LAYERED_TASKS: TaskKind[] = ["rooftop", "canal", "bicycle", "ride"];

export interface Cue {
  track: TrackId;
  /** 0..1 of the music bus. */
  level: number;
  /** A calm and a tense layer, steered by `music.intensity()`. */
  layered?: boolean;
}

/** Music levels per kind of screen: under reading it stays low. */
export const LEVEL = { title: 0.6, map: 0.5, dossier: 0.42, task: 0.7, quiet: 0.5, mirror: 0.38, epilogue: 0.75, walk: 0.32, scene: 0.5 } as const;

/** What plays on a screen; overlays (a scene in 2026) push their own cue on top (`useMusicCue`). */
export function sceneCue(view: View, chapter: number, task?: TaskKind, memorial = false): Cue {
  const place = PLACE_TRACK[chapter] ?? "kaart";
  switch (view) {
    case "title":
      return { track: "kaart", level: LEVEL.title };
    case "map":
      return { track: "kaart", level: LEVEL.map };
    case "walk":
    case "walkstop":
      return { track: "kaart", level: LEVEL.walk };
    case "dossier":
      return { track: place, level: LEVEL.dossier };
    case "task": {
      const layered = !!task && LAYERED_TASKS.includes(task);
      return { track: place, level: layered ? LEVEL.task : LEVEL.quiet, layered };
    }
    case "mirror":
      return { track: memorial ? "oosthaven" : place, level: LEVEL.mirror };
    case "epilogue":
      return { track: "epiloog", level: LEVEL.epilogue };
  }
}

/** The chapters whose minigame has a tension layer must have a root note for it. */
export const layeredChapters = () => CHAPTERS.filter((c) => LAYERED_TASKS.includes(c.task)).map((c) => c.id);
