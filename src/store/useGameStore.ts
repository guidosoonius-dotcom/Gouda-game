"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { applyChoice, applyOutcome, type ChoiceId, type Flags, type OutcomeId, OUTCOMES } from "@/game/choices";
import { CHAPTERS } from "@/data/chapters";
import { chapterById, dossierPages } from "@/data/places";
import type { Progress } from "@/game/save";
import { best, type Stars } from "@/game/stars";
import { endReplay, startReplay } from "@/game/replay";
import { HERO_FLAG, type Hero } from "@/game/hero";
import { satchelItems } from "@/data/satchel";

export type View = "title" | "map" | "dossier" | "task" | "mirror" | "epilogue" | "walk" | "walkstop";
export type Mode = "location" | "home";
export interface Settings {
  assist: boolean;
  oneButton: boolean;
  still: boolean;
  ambience: boolean;
  hifi: boolean;
  /** Glow and real reflections in the 3D scenes (`TUNING.gfx.extra`): "auto" only on phones that keep up with it. */
  extra: "auto" | "on" | "off";
  /** The music (`lib/music.ts`), separate from the sound effects. */
  music: boolean;
  /** Short taps in the hand on phones that can (`lib/buzz.ts`). */
  buzz: boolean;
}
/** High picture quality starts on everywhere; a player whose phone stutters turns it off (`SettingsSheet`). */
export const DEFAULT_SETTINGS: Settings = { assist: false, oneButton: false, still: false, ambience: true, hifi: true, extra: "auto", music: true, buzz: true };

/** Where a reload brings the player back: a minigame restarts from its dossier page. */
const RESUME: Record<View, View> = { title: "title", map: "map", dossier: "dossier", task: "dossier", mirror: "mirror", epilogue: "epilogue", walk: "walk", walkstop: "walkstop" };

interface GameState {
  view: View;
  mode: Mode;
  /** Chapter currently open in dossier/task/mirror. */
  chapter: number;
  page: number;
  completed: number[];
  flags: Flags;
  muted: boolean;
  /** Multiplier on all text sizes (`TUNING.ui.textScales`). */
  textScale: number;
  /** Settings (see SettingsSheet). `assist`: gentler minigames (`TUNING.assist`); `oneButton`: a
   *  single button instead of holding two at once; `still`: less motion, on top of the system
   *  setting; `ambience`: the background sound beds; `hifi`: photo detail and relief in the 3D
   *  scenes (`TUNING.gfx.hifi`); `extra`: glow and real reflections on top of that. */
  settings: Settings;
  /** The player's "letter to later", written in the epilogue. Stays on this device. */
  letter: string;
  /** True when the mirror is re-read from the satchel (no progress change on close). */
  rereading: boolean;
  /** Sporen (things to look at on location) the player says they have seen. Stays on this device. */
  seen: string[];
  /** The city walk (no games): the stop that is open (index in `ROUTE`), the places visited, and
   *  whether the newspaper was opened from the walk. Separate from the game's progress. */
  walkStop: number;
  walkSeen: number[];
  walkReading: boolean;
  /** Best stars per game, by chapter or side-story id (`game/stars.ts`). */
  stars: Record<number, number>;
  /** While a finished chapter is played again: the story as it was, put back when the replay ends.
   *  The first time decides your story; a replay only improves the stars. */
  storyFlags: Flags | null;
  /** Scenes at home (`data/family.ts`) already shown over the map. */
  interludes: string[];
  /** "Zo werkt het" was shown once (after the boy or girl choice). Stays on this device. */
  intro: boolean;
  /** Satchel items announced with "In je tas gestopt", and items looked at in the open satchel (the
   *  button keeps a dot until then). Ids from `data/satchel.ts`; derived items, so only ids are kept. */
  satchelShown: string[];
  satchelSeen: string[];

