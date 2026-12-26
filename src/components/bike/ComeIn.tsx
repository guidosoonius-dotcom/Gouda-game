"use client";

import { useEffect, useState } from "react";
import { TapOn } from "@/components/ui/TapOn";
import { everybody, readNow, stirs } from "./arrive";
import type { BikeSim } from "./sim";
import type { Stage } from "./stage";

/** What is said while the last pictures play. */
function words(s: BikeSim, { end, gerrit }: Stage) {
  if (end.kind === "straat") return "Het gebrom trekt weg. Dan hoor je alleen het vuur nog.";
  if (end.kind === "puin") return stirs(end) > 0 ? "‘Stil eens. Hoorde je dat?’" : "Steen voor steen. Planken, kalk, een gordijn.";
  if (!everybody(s) && end.in) return end.off && end.t > end.off ? "En weg is hij, de rook in." : "Gerrit kijkt langs je heen, de straat in.";
  if (end.in) return gerrit.inside ? "‘Hou je vast aan de leuning.’" : "‘Nu jij. Laat die fiets maar liggen.’";
  return "‘Naar beneden, en doorlopen!’ roept Gerrit.";
}

/** The ride is over and the last pictures play by themselves: a line with them, and a tap to go on. */
export function ComeIn({ sim, stage, onDone }: { sim: React.RefObject<BikeSim>; stage: React.RefObject<Stage>; onDone: () => void }) {
  const [line, setLine] = useState("");
  useEffect(() => {
    // the street keeps the time, so the words wait along when the game is paused
    const id = setInterval(() => {
      const st = stage.current;
      if (st.end.cut || st.end.kind === "straat") setLine(words(sim.current, st));
      if (st.end.text > 0) onDone();
    }, 100);
    return () => clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <TapOn onTap={() => (readNow(stage.current.end), onDone())}>{line}</TapOn>;
}
