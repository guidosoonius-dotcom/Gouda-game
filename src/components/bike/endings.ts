import type { BikeOutcome } from "./sim";

interface Ending { label: string; title: string; body: string }

const CELLAR = "Bij de schuilkelder";
const RUIN = "Bij het ingestorte huis";
const UNDERWAY = "Onderweg in de straat";
/** The raid ends before you get there, whichever way you went. */
const LATE = "De aanval is voorbij voordat je er bent. Gerrit heeft de laatsten zelf naar binnen gebracht. Je hebt gedaan wat je kon.";

/** How the evening ends on screen: where you went, who came along (`brought`), and whether you were in time. */
export function bikeEnding(outcome: BikeOutcome, search: boolean, brought: number): Ending {
  if (outcome === "telaat") return { label: UNDERWAY, title: "Het wordt stil boven het spoor", body: LATE };
  if (search) {
    return {
      label: RUIN,
      title: "Een hand in het stof",
      body:
        "Jullie graven met blote handen. Dan beweegt er iets onder de planken. " +
        (outcome === "allen" ? "In de kelder telt Gerrit de groep, en komt uit." : "In de kelder telt Gerrit de groep. Er ontbreken gezichten."),
    };
  }
  if (outcome === "allen") return { label: CELLAR, title: "Iedereen is binnen", body: "De kelderdeur valt dicht. Iemand begint te tellen, en komt uit. Boven jullie wordt het langzaam stil." };
  if (brought === 0) return { label: CELLAR, title: "Niemand liep achter je aan", body: "Wie zelf kon rennen, zit al beneden. Achter jou is niemand. Gerrit kijkt van de bel op je stuur naar jou. ‘Ze moeten je hóren,’ zegt hij, en hij rent de rook in." };
  return { label: CELLAR, title: "Niet iedereen heeft je gehoord", body: "Er zijn mensen binnen, maar er ontbreken gezichten. Gerrit trekt zijn helm recht en gaat de rook weer in." };
}
