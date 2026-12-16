/**
 * Gewoon leven: small stories of ordinary Gouwenaars, beside the resistance, the victims and the
 * collaborators. Most people were none of those. Every claim is a fact in `sources.ts`; the intro
 * and the question claim nothing. A grey story (`grey`) is told without a verdict: its facts and a
 * question, never an opinion. On the walk a card shows up under "onderweg te zien" where the route
 * passes it (`route.ts`).
 */
import type { ArchiveImage } from "./chapters";
import { ARCHIVE } from "./archive";
import type { DisputeId } from "./disputes";
import type { FactId } from "./sources";

export interface Gewoon {
  id: string;
  title: string;
  /** When, in words ("1940", "winter 1942"). */
  when: string;
  where: string;
  coords: { lat: number; lng: number };
  /** Where its mark sits on the Blaeu map, in % of the map (`map/BlaeuMap.tsx`), set by hand like the places. */
  map: { x: number; y: number };
  /** An illustration; none for a story that has no picture yet (never a generated "photo"). */
  image?: { src: string; alt: string };
  /** A real photograph or poster (`archive.ts`), shown with its credit once its file exists. */
  photo?: ArchiveImage;
  /** A line before the facts that claims nothing. */
  intro: string;
  facts: FactId[];
  /** One line naming the sources, under the facts. */
  sources: string;
  /** What to look at on location, if there is anything to see. */
  look?: string;
  /** Told without judgement: ends with a question for the reader instead of a verdict. */
  grey?: boolean;
  question?: string;
  dispute?: DisputeId;
}

const img = (name: string, alt: string) => ({ src: `/img/gewoon/${name}.webp`, alt });

