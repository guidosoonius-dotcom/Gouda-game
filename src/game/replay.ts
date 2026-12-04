/**
 * Playing a finished chapter again: the first time decides your story, a replay only improves the stars.
 * When a finished chapter opens, the story (its flags) is put aside; when the replay ends, it comes back.
 */
import type { Flags } from "./choices";

interface ReplayState {
  completed: number[];
  flags: Flags;
  storyFlags: Flags | null;
}

/** Opening chapter `id`: remember the story if this is a replay (and nothing is remembered yet). */
export const startReplay = (s: ReplayState, id: number): Partial<ReplayState> => (s.completed.includes(id) && !s.storyFlags ? { storyFlags: s.flags } : {});

/** Back on the map: the story as it was before the replay. */
export const endReplay = (s: Pick<ReplayState, "storyFlags">): Partial<ReplayState> => (s.storyFlags ? { flags: s.storyFlags, storyFlags: null } : {});
