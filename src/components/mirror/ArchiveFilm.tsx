"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { ArchiveFilm as Film } from "@/data/newspapers";
import { sfx } from "@/lib/sound";
import { useGameStore } from "@/store/useGameStore";

/**
 * A real archive photograph, coloured in and moved for a few seconds with AI (Higgsfield). The
 * picture says so itself, the caption names the original, and the original is one tap away. Plays
 * once when it scrolls into view and then holds its last frame; with "minder beweging" it is a still.
 */
export function ArchiveFilm({ film }: { film: Film }) {
  const still = useGameStore((s) => s.settings.still) || !!useReducedMotion();
  const [original, setOriginal] = useState(false);
  const [ended, setEnded] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v || still || original) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && v.paused && !v.ended && v.play().catch(() => setEnded(true)), { threshold: 0.6 });
    io.observe(v);
    return () => io.disconnect();
  }, [still, original]);

  const replay = () => {
    const v = video.current;
    if (!v) return;
    sfx.paper();
    v.currentTime = 0;
    setEnded(false);
    v.play().catch(() => setEnded(true));
  };
  const toggle = () => (sfx.paper(), setOriginal((o) => !o), setEnded(false));

  return (
    <figure className="m-0 flex flex-col gap-1.5">
      <div className="relative overflow-hidden bg-press">
        {original ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/img/archive/${film.original.file}`} alt={film.original.alt} className="block aspect-[4/3] h-auto w-full object-cover" />
        ) : still ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={film.poster} alt={film.alt} className="block aspect-[4/3] h-auto w-full object-cover" />
        ) : (
          <video
            ref={video}
            src={film.video}
            poster={film.poster}
            muted
            playsInline
            preload="metadata"
            aria-label={film.alt}
            onEnded={() => setEnded(true)}
            className="block aspect-[4/3] h-auto w-full object-cover"
          />
        )}
        <span className="absolute left-2 top-2 bg-ink/80 px-1.5 py-0.5 font-label text-[length:calc(11px*var(--ts,1))] font-bold tracking-[0.12em] text-parchment">
          {original ? "ECHTE FOTO" : still ? "AI-INKLEURING" : "AI-INKLEURING EN BEWEGING"}
        </span>
        {!original && !still && ended && (
          <button type="button" onClick={replay} className="absolute bottom-2 right-2 min-h-11 bg-ink/80 px-3 font-label text-[length:calc(11px*var(--ts,1))] font-bold tracking-[0.12em] text-parchment">
            NOG EEN KEER ↻
          </button>
        )}
      </div>
      <figcaption className="flex flex-col gap-1 text-[length:calc(11.5px*var(--ts,1))] leading-snug text-[#3a3935]">
        <span>
          {original
            ? `De echte foto. ${film.original.credit}.`
            : `${still ? "Ingekleurd" : "Ingekleurd en een paar seconden bewogen"} met AI, naar een echte foto. De kleuren en de beweging zijn verzonnen. ${film.original.credit}.`}
        </span>
        <button type="button" onClick={toggle} className="min-h-11 self-start font-label text-[length:calc(11px*var(--ts,1))] font-bold tracking-[0.12em] text-wax-dark underline underline-offset-4">
          {original ? "TERUG NAAR DE KLEUR" : "BEKIJK DE ECHTE FOTO"}
        </button>
      </figcaption>
    </figure>
  );
}