  start: (mode: Mode) => void;
  setMode: (mode: Mode) => void;
  go: (view: View) => void;
  openChapter: (id: number) => void;
  openTask: (id: number) => void;
  nextPage: () => void;
  /** After a dilemma or task: the next dossier page, or the mirror when the dossier is finished. */
  advance: () => void;
  choose: (id: ChoiceId, option: "A" | "B") => void;
  /** Record a choice made in the middle of a task, without leaving the task. */
  decide: (id: ChoiceId, option: "A" | "B") => void;
  finishTask: <K extends OutcomeId>(id: K, value: (typeof OUTCOMES)[K][number]) => void;
  /** Boy or girl (`game/hero.ts`), kept as a flag so it travels with the story. */
  setHero: (hero: Hero) => void;
  seeInterlude: (id: string) => void;
  seeIntro: () => void;
  showInSatchel: (ids: string[]) => void;
  seeInSatchel: (ids: string[]) => void;
  /** Record the stars of the game that was just played; only a better result is kept. */
  scoreGame: (id: number, stars: Stars) => void;
  completeChapter: () => void;
  finishEpilogue: (letter: string) => void;
  rereadMirror: (id: number) => void;
  /** The phone's back button: one step back (a page, a screen), never out of the game by accident. */
  back: () => void;
  toggleMute: () => void;
  setTextScale: (scale: number) => void;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  markSeen: (id: string) => void;
  startWalk: () => void;
  openStop: (index: number, place: number) => void;
  readPaper: (id: number) => void;
  restore: (p: Progress) => void;
  reset: () => void;
}

