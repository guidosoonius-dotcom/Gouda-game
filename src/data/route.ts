/**
 * The city walk: every place of the game in one round through the centre, without the games.
 * From the station (where most visitors arrive) via the Turfmarkt and the Markt to the Sint-Jan,
 * the orphanage and the Oosthaven, ending at the Havensluis. Places outside the old town (`edge`)
 * are not on it. Each stop shows the place's pictures,
 * what really happened there, its newspaper and the traces (sporen) you can still see.
 */
import type { ArchiveImage } from "./chapters";
import { ARCHIVE, shown } from "./archive";
import { chapterById } from "./places";
import { PAPERS } from "./newspapers";
import type { FactId } from "./sources";
import { haversine } from "@/lib/geo";

/** The way to the next stop: walking distance, directions and what to look at on the way. */
export interface Leg {
  /** Metres along the streets (OpenStreetMap foot routing, Nov 2026), rounded to tens. */
  metres: number;
  /** Turn by turn, in plain words (navigation, no historical claims). */
  way: string;
  /** Things to notice on the way, from the fact register. */
  tips: FactId[];
  /** Stories from "Gewoon leven" (`gewoon.ts`) that the way passes. */
  gewoon?: string[];
}

export interface Stop {
  /** Chapter or side-story id. */
  place: number;
  /** Ids in `sporen.ts` at this place. */
  sporen: string[];
  /** Photographs shown only on the walk, before the place's own pictures. */
  photos?: ArchiveImage[];
  /** To the next stop; the last stop has none. */
  leg?: Leg;
}

export const ROUTE: Stop[] = [
  {
    place: 5,
    sporen: ["station", "toonpille"],
    photos: [shown(ARCHIVE.stationSeinhuis)].filter((p) => !!p),
    leg: {
      metres: 530,
      way: "Loop met het station in je rug naar links, over het Stationsplein, en volg de weg tot de brug over de singel. Ga rechtsaf de brug over: dit is de Kleiweg, de winkelstraat naar het centrum. Loop door tot ongeveer halverwege de straat.",
      tips: ["tip.kleiwegspoort"],
      gewoon: ["pijpen", "ijs", "film"],
    },
  },
  {
    place: 16,
    sporen: [],
    leg: {
      metres: 260,
      way: "Loop de Kleiweg verder af en ga vlak voor de Markt rechtsaf de Blauwstraat in. Die komt uit op de Turfmarkt; loop langs het water rechtdoor tot nummer 23.",
      tips: ["tip.turfmarkt"],
      gewoon: ["nieuwehaven", "fiets"],
    },
  },
  {
    place: 13,
    sporen: ["turfmarkt"],
    leg: {
      metres: 340,
      way: "Loop langs de Turfmarkt en ga na een paar tientallen meters linksaf het steegje in (Geertje den Bultsteeg). Ga meteen rechtsaf (Arie Kerssensteegje) en daarna weer linksaf, de Looierspoort door. Aan het eind ga je rechtsaf de Lange Groenendaal in. Na ruim honderd meter ga je linksaf: dit is de Lage Gouwe. Je herkent de oude fabriek aan de klok en de keramieken letters.",
      tips: ["tip.gouwe"],
    },
  },
  {
    place: 15,
    sporen: ["bonera"],
    leg: {
      metres: 170,
      way: "Volg de Lage Gouwe verder, ruim honderdvijftig meter, tot nummer 30: een smal huis met een gepleisterde tuitgevel.",
      tips: [],
    },
  },
  {
    place: 7,
    sporen: [],
    leg: {
      metres: 260,
      way: "Loop de Lage Gouwe nog een klein stuk verder en ga linksaf de Wijdstraat in. Die komt uit op de Markt: daar staan het stadhuis en de Waag.",
      tips: ["tip.stadhuis.veen"],
    },
  },
  {
    place: 14,
    sporen: [],
    leg: {
      metres: 80,
      way: "Loop langs de noordkant van de Markt naar de Waag, het vierkante gebouw tegenover de achterkant van het stadhuis. Via het straatje Achter de Waag kom je aan de achterkant.",
      tips: ["tip.waag"],
      gewoon: ["kaas"],
    },
  },
  {
    place: 2,
    sporen: ["zalm"],
    leg: {
      metres: 120,
      way: "Loop terug naar de Markt en steek over naar het stadhuis, dat los midden op het plein staat. De stoep met de trap is aan de voorkant.",
      tips: ["tip.klokkenspel"],
    },
  },
  {
    place: 12,
    sporen: ["sintjoris"],
    leg: {
      metres: 140,
      way: "Steek de Markt over naar de zuidkant, waar je de kerk achter de huizen ziet. Neem het smalle steegje naar de kerk, de Kerksteeg. Aan het eind ga je linksaf, langs de kerk: dit is Achter de Kerk.",
      tips: ["tip.langste"],
      gewoon: ["radio"],
    },
  },
  {
    place: 1,
    sporen: ["glas", "kerk"],
    leg: {
      metres: 180,
      way: "Loop verder over Achter de Kerk, langs de kerk. Aan het eind ga je rechtsaf, over de brug, en na ruim honderd meter scherp linksaf het Willem Vroesenplein op. Het Weeshuis staat aan de Spieringstraat, aan de rand van het plein: zoek de poort.",
      tips: ["tip.lazarus", "tip.jeruzalem"],
    },
  },
  {
    place: 11,
    sporen: ["poortje"],
    leg: {
      metres: 270,
      way: "Loop terug over het plein en de Patersteeg in, naar het water. Steek over via de Molenwerfbrug en loop rechtdoor tot je bij de haven komt. Ga linksaf de Oosthaven op. Nummer 31 ligt zo'n honderd meter verder: kijk naar de stenen in de stoep.",
      tips: ["tip.weeshuispoort", "tip.kasteel"],
    },
  },
  {
    place: 3,
    sporen: ["oosthaven31"],
    leg: {
      metres: 120,
      way: "Loop verder over de Oosthaven en steek bij de eerste brug, de Nood-Godsbrug, het water over. Ga linksaf de Westhaven op. Aan het eind, bij het Tolhuis, liggen de sluisdeuren.",
      tips: ["tip.noodgods", "tip.tolhuis"],
      gewoon: ["boom"],
    },
  },
  { place: 4, sporen: ["wielrijdersbank"] },
];

