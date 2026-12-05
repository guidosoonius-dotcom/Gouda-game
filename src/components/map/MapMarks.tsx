"use client";

import { SPOREN } from "@/data/sporen";
import { GEWOON } from "@/data/gewoon";
import { MARK, type MarkKind } from "@/components/ui/icons";

interface Spot {
  kind: MarkKind;
  ids: string[];
  titles: string[];
  map: { x: number; y: number };
}

/** One mark per spot: two traces in the same church share a mark. */
function spots(): Spot[] {
  const out: Spot[] = [];
  const add = (kind: MarkKind, id: string, title: string, map: { x: number; y: number }) => {
    const s = out.find((o) => o.kind === kind && o.map.x === map.x && o.map.y === map.y);
    if (s) (s.ids.push(id), s.titles.push(title));
    else out.push({ kind, ids: [id], titles: [title], map });
  };
  for (const s of SPOREN) add("sporen", s.id, s.title, s.map);
  for (const g of GEWOON) add("gewoon", g.id, g.title, g.map);
  return out;
}
const SPOTS = spots();

/**
 * The sporen (an eye) and gewoon leven (a house) on the Blaeu map, the same signs as on the buttons.
 * A trace you have seen is filled in. `mw`/`mh` are the overlay units, `u` units per screen pixel.
 */
export function MapMarks({ mw, mh, u: U, seen, onOpen }: { mw: number; mh: number; u: number; seen: string[]; onOpen: (kind: MarkKind, id: string) => void }) {
  return (
    <>
      {SPOTS.map((s) => {
        const m = MARK[s.kind];
        const filled = s.kind === "sporen" && s.ids.every((id) => seen.includes(id));
        const open = () => onOpen(s.kind, s.ids.length === 1 ? s.ids[0] : "");
        return (
          <g
            key={`${s.kind}-${s.ids[0]}`}
            transform={`translate(${(s.map.x / 100) * mw} ${(s.map.y / 100) * mh})`}
            role="button"
            tabIndex={0}
            aria-label={`${s.kind === "sporen" ? "Spoor" : "Gewoon leven"}: ${s.titles.join(", ")}`}
            onClick={open}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && open()}
            style={{ cursor: "pointer" }}
          >
            <circle r={22 * U} fill="transparent" />
            <circle r={11 * U} fill={filled ? m.color : "rgba(10,13,17,.85)"} stroke={m.color} strokeWidth={1.3 * U} />
            <g transform={`scale(${U}) translate(-7 -7) scale(0.5833)`} fill="none" stroke={filled ? "#14181d" : m.color} strokeWidth="2.2" strokeLinejoin="round">
              {m.paths.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
            {s.ids.length > 1 && (
              <text x={10 * U} y={-8 * U} fill={m.color} fontFamily="var(--font-label)" fontWeight="700" fontSize={10 * U}>
                {s.ids.length}
              </text>
            )}
          </g>
        );
      })}
    </>
  );
}
