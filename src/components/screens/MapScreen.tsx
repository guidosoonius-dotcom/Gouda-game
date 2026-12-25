"use client";

import { completion } from "@/game/completion";
import { pendingInterlude } from "@/data/family";
import { InterludeScreen } from "@/components/thuis/InterludeScreen";
import { STAR_GAMES } from "@/game/stars";
import { SIDES } from "@/data/sides";
import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { CHAPTERS, TIMELINE_YEARS } from "@/data/chapters";
import { chapterById } from "@/data/places";
import { currentChapterId, useGameStore, type Mode } from "@/store/useGameStore";
import { formatMetres, useDistance } from "@/lib/geo";
import { TUNING } from "@/game/tuning";
import { sfx, unlockAudio } from "@/lib/sound";
import { BlaeuMap } from "@/components/map/BlaeuMap";
import { ChapterCard, type CardAction } from "@/components/map/ChapterCard";
import { SatchelSheet } from "@/components/map/SatchelSheet";
import { SporenButton, SporenSheet } from "@/components/map/SporenSheet";
import { GewoonButton, GewoonSheet } from "@/components/map/GewoonSheet";
import { Arrow, Gear, Satchel, type MarkKind } from "@/components/ui/icons";
import { satchelItems } from "@/data/satchel";
import { MapButton } from "@/components/map/MapButton";
import { InSatchel } from "@/components/map/InSatchel";
import { MenuSheet } from "@/components/ui/MenuSheet";

function ModeTab({ mode, label }: { mode: Mode; label: string }) {
  const active = useGameStore((s) => s.mode === mode);
  const setMode = useGameStore((s) => s.setMode);
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => setMode(mode)}
      className={`-my-3 min-w-11 py-3 text-left font-label text-[length:calc(12px*var(--ts,1))] tracking-[0.14em] ${active ? "font-bold text-parchment" : "font-semibold text-ash"}`}
    >
      <span className={`block border-b-2 pb-1.5 ${active ? "border-ochre" : "border-transparent"}`}>{label}</span>
    </button>
  );
}

function Timeline({ at, year }: { at: number; year: string }) {
  return (
    <div className="absolute inset-x-5 bottom-3 h-[34px]" role="img" aria-label={`Tijdlijn: ${year}`}>
      <div className="absolute inset-x-0 top-2.5 h-px bg-[#4a535b]" />
      <div
        className="absolute inset-x-0 top-1 h-[7px]"
        style={{ background: "repeating-linear-gradient(90deg, #4a535b 0 1px, transparent 1px calc(100% / 28))" }}
      />
      {/* every year is a column that starts at its tall tick, so a month falls inside its own year */}
      <div className="absolute inset-x-0 top-0 grid grid-cols-7 font-label text-[length:calc(11px*var(--ts,1))] font-semibold tracking-[0.06em] text-ash">
        {TIMELINE_YEARS.map((y) => (
          <span key={y} className={`relative pl-0.5 pt-4 ${year.endsWith(String(y)) ? "font-bold text-parchment" : ""}`}>
            <span aria-hidden="true" className="absolute left-0 top-0 h-3.5 w-px bg-ash-dim" />
            {y}
          </span>
        ))}
      </div>
      <div
        className="absolute top-0 h-3.5 w-0.5 bg-ochre transition-[left] duration-[1500ms] ease-out"
        style={{ left: `${at * 100}%` }}
      />
    </div>
  );
}