/** Straight-line metres between stop `i` and the next one. */
export function straightMetres(i: number): number | null {
  if (i >= ROUTE.length - 1) return null;
  return haversine(chapterById(ROUTE[i].place).coords, chapterById(ROUTE[i + 1].place).coords);
}

/** Walking metres from stop `i` to the next one, along the streets. */
export const legMetres = (i: number): number | null => ROUTE[i]?.leg?.metres ?? null;

export const routeMetres = () => ROUTE.reduce((m, s) => m + (s.leg?.metres ?? 0), 0);

export interface StopPicture {
  src: string;
  alt: string;
  /** A real photograph carries its credit; an illustration says it is one. */
  credit?: string;
}

/** The pictures of a place: its illustrations and any real photograph, each only once. */
export function stopPictures(place: number): StopPicture[] {
  const c = chapterById(place);
  const out: StopPicture[] = [];
  const add = (p: StopPicture) => !out.some((o) => o.src === p.src) && out.push(p);
  const photo = (img: ArchiveImage) => add({ src: `/img/archive/${img.file}`, alt: img.alt, credit: img.credit });
  for (const img of ROUTE.find((s) => s.place === place)?.photos ?? []) photo(img);
  for (const p of c.pages) {
    if (p.kind === "scene" && p.photo) photo(p.photo);
    if (p.kind === "then-now" && p.then.image) photo(p.then.image);
    if ("image" in p && p.image) add({ src: p.image, alt: `Illustratie bij het verhaal: ${c.title}` });
  }
  return out;
}

/** How many facts a stop shows before it hands over to the newspaper. */
const STOP_FACTS = 3;

/**
 * What really happened here: the opening facts of the lead article (the newspaper tells the
 * rest), or all facts of a memorial.
 */
export function stopFacts(place: number): FactId[] {
  const lead = PAPERS[place]?.[0];
  if (!lead) return chapterById(place).memorial?.facts ?? [];
  return lead.paras.filter((p): p is FactId => typeof p === "string").slice(0, STOP_FACTS);
}

/** A stop has a newspaper to read (places of remembrance have none). */
export const hasPaper = (place: number) => !!chapterById(place).mirror && !!PAPERS[place];