/** First chapter that is not completed yet (or the last one). */
export function currentChapterId(completed: number[]): number {
  return CHAPTERS.find((c) => !completed.includes(c.id))?.id ?? CHAPTERS[CHAPTERS.length - 1].id;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      view: "title",
      mode: "home",
      chapter: 1,
      page: 0,
      completed: [],
      flags: {},
      muted: false,
      textScale: 1,
      settings: DEFAULT_SETTINGS,
      letter: "",
      rereading: false,
      seen: [],
      walkStop: 0,
      walkSeen: [],
      walkReading: false,
      stars: {},
      storyFlags: null,
      interludes: [],
      intro: false,
      satchelShown: [],
      satchelSeen: [],

      start: (mode) => set({ mode, view: "map" }),
      setMode: (mode) => set({ mode }),
      go: (view) => set(view === "map" ? { view, ...endReplay(get()) } : { view }),
      openChapter: (id) => set((s) => ({ chapter: id, page: 0, view: "dossier", rereading: false, ...startReplay(s, id) })),
      openTask: (id) => set((s) => ({ chapter: id, view: "task", rereading: false, ...startReplay(s, id) })),
      nextPage: () => set((s) => ({ page: s.page + 1 })),
      advance: () => {
        const { chapter, page, mode } = get();
        const pages = dossierPages(chapterById(chapter), mode);
        set(page + 1 < pages.length ? { page: page + 1, view: "dossier" } : { view: "mirror" });
      },
      choose: (id, option) => {
        set((s) => ({ flags: applyChoice(s.flags, id, option) }));
        get().advance();
      },
      decide: (id, option) => set((s) => ({ flags: applyChoice(s.flags, id, option) })),
      finishTask: (id, value) => set((s) => ({ flags: applyOutcome(s.flags, id, value) })),
      setHero: (hero) =>
        set((s) => ({ flags: { ...s.flags, [HERO_FLAG]: hero }, storyFlags: s.storyFlags && { ...s.storyFlags, [HERO_FLAG]: hero } })),
      seeInterlude: (id) => set((s) => (s.interludes.includes(id) ? s : { interludes: [...s.interludes, id] })),
      seeIntro: () => set({ intro: true }),
      showInSatchel: (ids) => set((s) => ({ satchelShown: [...new Set([...s.satchelShown, ...ids])] })),
      seeInSatchel: (ids) => set((s) => ({ satchelShown: [...new Set([...s.satchelShown, ...ids])], satchelSeen: [...new Set([...s.satchelSeen, ...ids])] })),
      scoreGame: (id, stars) => set((s) => ({ stars: { ...s.stars, [id]: best(s.stars[id], stars) } })),
      completeChapter: () => {
        const { chapter, completed, rereading, walkReading } = get();
        if (walkReading) return set({ view: "walkstop", rereading: false, walkReading: false });
        if (rereading) return set({ view: "map", rereading: false });
        set({
          completed: completed.includes(chapter) ? completed : [...completed, chapter].sort((a, b) => a - b),
          view: "map",
          ...endReplay(get()),
        });
      },
      finishEpilogue: (letter) =>
        set((s) => ({ letter, completed: s.completed.includes(6) ? s.completed : [...s.completed, 6].sort((a, b) => a - b), view: "map" })),
      rereadMirror: (id) => set({ chapter: id, view: "mirror", rereading: true }),
      back: () => {
        const { view, page } = get();
        if (view === "map" || view === "walk") return set({ view: "title" });
        if (view === "walkstop") return set({ view: "walk" });
        if (view === "dossier") return set(page > 0 ? { page: page - 1 } : { view: "map", ...endReplay(get()) });
        // leaving the newspaper counts as reading it, as the button at its foot does
        if (view === "mirror") return get().completeChapter();
        if (view === "task" || view === "epilogue") return set({ view: "map", ...endReplay(get()) });
      },
      toggleMute: () => set((s) => ({ muted: !s.muted })),
      setTextScale: (textScale) => set({ textScale }),
      setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),
      startWalk: () => set({ view: "walk", walkReading: false }),
      openStop: (index, place) => set((s) => ({ view: "walkstop", walkStop: index, walkSeen: s.walkSeen.includes(place) ? s.walkSeen : [...s.walkSeen, place] })),
      readPaper: (id) => set({ chapter: id, view: "mirror", rereading: true, walkReading: true }),
      markSeen: (id) => set((s) => (s.seen.includes(id) ? s : { seen: [...s.seen, id] })),
      restore: (p) => set((s) => ({ completed: p.completed, flags: p.flags, stars: p.stars ?? s.stars, storyFlags: null, view: "map" })),
      reset: () => set({ completed: [], flags: {}, stars: {}, storyFlags: null, interludes: [], satchelShown: [], satchelSeen: [], seen: [], walkSeen: [], walkStop: 0, letter: "", chapter: 1, page: 0, view: "title", rereading: false }),
    }),
    {
      name: "koerier-aan-de-gouwe",
      // 2: settings, and where the player was (iOS discards tabs in the background)
      // 3: high picture quality on for everyone; what is already in the satchel counts as seen
      version: 3,
      migrate: (old, version) => {
        let s = (old ?? {}) as Partial<GameState>;
        // version 1 had no settings and no saved position: start those fresh
        if (version < 2) s = { ...s, settings: DEFAULT_SETTINGS, textScale: s.textScale ?? 1 };
        if (version < 3) {
          const had = satchelItems(s.completed ?? [], s.flags ?? {}).map((i) => i.id);
          s = { ...s, settings: { ...DEFAULT_SETTINGS, ...s.settings, hifi: true }, satchelShown: had, satchelSeen: had };
        }
        return s as GameState;
      },
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<GameState>;
        return { ...current, ...p, settings: { ...DEFAULT_SETTINGS, ...p.settings } };
      },
      partialize: (s) => ({
        mode: s.mode,
        completed: s.completed,
        flags: s.flags,
        muted: s.muted,
        textScale: s.textScale,
        settings: s.settings,
        letter: s.letter,
        seen: s.seen,
        walkStop: s.walkStop,
        walkSeen: s.walkSeen,
        walkReading: s.walkReading,
        view: RESUME[s.view],
        chapter: s.chapter,
        page: s.page,
        rereading: s.rereading,
        stars: s.stars,
        storyFlags: s.storyFlags,
        interludes: s.interludes,
        intro: s.intro,
        satchelShown: s.satchelShown,
        satchelSeen: s.satchelSeen,
      }),
    },
  ),
);
