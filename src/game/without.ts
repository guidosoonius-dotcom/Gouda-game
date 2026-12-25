import { chapterById } from "@/data/places";
import type { TaskKind } from "@/data/chapters";
import { useGameStore } from "@/store/useGameStore";
import { OUTCOMES, type OutcomeId } from "./choices";

/** The outcome each 3D game leaves behind. */
const LEAVES: Partial<Record<TaskKind, OutcomeId>> = { canal: "ch4.task", rooftop: "ch2.task", bicycle: "ch5.task", ride: "ch6.task" };

/**
 * Reads on without the game of this chapter: for a phone that cannot show it, or a signal that is gone. The story
 * takes the middle road (the second outcome of three) and there are no stars. In a replay the story stays as it was.
 */
export function goOnWithout() {
  const { chapter, flags, finishTask, advance } = useGameStore.getState();
  const id = LEAVES[chapterById(chapter).task];
  if (id && !flags[id]) finishTask(id, OUTCOMES[id][1]);
  advance();
}
