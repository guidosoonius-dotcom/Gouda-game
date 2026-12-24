import { ECHOES, type Flags } from "@/game/choices";
import { CHAPTERS } from "./chapters";
import { SIDES } from "./sides";
import { LETTERS, lettersFor, type LetterId } from "./family";

/** The drawings of the things in the satchel (`public/img/tas/<look>.webp`, made with Higgsfield). */
export const LOOKS = ["krant", "foto", "kaart", "gedenkblad", "envelop", "pas", "gastenboek", "schrift", "bekendmaking", "bonkaart", "kaartje", "veter", "programma", "briefje", "brieven"] as const;
export type Look = (typeof LOOKS)[number];
export const lookSrc = (look: Look) => `/img/tas/${look}.webp`;

/** A side story's keepsake, by the words of its reward. */
function rewardLook(reward: string): Look {
  const r = reward.toLowerCase();
  if (r.includes("schrift")) return "schrift";
  if (r.includes("bekendmaking")) return "bekendmaking";
  if (r.includes("bonkaart")) return "bonkaart";
  if (r.includes("kaartje")) return "kaartje";
  if (r.includes("veter")) return "veter";
  if (r.includes("programma")) return "programma";
  return "briefje";
}
/** What a newspaper's scan looks like in the hand: a map, a printed sheet or a photograph. */
const scanLook = (label: string): Look => (label.startsWith("KAART") ? "kaart" : label.startsWith("SCAN") ? "bekendmaking" : "foto");

export interface SatchelItem {
  id: string;
  look: Look;
  kind: "krant" | "voorwerp" | "bron" | "brief";
  title: string;
  note: string;
  /** Fiction is always labelled as such. */
  fiction: boolean;
  /** Chapter whose mirror can be re-read from this item. */
  mirrorOf?: number;
  /** A family letter that opens on tap (`data/family.ts`). */
  letter?: LetterId;
}

/** The satchel is derived from progress, so it never needs to be saved separately. */
export function satchelItems(completed: number[], flags: Flags): SatchelItem[] {
  const items: SatchelItem[] = [];
  for (const ch of CHAPTERS) {
    if (!completed.includes(ch.id) || !ch.mirror) continue;
    items.push({
      id: `krant-${ch.id}`,
      look: "krant",
      kind: "krant",
      title: `De Koerier ${ch.mirror.edition.replace(" ", "\u00a0")}`,
      note: `${ch.title}. Jouw verhaal naast wat echt gebeurde.`,
      fiction: false,
      mirrorOf: ch.id,
    });
    items.push({
      id: `bron-${ch.id}`,
      look: scanLook(ch.mirror.scan.label),
      kind: "bron",
      title: ch.mirror.scan.label.replace(/^([A-Z]+) · (.)/, (_, kind: string, first: string) => `${kind[0]}${kind.slice(1).toLowerCase()}: ${first}`),
      note: ch.mirror.scan.credit,
      fiction: false,
    });
  }
  const ch3 = CHAPTERS.find((c) => c.id === 3);
  if (completed.includes(3) && ch3?.memorial) {
    items.push({
      id: "gedenken-3",
      look: "gedenkblad",
      kind: "bron",
      title: `${ch3.memorial.title}: gedenkblad`,
      note: "Wat hier gebeurde, en de namen zodra ze zijn gecontroleerd.",
      fiction: false,
      mirrorOf: 3,
    });
    items.push({
      id: "brief",
      look: "envelop",
      kind: "voorwerp",
      title: "Brief voor een zoon in Amsterdam",
      note: "Een envelop zonder adres. Je draagt hem nog steeds bij je.",
      fiction: true,
    });
  }
  if (completed.includes(1) && flags["ch1.pass"] === "glazen") {
    items.push({
      id: "pass",
      look: "pas",
      kind: "voorwerp",
      title: "Doorgangsbewijs van de kerkvoogdij",
      note: "Het reserve-exemplaar. Je hebt het gehouden.",
      fiction: true,
    });
  }
  // after the epilogue: a real archive piece, with where to find it
  if (completed.includes(6)) {
    items.push({
      id: "gastenboek",
      look: "gastenboek",
      kind: "bron",
      title: "Gastenboek van het Wehrmachtheim",
      note: "Streekarchief Midden-Holland, archief van de Ortskommandantur Gouda, inv.nr. 20. Op te vragen in de studiezaal.",
      fiction: false,
    });
  }
  // the family's letters, as the scenes at home hand them over
  for (const id of lettersFor(completed)) {
    const l = LETTERS[id];
    items.push({ id: `brief-${id}`, look: "brieven", kind: "brief", title: `Brief van ${l.from}`, note: `${l.date}${l.place ? `, ${l.place}` : ""}. ${l.note(flags)}`, fiction: true, letter: id });
  }
  const nextChapter = Math.max(0, ...completed.filter((c) => c <= 6)) + 1;
  for (const e of ECHOES) {
    if (e.slot === "satchel" && e.chapter <= nextChapter && completed.includes(e.chapter) && flags[e.when.flag] === e.when.is) {
      items.push({ id: e.id, look: "briefje", kind: "voorwerp", title: "Briefje zonder afzender", note: e.text, fiction: true });
    }
  }
  // side stories: their page can be re-read, and each leaves something in the satchel
  for (const side of SIDES) {
    if (!completed.includes(side.id)) continue;
    if (side.mirror) {
      items.push({ id: `zijspoor-${side.id}`, look: "krant", kind: "krant", title: `Zijspoor: ${side.title}`, note: `${side.place}. Jouw verhaal naast wat echt gebeurde.`, fiction: false, mirrorOf: side.id });
      items.push({ id: `ding-${side.id}`, look: rewardLook(side.mirror.reward), kind: "voorwerp", title: side.mirror.reward, note: "Uit een zijspoor.", fiction: true });
    } else if (side.memorial) {
      items.push({ id: `gedenken-${side.id}`, look: "gedenkblad", kind: "bron", title: `${side.memorial.title}: gedenkblad`, note: side.memorial.lead, fiction: false, mirrorOf: side.id });
    }
  }
  return items;
}
