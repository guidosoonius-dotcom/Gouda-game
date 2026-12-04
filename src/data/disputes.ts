/**
 * Where historians disagree. Shown to players as "Bronnen verschillen": the sources side by side,
 * without choosing, plus what is settled. Each voice says what a source says, not what happened,
 * and names that source; the settled part is facts from the register.
 */
import type { FactId } from "./sources";

export interface Voice {
  year: string;
  who: string;
  says: string;
}

export interface Dispute {
  question: string;
  intro: string;
  voices: Voice[];
  settled: FactId[];
}

export const DISPUTES = {
  bevrijding: {
    question: "Was Gouda op 5 mei al bevrijd?",
    intro: "Historici kijken niet altijd hetzelfde naar wat er gebeurde. Hier zie je wie wat zegt, naast elkaar.",
    voices: [
      { year: "1985", who: "A. Scheygrond, Tidinge", says: "In De Zalm droeg de Ortskommandant op 5 mei de macht over. Daarmee was de bevrijding van Gouda een feit." },
      { year: "1995", who: "Rinus van Dam, ‘Gouda in de Tweede Wereldoorlog’", says: "Een hoofdstuk van zijn boek heet ‘Gouda bevrijdt zichzelf, 5 mei 1945’." },
      { year: "2025", who: "Erik Kooistra, ‘80 jaar in dienst van de vrijheid’", says: "Geen enkele Nederlandse stad werd op 5 mei bevrijd. In Gouda leefden verhalen die niet altijd klopten." },
    ],
    settled: ["stadhuis.return", "liberation.may"],
  },
  zeilweek: {
    question: "Was er in 1942 al een Goudse Zeilweek?",
    intro: "Twee bronnen vertellen het anders. Misschien bedoelen ze niet hetzelfde: een zeilweek van één vereniging, of een van twee samen.",
    voices: [
      { year: "1942", who: "Programma's in het Streekarchief Midden-Holland (Collectie varia, inv.nr. 307)", says: "Er zijn programma's van de ‘Goudse zeilweek 1942’, en een uitnodiging voor die van 1943." },
      { year: "recent", who: "Zeilvereniging Elfhoeven, ‘Historie’", says: "De eerste gezamenlijke Goudse Zeilweek was met Pinksteren 1946." },
    ],
    settled: ["zeil.archief", "zeil.elfhoeven"],
  },
  hongerwinter: {
    question: "Zijn er in Gouda kinderen van de honger gestorven?",
    intro: "Bronnen over de hongerwinter in Gouda zeggen niet hetzelfde. Hier zie je wie wat zegt, naast elkaar. Ze tellen misschien niet dezelfde mensen.",
    voices: [
      { year: "1945", who: "Kindervoedingscomité Gouda (volgens I.J.J. de Zwarte, 2019)", says: "Dankzij de lokale hulp is in de stad geen enkel kind aan de honger gestorven." },
      { year: "1948", who: "Gedenkplaat aan het stadhuis", says: "In den hongerwinter steeg de sterfte tot het drievoudige." },
      { year: "recent", who: "Burgemeester Pieter Verhoeve, toespraak op 4 mei (Gouds Dagblad)", says: "Sommige kinderen stierven letterlijk van de honger." },
    ],
    settled: ["hongerwinter.rantsoen", "hongerwinter.comite"],
  },
} as const satisfies Record<string, Dispute>;

export type DisputeId = keyof typeof DISPUTES;
