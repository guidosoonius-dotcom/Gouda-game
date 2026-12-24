import { memo } from "react";
import { H, LAKE, W, type Pos } from "@/game/zeil";

/** A small fixed noise, so every tuft and ripple stays where it is between renders. */
const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Reed stems of one square: thin leaning strokes, some with a plume. */
function Reeds({ x, y, c }: { x: number; y: number; c: number }) {
  return (
    <g>
      <ellipse cx={(x + 0.5) * c} cy={(y + 0.62) * c} rx={c * 0.56} ry={c * 0.46} fill="#1c2a24" opacity=".75" />
      {Array.from({ length: 17 }, (_, i) => {
        const s = x * 31 + y * 57 + i;
        const px = (x + 0.02 + 0.96 * rnd(s)) * c;
        const py = (y + 0.35 + 0.68 * rnd(s + 0.3)) * c;
        const h = c * (0.34 + 0.3 * rnd(s + 0.6));
        const lean = (rnd(s + 0.9) - 0.25) * c * 0.2;
        const tone = ["#7d8a55", "#98a06a", "#5f7048", "#b3a874"][Math.floor(rnd(s + 1.3) * 4)];
        return (
          <g key={i}>
            <path d={`M${px} ${py} q${lean * 0.2} ${-h * 0.6} ${lean} ${-h}`} stroke={tone} strokeWidth="1.5" fill="none" strokeLinecap="round" />
            {i % 4 === 0 && <path d={`M${px + lean} ${py - h} l${lean * 0.2} ${-c * 0.1}`} stroke="#8a6a45" strokeWidth="2.6" strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  );
}

/** The lake under the squares: evening water with ripples across the wind, and reeds along the banks. */
const Water = memo(function Water({ c }: { c: number }) {
  return (
    <>
      <defs>
        <linearGradient id="lake-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4d6f83" />
          <stop offset=".45" stopColor="#31536a" />
          <stop offset="1" stopColor="#213c4f" />
        </linearGradient>
      </defs>
      <rect width={W * c} height={H * c} fill="url(#lake-water)" />
      {Array.from({ length: 120 }, (_, i) => {
        const x = rnd(i) * W * c;
        const y = rnd(i + 0.5) * H * c;
        const w = 7 + 15 * rnd(i + 0.8);
        return <path key={i} d={`M${x} ${y} q${w / 4} -2.4 ${w / 2} 0 t${w / 2} 0`} stroke={i % 3 ? "#a9c6d2" : "#10222e"} strokeOpacity={i % 3 ? 0.2 : 0.3} strokeWidth="1.1" fill="none" />;
      })}
      {LAKE.flatMap((row, y) => [...row].map((ch, x) => ch === "r" && <Reeds key={`${x},${y}`} x={x} y={y} c={c} />))}
    </>
  );
});

/** `track`: where the boat has been, drawn as its wake. */
export function Lake({ cell: c, track }: { cell: number; track: Pos[] }) {
  return (
    <svg width={W * c} height={H * c} viewBox={`0 0 ${W * c} ${H * c}`} className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <Water c={c} />
      {track.length > 1 && (
        <polyline points={track.map((p) => `${(p.x + 0.5) * c},${(p.y + 0.5) * c}`).join(" ")} fill="none" stroke="#e8f1f2" strokeOpacity=".5" strokeWidth="2.2" strokeDasharray="1 6" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

/** The boat from above, bow up: a clinker hull with the sail out to one side. `sail` is that side. */
export function BoatMark({ angle, sail }: { angle: number; sail: 1 | -1 }) {
  return (
    <svg width="34" height="40" viewBox="0 0 34 40" aria-hidden="true" className="relative drop-shadow-[0_3px_3px_rgba(6,14,20,.6)] transition-transform duration-300 ease-out" style={{ transform: `rotate(${angle}deg)` }}>
      <path d="M17 2 C25 11 26 26 23 37 L11 37 C8 26 9 11 17 2Z" fill="#6f4526" stroke="#2c1a0e" strokeWidth="1.2" />
      <path d="M17 7 C22 14 23 25 21 34 L13 34 C11 25 12 14 17 7Z" fill="#a9773f" />
      <path d="M12.6 21h8.8M12.8 28h8.4" stroke="#5b3a1e" strokeWidth="2" />
      <g transform={`translate(17 13) scale(${sail} 1)`}>
        <path d="M0 0 C9 6 14 13 13 23 C8 18 3 12 0 0Z" fill="#f3ecdb" stroke="#8b8372" strokeWidth=".7" />
        <path d="M0 0 L13 23" stroke="#3b2616" strokeWidth="1.4" />
      </g>
      <circle cx="17" cy="13" r="1.8" fill="#2c1a0e" />
    </svg>
  );
}
