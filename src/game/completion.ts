/**
 * How far the game is played ("uitgespeeld"): every evening and the epilogue, every side story, every trace
 * seen on location and every star count as one part each. Stars help the number but never block anything.
 */
import { CHAPTERS } from "@/data/chapters";
import { SIDES } from "@/data/sides";
import { SPOREN } from "@/data/sporen";
import { EPILOGUE } from "./choices";
import { starGameIds } from "./stars";

export interface Completion {
  done: number;
  total: number;
  percent: number;
}

export function completion(completed: number[], seen: string[], stars: Record<number, number>): Completion {
  const evenings = [...CHAPTERS.map((c) => c.id), EPILOGUE];
  const parts = [
    [evenings.filter((id) => completed.includes(id)).length, evenings.length],
    [SIDES.filter((s) => completed.includes(s.id)).length, SIDES.length],
    [SPOREN.filter((s) => seen.includes(s.id)).length, SPOREN.length],
    [starGameIds.reduce((n, id) => n + Math.min(3, stars[id] ?? 0), 0), starGameIds.length * 3],
  ];
  const done = parts.reduce((n, [d]) => n + d, 0);
  const total = parts.reduce((n, [, t]) => n + t, 0);
  return { done, total, percent: Math.floor((done / total) * 100) };
}
