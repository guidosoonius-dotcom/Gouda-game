"use client";

import { useState } from "react";
import { REF_KINDS, REFS, type RefId } from "@/data/refs";
import { FACTS } from "@/data/sources";
import { RefItem } from "./RefLinks";

const BY_KIND = REF_KINDS.map((k) => ({
  ...k,
  ids: (Object.keys(REFS) as RefId[]).filter((id) => REFS[id].kind === k.kind).sort((a, b) => REFS[a].by.localeCompare(REFS[b].by, "nl")),
}));

const ALL = Object.values(FACTS);
const CHECKED = ALL.filter((f) => f.verified).length;

/** Every source in the game on one page, grouped by archive, book and website (in "Over dit spel"). */
export function SourceList() {
  const [open, setOpen] = useState<RefId | null>(null);
  return (
    <div className="flex flex-col gap-5">
      <p className="m-0 font-news text-[length:calc(15px*var(--ts,1))] leading-[1.5] text-[#d8d0be]">
        Alle bronnen achter de feiten in dit spel. Een link opent in een nieuw tabblad. Staat een boek of archiefstuk niet online, dan
        gaat de link naar de catalogus.
      </p>
      <p className="m-0 font-news text-[length:calc(15px*var(--ts,1))] leading-[1.5] text-[#d8d0be]">
        Van de {ALL.length} feiten zijn er nu {CHECKED} gecontroleerd: minstens twee betrouwbare bronnen zeggen het, los van elkaar.
        Wikipedia telt daarbij niet mee, en een bron die nog niet is nagelezen ook niet. De andere feiten herken je aan de stippellijn met [?].
      </p>
      {BY_KIND.map((g) => (
        <section key={g.kind} aria-label={g.title} className="flex flex-col gap-2">
          <span className="label text-[length:calc(11px*var(--ts,1))] text-ochre">
            {g.title} · {g.ids.length}
          </span>
          {g.ids.map((id) => (
            <RefItem key={id} id={id} tone="dark" open={open === id} onOpen={setOpen} />
          ))}
        </section>
      ))}
    </div>
  );
}
