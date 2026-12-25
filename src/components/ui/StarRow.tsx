"use client";

import { STAR_GAMES, STAR_RULES } from "@/game/stars";
import { useGameStore } from "@/store/useGameStore";

export function Star({ on, color, size = 20 }: { on: boolean; color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.8l2.75 5.83 6.37.79-4.68 4.4 1.2 6.3L12 17.03l-5.64 3.09 1.2-6.3-4.68-4.4 6.37-.79z"
        fill={on ? color : "none"}
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * The best stars of one game and what each one stands for. `dark`: on the night screens; else on paper.
 * `detail`: the three rules underneath (on the chapter card), else just the row (in the newspaper).
 */
export function StarRow({ id, dark = false, detail = false }: { id: number; dark?: boolean; detail?: boolean }) {
  const got = useGameStore((s) => s.stars[id] ?? 0);
  if (!STAR_GAMES[id]) return null;
  const color = dark ? "#e2a93a" : "#8a5a12";
  const rules = STAR_RULES[id];
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2" role="img" aria-label={`${STAR_GAMES[id]}: ${got} van 3 sterren`}>
        <span className="flex gap-0.5">
          {[1, 2, 3].map((n) => (
            <Star key={n} on={n <= got} color={color} />
          ))}
        </span>
        <span className={`font-label text-[length:calc(12px*var(--ts,1))] tracking-wide ${dark ? "text-bone" : "text-[#4f4b42]"}`}>
          {got === 0 ? "Nog niet gespeeld" : got === 3 ? "Helemaal uitgespeeld" : rules[got - 1]}
        </span>
      </div>
      {detail && (
        <ol className={`m-0 list-none p-0 font-label text-[length:calc(11.5px*var(--ts,1))] leading-snug ${dark ? "text-ash" : "text-[#5c5a52]"}`}>
          {rules.map((r, i) => (
            <li key={r} className={i < got ? "line-through decoration-1" : ""}>
              {"★".repeat(i + 1)} {r}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
