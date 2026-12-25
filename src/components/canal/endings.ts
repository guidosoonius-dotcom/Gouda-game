import type { Cause, Outcome } from "./sim";

/** How the evening ends on screen. */
export const ENDINGS: Record<Outcome, { title: string; body: string }> = {
  stil: {
    title: "Niemand heeft jullie gezien",
    body: "Voor jullie ligt de IJssel, zwart en breed. Marie knikt. Achter jullie zwaait het licht nog altijd over leeg water.",
  },
  gezien: {
    title: "Gezien, maar niet gepakt",
    body: "Een fluit, een schreeuw, en toen het riet. Nu ligt de IJssel voor jullie. Morgen weet de wacht dat hier iemand vaart.",
  },
  omweg: {
    title: "Marie kiest een andere weg",
    body: "‘Zo lukt het niet. Ik weet een sloot achterlangs.’ Het duurt een uur langer. Niemand vraagt waarom jullie nat zijn.",
  },
};

/** What gave the boat away, on the red "gezien" screen. */
export const CAUSES: Record<Cause, string> = {
  lawaai: "Te veel lawaai: de wacht hoorde je riemen.",
  licht: "Te lang in het licht.",
};