export function MapScreen() {
  const { mode, completed, flags, openChapter, rereadMirror, go } = useGameStore();
  const stars = useGameStore((s) => s.stars);
  const seenScenes = useGameStore((s) => s.interludes);
  const seenSporen = useGameStore((s) => s.seen);
  const played = completion(completed, seenSporen, stars);
  const seeInterlude = useGameStore((s) => s.seeInterlude);
  // a scene at home after a chapter's newspaper (or the pupil in 2026), once, over the map
  const scene = pendingInterlude(completed, seenScenes);
  const allDone = CHAPTERS.every((c) => completed.includes(c.id));
  const current = currentChapterId(completed);
  const [selectedId, setSelectedId] = useState(current);
  const [satchelOpen, setSatchelOpen] = useState(false);
  const [sporenOpen, setSporenOpen] = useState<string | null | false>(false);
  const [gewoonOpen, setGewoonOpen] = useState<string | null | false>(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const satchelShown = useGameStore((s) => s.satchelShown);
  const satchelSeen = useGameStore((s) => s.satchelSeen);
  const showInSatchel = useGameStore((s) => s.showInSatchel);
  const [measuring, setMeasuring] = useState(false);
  const selected = chapterById(selectedId);
  const location = mode === "location";
  const geo = useDistance(selected.coords, location && measuring);
  const items = satchelItems(completed, flags);
  const unseen = items.some((i) => !satchelSeen.includes(i.id));
  // what went into the satchel since the last visit, once the scene at home is over
  const added = items.filter((i) => !satchelShown.includes(i.id));
  const sheetOpen = satchelOpen || sporenOpen !== false || gewoonOpen !== false || menuOpen;
  const reveal = !scene && !sheetOpen && added.length > 0;
  const openMark = (kind: MarkKind, id: string) => (sfx.paper(), (kind === "sporen" ? setSporenOpen : setGewoonOpen)(id || null));
  const done = completed.includes(selected.id);
  const state = done ? "done" : selected.status === "playable" ? "open" : "sealed";

  const press = (fn: () => void) => () => {
    unlockAudio();
    sfx.paper();
    fn();
  };

  let primary: CardAction;
  let secondary: CardAction | undefined;
  if (done) {
    primary = { label: "Herlees de krant", onPress: press(() => rereadMirror(selected.id)) };
    // a replay never changes your story, only the stars (`game/replay.ts`)
    const more = STAR_GAMES[selected.id] && (stars[selected.id] ?? 0) < 3;
    secondary = { label: more ? "Speel opnieuw voor sterren" : "Speel dit hoofdstuk opnieuw", onPress: press(() => openChapter(selected.id)) };
  } else if (selected.status === "playable") {
    // Location mode unlocks within `near` metres of the address. Without a fix (no gps, no consent,
    // or it has not measured yet) "Ik ben er" always works; with one that is clearly too far it
    // waits, and the player can still say they are there (a gps that is off by a street).
    const far = location && geo.status === "ok" && geo.metres - geo.accuracy > TUNING.location.near;
    const near = location && geo.status === "ok" && !far;
    if (far) {
      primary = { label: `Nog ${formatMetres(geo.metres)} lopen`, onPress: () => {}, disabled: true };
      secondary = { label: "Ik ben er al · zonder gps", onPress: press(() => openChapter(selected.id)) };
    } else {
      primary = {
        label: !location ? "Open het dossier" : near ? "Je bent er · open het dossier" : "Ik ben er · open het dossier",
        onPress: press(() => openChapter(selected.id)),
      };
    }
  } else if (selected.status === "soon") {
    primary = { label: "Nog in de maak", onPress: () => {}, disabled: true };
  } else {
    primary = { label: "Nog verzegeld", onPress: () => {}, disabled: true };
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-night text-parchment">
      {/* the map keeps room for its own signs; a tall card on a small phone scrolls instead of covering them */}
      <div className="absolute inset-0 flex flex-col overflow-y-auto overflow-x-hidden [scrollbar-width:none]">
      <div className="relative min-h-[calc(246px+54px*var(--ts,1))] flex-1 overflow-hidden" style={{ containerType: "size" }}>
        <BlaeuMap
          selected={selected}
          current={current}
          completed={completed}
          onSelect={(id) => {
            sfx.paper();
            setSelectedId(id);
          }}
          seen={seenSporen}
          onMark={openMark}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(ellipse 75% 55% at 50% 46%, rgba(10,13,17,0) 40%, rgba(10,13,17,.78) 100%)" }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-night from-25% via-night/80 via-65% to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night from-15% to-transparent" />

        <header className="absolute inset-x-5 top-[max(46px,env(safe-area-inset-top))] flex items-start justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="font-fell text-[length:calc(21px*var(--ts,1))] italic leading-none">Koerier aan de Gouwe</span>
            <div className="mt-2 flex gap-[18px]">
              <ModeTab mode="location" label="OP LOCATIE" />
              <ModeTab mode="home" label="THUIS" />
            </div>
            {/* progress, and what the diamonds on the map are */}
            <span className="label mt-2.5 flex flex-wrap items-center gap-x-1.5 text-[length:calc(11px*var(--ts,1))] tracking-[0.14em] text-bone">
              <span className="whitespace-nowrap">
                {CHAPTERS.filter((c) => completed.includes(c.id)).length}/{CHAPTERS.length} hoofdstukken
              </span>
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                  <path d="M5 0.6 L9.4 5 L5 9.4 L0.6 5 Z" fill="none" stroke="#e2a93a" strokeWidth="1.4" />
                </svg>
                {SIDES.filter((s) => completed.includes(s.id)).length}/{SIDES.length} zijsporen
              </span>
            </span>
            <span className="label mt-1 text-[length:calc(11px*var(--ts,1))] tracking-[0.14em] text-ochre">{played.percent}% uitgespeeld</span>
          </div>
          <button type="button" aria-label="Menu" onClick={press(() => setMenuOpen(true))} className="flex h-11 w-[60px] flex-none items-center justify-center border border-[#3a434b] bg-night/70">
            <Gear color="#ede6d6" />
          </button>
        </header>
        <div className="absolute right-5 top-[calc(max(46px,env(safe-area-inset-top))+52px)] flex flex-col gap-2 [@container_(max-height:330px)]:gap-1">
          <MapButton
            label={`Koerierstas, ${items.length} stukken${unseen ? ", er zit iets nieuws in" : ""}`}
            word="TAS"
            accent={unseen}
            onPress={press(() => setSatchelOpen(true))}
            badge={unseen && <span className="absolute -right-1.5 -top-1.5 h-3.5 w-3.5 rounded-full border-2 border-night bg-wax" />}
          >
            <Satchel color="#ede6d6" size={24} />
          </MapButton>
          <SporenButton onPress={press(() => setSporenOpen(null))} />
          <GewoonButton onPress={press(() => setGewoonOpen(null))} />
        </div>

        <Timeline at={selected.timeline} year={selected.date} />
      </div>

      {allDone && (
        <button
          type="button"
          onClick={press(() => go("epilogue"))}
          className="mx-3.5 mb-2 flex min-h-12 flex-none items-center justify-between gap-3 bg-ochre py-1.5 text-left px-[18px] font-label text-[length:calc(13px*var(--ts,1))] font-bold tracking-[0.17em] text-slate"
        >
          {completed.includes(6) ? "HERLEES DE EPILOOG · MEI 1945" : "MEI 1945 · NAAR DE MARKT"}
          <Arrow color="#14181d" />
        </button>
      )}
      <AnimatePresence mode="popLayout">
        <ChapterCard
          key={selected.id}
          chapter={selected}
          state={state}
          location={location}
          geo={geo}
          onMeasure={() => setMeasuring(true)}
          primary={primary}
          secondary={secondary}
        />
      </AnimatePresence>
      </div>

      <AnimatePresence>{satchelOpen && <SatchelSheet onClose={() => setSatchelOpen(false)} />}</AnimatePresence>
      <AnimatePresence>{sporenOpen !== false && <SporenSheet initial={sporenOpen} onClose={() => setSporenOpen(false)} />}</AnimatePresence>
      <AnimatePresence>{gewoonOpen !== false && <GewoonSheet initial={gewoonOpen} onClose={() => setGewoonOpen(false)} />}</AnimatePresence>
      <AnimatePresence>{menuOpen && <MenuSheet onClose={() => setMenuOpen(false)} />}</AnimatePresence>
      <AnimatePresence>
        {reveal && (
          <InSatchel
            items={added}
            onOpen={() => (showInSatchel(added.map((i) => i.id)), setSatchelOpen(true))}
            onDone={() => showInSatchel(added.map((i) => i.id))}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>{scene && <InterludeScreen key={scene.id} scene={scene} onDone={() => seeInterlude(scene.id)} />}</AnimatePresence>
    </div>
  );
}

