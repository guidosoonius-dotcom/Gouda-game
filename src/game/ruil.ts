/**
 * Zondag op het veld (side story 16, autumn 1942): a trading chain. The lace of the club's leather
 * ball has snapped and leather is scarce. The saddler can cut a new lace, but wants something in
 * return, and so does everyone else on the Kleiweg. Each trader trades once: give what they want,
 * get what they have. Two trades lead nowhere; whoever listens to what people say can work back
 * from the saddler. Pure, so a bot can check it (`tests/gewoon.test.ts`). The people are fiction.
 */
import { TUNING } from "./tuning";

export type Item = "knikkers" | "appels" | "kranten" | "eieren" | "garen" | "veter" | "sigarenbandjes" | "karnemelk" | "plaatje";

export const ITEM_NAMES: Record<Item, string> = {
  knikkers: "drie knikkers",
  appels: "vier appels",
  kranten: "een stapel oude kranten",
  eieren: "twee eieren",
  garen: "een klosje garen",
  veter: "een leren veter",
  sigarenbandjes: "een handvol sigarenbandjes",
  karnemelk: "een fles karnemelk",
  plaatje: "een voetbalplaatje",
};

/** For the note on a trader's card, once you have heard them. */
export const ITEM_SHORT: Record<Item, string> = {
  knikkers: "knikkers",
  appels: "appels",
  kranten: "kranten",
  eieren: "eieren",
  garen: "garen",
  veter: "een veter",
  sigarenbandjes: "sigarenbandjes",
  karnemelk: "karnemelk",
  plaatje: "een plaatje",
};

export interface Trader {
  id: string;
  name: string;
  /** Where on the street, or what they do. */
  who: string;
  wants: Item;
  gives: Item;
  /** What they say before you trade: the clue. */
  says: string;
  /** What they say once traded. */
  thanks: string;
}

export const START: Item[] = ["knikkers"];
export const GOAL: Item = "veter";

export const TRADERS: Trader[] = [
  { id: "zadelmaker", name: "Zadelmaker Van Vliet", who: "in zijn werkplaats", wants: "garen", gives: "veter", says: "Een veter snijden uit een oude riem kan ik wel. Maar mijn klos is leeg: zonder garen naai ik niets meer.", thanks: "Hij snijdt een smalle reep leer en rolt hem op. ‘Trek hem strak, anders gaat hij weer.’" },
  { id: "fournituren", name: "Juffrouw Pronk", who: "van de fourniturenwinkel", wants: "eieren", gives: "garen", says: "Garen heb ik nog een paar klosjes. Maar ik heb al weken geen ei gezien.", thanks: "Ze houdt de eieren tegen het licht en geeft je een klosje zwart garen." },
  { id: "buurvrouw", name: "Buurvrouw Bos", who: "met de kippen achter het huis", wants: "kranten", gives: "eieren", says: "Mijn kippen leggen nog, de lieverds. Maar het hok is koud: ik heb kranten nodig om het dicht te stoppen.", thanks: "Ze legt twee eieren in je pet. ‘Niet laten vallen.’" },
  { id: "kapper", name: "De kapper", who: "met de wachtende klanten", wants: "appels", gives: "kranten", says: "Oude kranten heb ik genoeg, van de klanten die zitten te wachten. Ik heb wel trek in een appel.", thanks: "Hij bindt een touwtje om een stapel kranten." },
  { id: "henk", name: "Henk", who: "een jongen uit je straat", wants: "knikkers", gives: "appels", says: "Appels van onze boom, voor jouw knikkers. Ik wil die blauwe.", thanks: "Henk stopt de knikkers in zijn zak en geeft je vier appels, met een worm in één." },
  { id: "opa", name: "Opa Verkerk", who: "op het bankje", wants: "knikkers", gives: "sigarenbandjes", says: "Sigarenbandjes voor je knikkers? Mijn kleinzoon wil ze niet meer.", thanks: "Hij geeft je een handvol gekleurde bandjes." },
  { id: "melkboer", name: "De melkboer", who: "met zijn kar", wants: "appels", gives: "karnemelk", says: "Appels? Daar geef ik je een fles karnemelk voor.", thanks: "Je krijgt een fles karnemelk. Koud." },
  { id: "spaarder", name: "Kees", who: "spaart plaatjes", wants: "sigarenbandjes", gives: "plaatje", says: "Sigarenbandjes! Daar heb ik een voetbalplaatje voor, met een keeper die duikt.", thanks: "Je hebt nu een plaatje. Mooi, maar er zit geen veter aan." },
];

export interface Ruil {
  have: Item[];
  /** Traders already traded with. */
  done: string[];
  trades: number;
}

export const start = (): Ruil => ({ have: [...START], done: [], trades: 0 });

export const canTrade = (s: Ruil, t: Trader) => !s.done.includes(t.id) && s.have.includes(t.wants);

export function trade(s: Ruil, id: string): Ruil {
  const t = TRADERS.find((x) => x.id === id);
  if (!t || !canTrade(s, t)) return s;
  return { have: [...s.have.filter((i) => i !== t.wants), t.gives], done: [...s.done, t.id], trades: s.trades + 1 };
}

export const won = (s: Ruil) => s.have.includes(GOAL);
/** Nothing left to trade and no lace: start the afternoon again. */
export const stuck = (s: Ruil) => !won(s) && !TRADERS.some((t) => canTrade(s, t));

/** The fewest trades from the start to the lace (breadth-first). */
export function fewestTrades(): number {
  let level = [start()];
  for (let n = 0; n < TRADERS.length + 1; n++) {
    if (level.some(won)) return n;
    level = level.flatMap((s) => TRADERS.filter((t) => canTrade(s, t)).map((t) => trade(s, t.id)));
  }
  return Infinity;
}

export function ruilStars(trades: number): 1 | 2 | 3 {
  const [three, two] = TUNING.stars.ruilExtra;
  const extra = trades - fewestTrades();
  return extra <= three ? 3 : extra <= two ? 2 : 1;
}
