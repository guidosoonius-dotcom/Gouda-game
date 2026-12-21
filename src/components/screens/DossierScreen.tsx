"use client";

import { heroText } from "@/game/hero";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { chapterNumber } from "@/data/chapters";
import { chapterById, dossierPages, isFinished } from "@/data/places";
import { echoesFor } from "@/game/choices";
import { useGameStore } from "@/store/useGameStore";
import { sfx } from "@/lib/sound";
import { Arrow, Back } from "@/components/ui/icons";
import { Grain } from "@/components/ui/Grain";
import { Slip } from "@/components/dossier/Slip";
import { ThenNow } from "@/components/dossier/ThenNow";
import { Dilemma } from "@/components/dossier/Dilemma";

function Continue({ label, onPress, dim }: { label: string; onPress: () => void; dim?: boolean }) {
  return (
    <button
      type="button"
      onClick={onPress}
      className={`flex h-[54px] items-center justify-between bg-ochre px-[18px] font-label text-[length:calc(14px*var(--ts,1))] font-bold tracking-[0.17em] text-slate transition-all active:translate-x-1 ${dim ? "opacity-55" : ""}`}
    >
      {label.toUpperCase()}
      <Arrow color="#14181d" />
    </button>
  );
}

export function DossierScreen() {
  const { chapter: chapterId, page: pageIndex, flags, nextPage, go, mode } = useGameStore();
  const chapter = chapterById(chapterId);
  const pages = dossierPages(chapter, mode);
  const page = pages[Math.min(pageIndex, pages.length - 1)];
  const [typedPage, setTypedPage] = useState(-1);
  const typed = typedPage === pageIndex;
  const markTyped = () => setTypedPage(pageIndex);
  const echo = pageIndex === 0 ? echoesFor(chapter.id, flags).find((e) => e.slot === "scene" || e.slot === "satchel")?.text : undefined;

  const advance = () => {
    sfx.paper();
    nextPage();
  };

  // a real photograph (with its credit) instead of an illustration, where a page has one
  const photo = page.kind === "scene" || page.kind === "task" ? page.photo : undefined;
  const backdrop = photo ? `/img/archive/${photo.file}` : page.image;

  return (
    <div className="absolute inset-0 overflow-hidden bg-dusk text-parchment">
      <div className="absolute inset-x-0 top-0 h-[58%] overflow-hidden">
        <AnimatePresence>
          <motion.div
            key={backdrop || "none"}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9 }}
          >
            <div
              className="anim-kenburns absolute inset-0 bg-cover"
              style={{ backgroundImage: backdrop ? `url(${backdrop})` : undefined, backgroundPosition: photo?.focus ?? "50% 38%" }}
              role={photo ? "img" : undefined}
              aria-label={photo?.alt}
            />
          </motion.div>
        </AnimatePresence>
        <Grain id="dossier-grain" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(14,17,20,.92) 0%, rgba(14,17,20,.74) 15%, rgba(14,17,20,0) 38%, rgba(14,17,20,0) 54%, #0e1114 100%)",
          }}
        />
      </div>

      <header className="absolute left-4 right-5 top-[max(46px,env(safe-area-inset-top))] flex items-center gap-3.5">
        <button
          type="button"
          aria-label="Terug naar de kaart"
          onClick={() => go("map")}
          className="flex h-11 w-11 flex-none items-center justify-center border border-parchment/35 bg-dusk/70"
        >
          <Back color="#ede6d6" />
        </button>
        <div className="flex flex-1 flex-col gap-1.5">
          <span className="label text-[length:calc(11px*var(--ts,1))] text-parchment [text-shadow:0_1px_6px_rgba(8,10,12,.9),0_0_2px_rgba(8,10,12,.8)]">
            {chapter.side ? "Zijspoor" : `Dossier 0${chapterNumber(chapter.id)}`} · {chapter.date} · {chapter.time.replace(" uur", "")}
          </span>
          <div className="flex gap-1" role="img" aria-label={`Blad ${pageIndex + 1} van ${pages.length}`}>
            {pages.map((_, i) => (
              <span key={i} className={`h-0.5 flex-1 transition-colors duration-500 ${i <= pageIndex ? "bg-ochre" : "bg-parchment/40"}`} />
            ))}
          </div>
        </div>
      </header>
      {/* the credit hangs under the header, where no slip of paper can cover it */}
      {photo && (
        <span className="absolute right-5 top-[calc(max(46px,env(safe-area-inset-top))+56px)] max-w-[75%] bg-dusk/75 px-1.5 py-0.5 text-right font-label text-[length:calc(11px*var(--ts,1))] leading-snug text-bone">
          {photo.credit}
        </span>
      )}

      {/* starts below the header and scrolls when the text is taller than the phone */}
      <AnimatePresence mode="wait">
        <motion.div
          key={pageIndex}
          className="absolute inset-x-0 bottom-0 top-[calc(max(46px,env(safe-area-inset-top))+50px)] flex flex-col gap-5 overflow-y-auto overflow-x-hidden px-[22px] pb-[calc(26px+env(safe-area-inset-bottom))] pt-7 before:mt-auto before:content-[''] [@media(max-height:700px)]:gap-3.5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.4 }}
        >
          {page.kind === "scene" && (
            <>
              <Slip lines={page.lines.map((l) => heroText(l, flags))} quote={page.quote && heroText(page.quote, flags)} echo={echo && heroText(echo, flags)} onDone={markTyped} />
              <Continue label="Verder" onPress={advance} dim={!typed} />
            </>
          )}
          {page.kind === "then-now" && (
            <>
              <div className="flex flex-col gap-2">
                <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">{page.then.image ? "Toen en nu" : "Op locatie"}</span>
                <h1 className="m-0 font-fell text-[length:calc(28px*var(--ts,1))] font-normal leading-[1.1]">
                  {page.then.image ? (
                    <>
                      Dezelfde plek, <span className="italic text-ochre">een andere tijd</span>
                    </>
                  ) : (
                    <>
                      Kijk <span className="italic text-ochre">om je heen</span>
                    </>
                  )}
                </h1>
              </div>
              {/* the slider only with a real archive photograph (dossierPages leaves the page out otherwise) */}
              {page.then.image && (
                <>
                  <ThenNow then={page.then} now={page.now} year={chapter.date.split(" ").slice(-1)[0]} />
                  <p className="m-0 font-news text-[length:calc(15px*var(--ts,1))] leading-[1.5] text-[#d8d0be]">{page.intro}</p>
                </>
              )}
              {mode === "location" && isFinished(page.anchor) && (
                <p className="m-0 border-l-2 border-ochre pl-3 font-news text-[length:calc(14.5px*var(--ts,1))] italic leading-snug text-bone">{page.anchor}</p>
              )}
              <Continue label="Verder" onPress={advance} />
            </>
          )}
          {page.kind === "task" && (
            <>
              <div className="flex flex-col gap-2">
                <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Jouw opdracht</span>
                <h1 className="m-0 font-fell text-[length:calc(30px*var(--ts,1))] font-normal leading-[1.08]">{page.title}</h1>
              </div>
              <p className="m-0 font-news text-[length:calc(16.5px*var(--ts,1))] leading-[1.5] text-[#d8d0be]">{page.brief}</p>
              {echoesFor(chapter.id, flags, "route").map((e) => (
                <p key={e.id} className="m-0 border-l-2 border-ochre pl-3 font-news text-[length:calc(14.5px*var(--ts,1))] italic leading-snug text-bone">
                  {e.text}
                </p>
              ))}
              <Continue label={page.cta} onPress={() => (sfx.paper(), go("task"))} />
            </>
          )}
          {page.kind === "dilemma" && (
            <>
              <Slip lines={page.lines.map((l) => heroText(l, flags))} quote={heroText(page.quote, flags)} onDone={markTyped} />
              <Dilemma id={page.choice} ready={typed} />
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
