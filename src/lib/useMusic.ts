"use client";

import { useEffect } from "react";
import { useGameStore } from "@/store/useGameStore";
import { chapterById } from "@/data/places";
import { sceneCue, type Cue, type TrackId } from "@/data/music";
import { CHOICES } from "@/game/choices";
import { music } from "./music";

const CHOICE_IDS = CHOICES.map((c) => c.id as string);

/** In the game shell: the music follows the screen and the chapter, and plays the stings. */
export function useMusicDirector() {
  const view = useGameStore((s) => s.view);
  const chapter = useGameStore((s) => s.chapter);
  const on = useGameStore((s) => s.settings.music);
  useEffect(() => music.enable(on), [on]);
  useEffect(() => {
    const c = chapterById(chapter);
    music.base(sceneCue(view, chapter, c?.task, !!c?.memorial));
  }, [view, chapter]);
  useEffect(
    () =>
      useGameStore.subscribe((s, prev) => {
        // a chapter's newspaper (or the epilogue) put away for the first time
        if ((prev.view === "mirror" && !prev.rereading) || prev.view === "epilogue") {
          if (s.view !== prev.view && s.completed.length > prev.completed.length) return void music.sting("klaar");
        }
        // one dilemma decided (a restore sets many flags at once: no sting)
        const fresh = CHOICE_IDS.filter((id) => s.flags[id] && !prev.flags[id]);
        if (fresh.length === 1 && s.completed === prev.completed) music.sting("keuze");
      }),
    [],
  );
}

/** An overlay with music of its own, for as long as it is shown. */
export function useMusicCue(track: TrackId | null, level = 0.5) {
  useEffect(() => {
    if (!track) return;
    const cue: Cue = { track, level };
    return music.push(cue);
  }, [track, level]);
}
