"use client";

import type { Picture } from "@/data/archive";

/**
 * The picture above a trace or story, edge to edge: a real photograph carries its credit underneath.
 * Nothing at all when there is no picture (never a placeholder for players).
 */
export function StoryPicture({ picture, height = 170 }: { picture?: Picture; height?: number }) {
  if (!picture) return null;
  return (
    <figure className="-mx-5 m-0 flex flex-col gap-1" style={{ width: "calc(100% + 2.5rem)" }}>
      <img src={picture.src} alt={picture.alt} className="w-full max-w-none object-cover" style={{ height }} />
      {picture.credit && (
        <figcaption className="px-5 font-news text-[length:calc(11px*var(--ts,1))] italic leading-snug text-ash">{picture.credit}</figcaption>
      )}
    </figure>
  );
}