export const GEWOON: Gewoon[] = [
  {
    id: "nieuwehaven",
    title: "De Nieuwehaven gaat dicht",
    when: "1940",
    where: "De Nieuwehaven, naast de Turfmarkt",
    coords: { lat: 52.013, lng: 4.7068 },
    map: { x: 22, y: 32 },
    image: img("nieuwehaven", "Een smalle gracht wordt met zand gedempt; mannen met schoppen en kruiwagens, van achteren gezien"),
    intro: "Terwijl het land bezet raakt, gaat het werk van de stad gewoon verder: met schoppen en zand.",
    facts: ["gewoon.nieuwehaven"],
    sources: "Bronnen: Die Goude, indebuurt Gouda",
    look: "Loop de Nieuwehaven in. Kijk naar de breedte van de straat en de bomen in het midden: waar lag het water?",
  },
  {
    id: "film",
    title: "Naar de film",
    when: "1940–1944",
    where: "Thalia aan de Kleiweg, De Réunie aan de Oosthaven",
    coords: { lat: 52.0098, lng: 4.7128 },
    map: { x: 76, y: 55.5 },
    image: img("film", "Mensen in winterjassen staan in de rij voor een kleine bioscoop, van achteren gezien"),
    intro: "Op zaterdagavond in de rij voor de bioscoop. Maar wat kreeg je te zien, en wie mocht er niet meer naar binnen?",
    facts: ["gewoon.film.zalen", "gewoon.film.reunie", "gewoon.film.journaal", "gewoon.film.joden"],
    sources: "Bronnen: Die Goude, Beeld en Geluid, Historiek",
  },
  {
    id: "ijs",
    title: "IJs op de singels",
    when: "winters 1940–1942",
    where: "De Kattensingel, bij de brug naar de Kleiweg",
    coords: { lat: 52.0149, lng: 4.7086 },
    map: { x: 23.3, y: 10 },
    image: img("ijs", "Schaatsers op een bevroren singel langs oude huizen, van achteren gezien, in een lage winterzon"),
    intro: "Drie winters achter elkaar vroor het hard. Wie schaatsen had, ging het ijs op.",
    facts: ["gewoon.ijs.winters", "gewoon.ijs.kou", "gewoon.ijs.finish"],
    sources: "Bronnen: KNMI, Schaatsmuseum Hindeloopen, Wikipedia",
    look: "Sta op de brug over de singel en kijk naar het water. Hoe dik moet het ijs zijn om erop te staan?",
  },
  {
    id: "kaarsen",
    title: "De kaarsen bleven branden",
    when: "1940–1945",
    where: "De kaarsenfabriek, bij de Schielands Hoge Zeedijk",
    coords: { lat: 52.005, lng: 4.7094 },
    map: { x: 74, y: 94 },
    image: img("kaarsen", "Een stille fabriekshal met rekken vol witte kaarsen aan hun lont, achterin een paar werkers van achteren"),
    intro: "Gouda maakte kaarsen, ook toen er van alles op de bon ging. Tot de fabriek werd ingenomen.",
    facts: ["gewoon.kaarsen.door", "gewoon.kaarsen.beslag"],
    sources: "Bron: Gouda Kaarsen",
  },
  {
    id: "kamp",
    title: "Hetzelfde terrein, na mei 1945",
    when: "1945",
    where: "Het terrein van de kaarsenfabriek",
    coords: { lat: 52.005, lng: 4.7094 },
    map: { x: 74, y: 94 },
    image: img("kamp", "Een leeg fabrieksterrein met lage loodsen achter een draadhek en een gesloten poort"),
    intro: "Na de bevrijding kreeg het terrein van de kaarsenfabriek een andere bestemming.",
    facts: ["gewoon.kamp", "gewoon.kamp.namen"],
    sources: "Bronnen: Die Goude (Tidinge), Wikipedia",
    grey: true,
    question: "Verdacht is nog niet veroordeeld. Wat zeggen de namen van die loodsen over hoe de stad toen naar deze mensen keek?",
  },
  {
    id: "fiets",
    title: "De fiets moet weg",
    when: "1941–1942",
    where: "Overal in de stad, en op het Stadserf aan de Turfmarkt",
    coords: { lat: 52.0121, lng: 4.7083 },
    map: { x: 35, y: 44 },
    intro: "Een fiets bracht je naar je werk, naar school en naar familie. Eerst werden de banden schaars, daarna de fietsen zelf.",
    facts: ["gewoon.fiets.banden", "gewoon.fiets.vordering", "spoor.turfmarkt.fietsen"],
    sources: "Bronnen: Wikipedia, Oorlogsbronnen, Gouds Metaheerhuis",
  },
  {
    id: "radio",
    title: "Het kastje in de kamer",
    when: "1940 en 1943",
    where: "De huiskamers van Gouda",
    coords: { lat: 52.0117, lng: 4.7109 },
    map: { x: 60, y: 38 },
    intro: "Hetzelfde kastje dat de stem van de burgemeester de kamer in bracht, moest drie jaar later de deur uit.",
    facts: ["gewoon.radio.james", "gewoon.radio.inleveren", "gewoon.radio.verstopt"],
    sources: "Bronnen: Die Goude, NOS, Oorlogsbronnen",
  },
  {
    id: "kaas",
    title: "Eén ons kaas",
    when: "1940–1945",
    where: "De Markt, bij de Waag",
    coords: { lat: 52.0121, lng: 4.7101 },
    map: { x: 51.5, y: 28.5 },
    photo: ARCHIVE.afficheBonnen,
    intro: "De stad van de kaas kreeg haar kaas voortaan op de bon.",
    facts: ["gewoon.kaas.markt", "gewoon.kaas.bon", "gewoon.kaas.centrale", "gewoon.kaas.bonnen", "gewoon.kaas.later"],
    sources: "Bronnen: Die Goude, Zuivelhistorie Nederland, Streekarchief Midden-Holland",
    look: "Sta bij de Waag en kijk over het plein. Stel je het vol wagens met kaas voor, en daarna leeg.",
  },
  {
    id: "pijpen",
    title: "Pijpen voor wie?",
    when: "1940–1945",
    where: "Het beeld van de pijproker bij het station; de fabriek stond aan het Jaagpad",
    // where the statue stands, by the station (the factory site is not on the map)
    coords: { lat: 52.0172, lng: 4.7058 },
    map: { x: 11, y: 31 },
    photo: ARCHIVE.pijproker,
    intro: "Een Goudse kleipijp was overal te koop, ook in het land van de bezetter.",
    facts: ["gewoon.pijpen.meer", "gewoon.pijpen.duitsland", "gewoon.pijpen.onmisbaar", "gewoon.pijpen.teelt", "gewoon.pijpen.stil"],
    sources: "Bron: R. Stam, Pijpelogische Kring Nederland",
    grey: true,
    question: "Werken voor de Duitse markt hield mensen uit Duitsland. Was dat verstandig, of fout, of allebei?",
  },
  {
    id: "winterhulp",
    title: "Een bord soep van de Winterhulp",
    when: "1940–1944",
    where: "Collectes op straat; de maaltijden in zaal Kunstmin, bij de Boelekade",
    // roughly: Kunstmin stood by the Boelekade, beside the theatre (exact spot still to be checked)
    coords: { lat: 52.013, lng: 4.7163 },
    map: { x: 93, y: 34 },
    photo: ARCHIVE.afficheEenpan,
    intro: "Een collectebus op straat, een speldje op je jas, een warme maaltijd in de winter. Maar wie stond er achter de bus?",
    facts: ["gewoon.winterhulp.opgericht", "gewoon.winterhulp.gouda", "gewoon.winterhulp.collecte", "gewoon.winterhulp.eenpan"],
    sources: "Bronnen: Wikipedia, Die Goude, Streekarchief Midden-Holland",
    grey: true,
    question: "Een warme maaltijd in een koude winter, van een organisatie van de bezetter. Zou jij gaan eten? En zou jij geven?",
  },
  {
    id: "boom",
    title: "Spaar deze boom",
    when: "1944–1945",
    where: "De plantsoenen en singels, zoals het Houtmansplantsoen",
    coords: { lat: 52.0075, lng: 4.716 },
    map: { x: 88, y: 72 },
    photo: ARCHIVE.afficheBoom,
    intro: "Een boom is hout. In een koude winter zonder brandstof is dat een gedachte die je niet meer loslaat.",
    facts: ["gewoon.boom.brandstof", "gewoon.boom.kap", "gewoon.boom.affiche", "gewoon.boom.water"],
    sources: "Bronnen: Streekarchief Midden-Holland, Historiek",
    look: "Kijk in het plantsoen naar de dikste bomen. Stonden die er toen al?",
  },
];

export const gewoonById = (id: string) => GEWOON.find((g) => g.id === id);

/** A story the player marked read is kept in the store's `seen`, beside the traces, under this key. */
export const readKey = (id: string) => `gewoon:${id}`;
