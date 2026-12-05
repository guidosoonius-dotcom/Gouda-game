"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useGameStore } from "@/store/useGameStore";
import { decodeSave, encodeSave } from "@/game/save";
import { sfx } from "@/lib/sound";
import { Arrow, Speaker } from "./icons";
import { SettingsSheet } from "./SettingsSheet";
import { AboutSheet } from "./AboutSheet";
import { IntroSheet } from "./IntroSheet";

function Row({ label, onPress, children }: { label: string; onPress: () => void; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={() => (sfx.paper(), onPress())} className="flex min-h-[52px] w-full items-center justify-between border-b border-rule text-left">
      <span className="label text-[length:calc(13px*var(--ts,1))] tracking-[0.14em]">{label}</span>
      {children ?? <Arrow color="#e2a93a" />}
    </button>
  );
}

/** The menu behind the gear on the map: how the game works, settings, sound, the restore code. */
export function MenuSheet({ onClose }: { onClose: () => void }) {
  const { completed, flags, muted, toggleMute, restore, reset } = useGameStore();
  const stars = useGameStore((s) => s.stars);
  const code = encodeSave({ completed, flags, stars });
  const [entry, setEntry] = useState("");
  const [error, setError] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [open, setOpen] = useState<"intro" | "settings" | "about" | null>(null);

  const tryRestore = () => {
    const p = decodeSave(entry);
    if (!p) return setError(true);
    sfx.stamp();
    restore(p);
    onClose();
  };

  return (
    <motion.div className="absolute inset-0 z-20 flex flex-col justify-end bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className="flex max-h-[90%] flex-col bg-[#15191d] text-parchment shadow-[0_-20px_60px_rgba(0,0,0,.7)]"
      >
        <header className="flex items-end justify-between border-b border-rule px-5 pb-3 pt-5">
          <h2 className="m-0 font-fell text-[length:calc(30px*var(--ts,1))] font-normal leading-none">Menu</h2>
          <button type="button" onClick={onClose} className="label h-11 px-1 text-[length:calc(11px*var(--ts,1))] text-ochre">
            Sluit
          </button>
        </header>
        <div className="flex flex-col gap-6 overflow-y-auto px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-1">
          <div className="flex flex-col">
            <Row label="ZO WERKT HET" onPress={() => setOpen("intro")} />
            <Row label="INSTELLINGEN" onPress={() => setOpen("settings")} />
            <Row label={`GELUID ${muted ? "UIT" : "AAN"}`} onPress={toggleMute}>
              <Speaker off={muted} color="#ede6d6" />
            </Row>
            <Row label="OVER DIT SPEL EN DE BRONNEN" onPress={() => setOpen("about")} />
          </div>

          <div className="flex flex-col gap-2">
            <span className="label text-[length:calc(11px*var(--ts,1))] text-bone">Herstelcode</span>
            <p className="m-0 font-news text-[length:calc(14px*var(--ts,1))] leading-snug text-ash">Schrijf deze code op. Daarmee haal je je voortgang terug op elk toestel.</p>
            <span className="select-text font-type text-[length:calc(22px*var(--ts,1))] tracking-[0.12em] text-ochre">{code}</span>
            <div className="flex gap-2">
              <label className="sr-only" htmlFor="restore-code">
                Voer een herstelcode in
              </label>
              <input
                id="restore-code"
                value={entry}
                onChange={(e) => (setEntry(e.target.value), setError(false))}
                placeholder="KG-…"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                className="h-11 min-w-0 flex-1 select-text border border-rule bg-transparent px-3 font-type text-[length:calc(16px*var(--ts,1))] uppercase text-parchment placeholder:text-ash-dim"
              />
              <button type="button" onClick={tryRestore} className="label h-11 border border-parchment/40 px-4 text-[length:calc(11px*var(--ts,1))]">
                Herstel
              </button>
            </div>
            {error && <span className="font-news text-[length:calc(14px*var(--ts,1))] italic text-[#f0b5aa]">Deze code klopt niet. Kijk de tekens nog eens na.</span>}
          </div>

          <div className="border-t border-rule pt-3">
            {confirmReset ? (
              <button type="button" onClick={() => (reset(), onClose())} className="label h-11 border border-alarm px-3 text-[length:calc(11px*var(--ts,1))] text-[#f0b5aa]">
                Zeker weten: wis alles
              </button>
            ) : (
              <button type="button" onClick={() => setConfirmReset(true)} className="label h-11 text-[length:calc(11px*var(--ts,1))] text-ash">
                Begin opnieuw
              </button>
            )}
          </div>
        </div>
      </motion.section>
      <AnimatePresence>{open === "intro" && <IntroSheet onDone={() => setOpen(null)} />}</AnimatePresence>
      <AnimatePresence>{open === "about" && <AboutSheet onClose={() => setOpen(null)} />}</AnimatePresence>
      <AnimatePresence>{open === "settings" && <SettingsSheet onClose={() => setOpen(null)} />}</AnimatePresence>
    </motion.div>
  );
}
