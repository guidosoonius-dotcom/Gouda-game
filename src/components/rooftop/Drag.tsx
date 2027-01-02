"use client";

import { useRef } from "react";
import { TUNING } from "@/game/tuning";

/** The thumb goes this far (px) for a full run. */
const RANGE = 84;
/** Inside this ring you sneak. */
const SNEAK = RANGE * TUNING.rooftop.thumb.run;

/**
 * Steering is a drag anywhere on the screen: the ring comes up where the thumb lands. Inside the inner ring you sneak,
 * outside it you run, and letting go is ducking. A thumb that goes too far pulls the ring along.
 */
export function Drag({ onPull, onDown }: { onPull: (ahead: number, side: number) => void; onDown: () => void }) {
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const ring = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLSpanElement>(null);

  const place = (box: DOMRect) => {
    const d = drag.current!;
    if (ring.current) Object.assign(ring.current.style, { left: `${d.x - box.left}px`, top: `${d.y - box.top}px`, opacity: "1" });
  };
  const show = (dx: number, dy: number, run: boolean) => {
    if (!knob.current || !ring.current) return;
    knob.current.style.transform = `translate(${dx}px, ${dy}px)`;
    ring.current.dataset.run = String(run);
  };
  const release = (e: React.PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    onPull(0, 0);
    if (ring.current) ring.current.style.opacity = "0";
  };
  return (
    <div
      role="application"
      aria-label="Sturen: sleep met je duim, waar je wilt op het scherm. Een klein stukje is sluipen, ver is rennen, loslaten is wegduiken."
      className="pointer-events-auto absolute inset-0 touch-none select-none"
      onPointerDown={(e) => {
        // (a new first finger means the old one is gone, also when the phone was locked and never said so)
        if (drag.current && !e.isPrimary) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        place(e.currentTarget.getBoundingClientRect());
        show(0, 0, false);
        onDown();
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (d?.id !== e.pointerId) return;
        let [dx, dy] = [e.clientX - d.x, e.clientY - d.y];
        const far = Math.hypot(dx, dy);
        if (far > RANGE) {
          // the ring comes along, so that turning back works at once
          const over = 1 - RANGE / far;
          Object.assign(d, { x: d.x + dx * over, y: d.y + dy * over });
          [dx, dy] = [dx * (1 - over), dy * (1 - over)];
          place(e.currentTarget.getBoundingClientRect());
        }
        show(dx, dy, far > SNEAK);
        onPull(-dy / RANGE, dx / RANGE);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        ref={ring}
        aria-hidden="true"
        className="group pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-parchment/35 bg-night/20 opacity-0 transition-opacity duration-150 data-[run=true]:border-ochre/80"
        style={{ width: RANGE * 2, height: RANGE * 2 }}
      >
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-parchment/45 bg-night/25 group-data-[run=true]:border-parchment/20" style={{ width: SNEAK * 2, height: SNEAK * 2 }} />
        <span className="label absolute inset-x-0 top-1.5 text-center text-[length:calc(11px*var(--ts,1))] text-parchment/75 group-data-[run=true]:text-ochre">Rennen</span>
        <span ref={knob} className="absolute left-1/2 top-1/2 -ml-[18px] -mt-[18px] h-9 w-9 rounded-full border-2 border-parchment bg-parchment/20 group-data-[run=true]:border-ochre group-data-[run=true]:bg-ochre/35" />
      </div>
    </div>
  );
}
