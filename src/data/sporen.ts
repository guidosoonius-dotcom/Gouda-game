/**
 * Sporen: things you can still look at in the centre of Gouda, each tied to a place in the game.
 * Every claim is a fact in `sources.ts`; the look-assignments only say where to look. No score, no
 * clock, no way to fail (like chapter 3). Where sources disagree, the trace points to a dispute
 * (`disputes.ts`) instead of choosing.
 */
import type { ArchiveImage } from "./chapters";
import { ARCHIVE } from "./archive";
import type { DisputeId } from "./disputes";
import type { FactId } from "./sources";

/** The list groups traces by what they show, so it stays short (`map/SporenList.tsx`). */
export type SpoorTheme = "gebeurd" | "joods" | "herdenken";

/** In list order. The lines claim nothing. */
export const THEMES: { id: SpoorTheme; title: string; line: string }[] = [
  { id: "gebeurd", title: "Waar het gebeurde", line: "Plekken waar je nog ziet wat er in de oorlog gebeurde." },
  { id: "joods", title: "Joods Gouda", line: "Een poortje, een straat en een huis." },
  { id: "herdenken", title: "Om te onthouden", line: "Een raam, een beeld, een bank en een steen." },
];

export interface Spoor {
  id: string;
  theme: SpoorTheme;
  /** The chapter this trace belongs to (its evening, or the place it continues). */
  chapter: number;
  title: string;
  where: string;
  coords: { lat: number; lng: number };
  /** Where its mark sits on the Blaeu map, in % of the map (`map/BlaeuMap.tsx`), set by hand like the places. */
  map: { x: number; y: number };
  /** An illustration, shown when there is no real photograph (`photo`) or its file is missing. */
  image?: { src: string; alt: string };
  /** A real photograph (`archive.ts`), shown with its credit once `npm run archive` has made the file. */
  photo?: ArchiveImage;
  /** A place of remembrance (chapter 3): "ik heb stilgestaan" instead of a stamp, and outside the count. */
  quiet?: boolean;
  /** What to look for on location. */
  look: string;
  /** Short text before the facts: a link to the evening, no claims of its own. */
  intro: string;
  facts: FactId[];
  /** One line naming the sources, shown under the facts. */
  sources: string;
  dispute?: DisputeId;
  /** Under the newspaper of its chapter: a label and a line pointing to this trace (no claims). */
  teaser?: { label: string; text: string };
}

const SINT_JAN = { lat: 52.01083, lng: 4.71139 };
/** Where the Bonera facade stands on the Lage Gouwe, to within some tens of metres: check on location (Lage Gouwe 218-224?). */
const BONERA = { lat: 52.0099, lng: 4.7075 };
/** In front of Oosthaven 31, where the stones lie. */
const OOSTHAVEN_31 = { lat: 52.009053, lng: 4.712419 };

export const SPOREN: Spoor[] = [
  {
    id: "glas",
    theme: "herdenken",
    chapter: 1,
    title: "Het Bevrijdingsglas",
    where: "Glas 28a",
    coords: SINT_JAN,
    map: { x: 64.6, y: 43.2 },
    image: { src: "/img/scenes/kisten.webp", alt: "De kisten met glas in de Sint-Janskerk" },
    look: "Zoek in de kerk glas 28a. Boven het donkere wolken met ruiters, onder een kleurige stoet.",
    intro: "In Hoofdstuk 1 pak je de glazen van de Sint-Jan in kisten. Dit is wat de kerk er nu van laat zien.",
    facts: ["glazen.returned", "spoor.glas.maker", "spoor.glas.beeld"],
    sources: "Bronnen: Denslagen (DBNL), Nationaal Comité 4 en 5 mei",
  },
  {
    id: "kerk",
    theme: "gebeurd",
    chapter: 1,
    title: "De nacht in de kerk",
    where: "Het middenschip",
    coords: SINT_JAN,
    map: { x: 64.6, y: 43.2 },
    image: { src: "/img/sporen/kerk.webp", alt: "Het schip van de kerk bij nacht: mannen liggen op stro, een paar kaarsen branden" },
    look: "Ga in het middenschip staan en kijk naar de vloer. Zoek daarna op het Bevrijdingsglas de zijpanelen: een ervan toont een razzia.",
    intro: "In Hoofdstuk 1 pak je hier de glazen in. Vijf jaar later is de kerk het decor van een andere nacht.",
    facts: ["spoor.kerk.razzia", "spoor.kerk.nacht", "spoor.kerk.ochtend"],
    sources: "Drie bronnen: Sijes (RIOD), Van Dam, Wikipedia",
    teaser: {
      label: "Vijf jaar later · een nieuw spoor",
      text: "De kerk waar jij de glazen inpakte, is vijf jaar later het decor van een andere nacht. Ga kijken, of lees het thuis.",
    },
  },
  {
    id: "zalm",
    theme: "gebeurd",
    chapter: 2,
    title: "Waar het begon en eindigde",
    where: "De Zalm, Markt 34",
    coords: { lat: 52.01222, lng: 4.71111 },
    map: { x: 59.4, y: 30.8 },
    image: { src: "/img/sporen/markt-1945.webp", alt: "De Markt in mei 1945: de Waag en ernaast de witte gevel van hotel De Zalm, mensen van achteren" },
    look: "Zoek de gevelsteen met ‘Niet te hooch niet te laech van passe’, en kijk dan naar de Waag ernaast.",
    intro: "In Hoofdstuk 2 zie je De Zalm vanaf de daken, naast de Waag. Dit is wat er in het hotel gebeurde.",
    facts: ["spoor.zalm.1940", "spoor.zalm.1945", "spoor.zalm.gevelsteen"],
    sources: "Bronnen: Canon van Gouda, Scheygrond (Tidinge), De Jong",
    dispute: "bevrijding",
  },
  {
    id: "station",
    theme: "gebeurd",
    chapter: 5,
    title: "De inslagen in het staal",
    where: "Station Gouda, perron 3 en 5",
    coords: { lat: 52.0175, lng: 4.70556 },
    map: { x: 17.3, y: 24.5 },
    image: { src: "/img/sporen/station.webp", alt: "Illustratie: het perron van het station van Gouda na het bombardement, met opengescheurde overkapping en rails vol kalkstof. Geen foto." },
    look: "Kijk omhoog naar de stalen balken van de overkapping bij perron 3 en 5.",
    intro: "Je kent dit station van het Vluchtspoor in Hoofdstuk 5. Dit is wat je er nu van kunt zien.",
    facts: ["spoor.station.doel", "station.raid", "spoor.station.inslagen", "spoor.station.blindgangers"],
    sources: "Bronnen: Verzetsmuseum, Wikipedia, Vooronderzoek explosieven (2011)",
  },
  {
    id: "bonera",
    theme: "gebeurd",
    chapter: 15,
    title: "De klok en de letters",
    where: "Lage Gouwe, bij de oude Bonerafabriek",
    coords: BONERA,
    map: { x: 43.7, y: 58.7 },
    image: { src: "/img/scenes/bonera.webp", alt: "Illustratie: de fabrieksgevel aan de Lage Gouwe in de winter, met een rij kinderen bij een zijdeur. Geen foto." },
    look: "Kijk omhoog naar de klok en naar de keramieken letters boven de ramen, en zoek het opschrift ‘Chocolade- en Suikerwerkfabriek’. Loop daarna om de hoek naar de Nieuwe Haven.",
    intro: "Je kent deze gevel van het zijspoor ‘Twee borden kwark’. Dit is wat je er nu van kunt zien.",
    facts: ["bonera.gevel", "bonera.tegels", "bonera.klok", "bonera.later"],
    sources: "Bronnen: ZoGouds, Goudse Post, indebuurt Gouda, AD",
    dispute: "hongerwinter",
    teaser: { label: "Kijk om je heen", text: "Waar de snoepfabriek stond, is nog iets terug te vinden. Tik om te zien wat." },
  },
  {
    id: "poortje",
    theme: "joods",
    chapter: 11,
    title: "Het Joodse poortje",
    where: "Raoul Wallenbergplantsoen, aan de Jeruzalemstraat",
    coords: { lat: 52.01083, lng: 4.71306 },
    map: { x: 76.5, y: 43.5 },
    photo: ARCHIVE.joodsPoortje,
    look: "Zoek de twee rijen jaartallen boven de deur. Waarom staan er twee? Kijk daarna naar het reliëf op de gevel ernaast.",
    intro: "Om de hoek van het Weeshuis staat een poortje dat hier niet altijd stond. Het is verhuisd, en het is een monument geworden.",
    facts: ["spoor.poortje.begraafplaats", "spoor.poortje.monument", "spoor.poortje.weerzien"],
    sources: "Bronnen: Gouds Metaheerhuis, Gouda 40-45, HMDB",
  },
  {
    id: "turfmarkt",
    theme: "joods",
    chapter: 13,
    title: "De fietsen op het Stadserf",
    where: "Turfmarkt, bij de oude synagoge",
    coords: { lat: 52.0119, lng: 4.7083 },
    map: { x: 41.5, y: 38 },
    photo: ARCHIVE.synagoge,
    look: "Sta bij de deur met de plaquette en kijk langs het water de Turfmarkt af. Ergens in deze straat werden de fietsen ingeleverd.",
    intro: "Je kent de oude synagoge van het zijspoor op de Turfmarkt. In dezelfde straat gebeurde nog iets.",
    facts: ["spoor.turfmarkt.fietsen", "spoor.turfmarkt.borden", "synagoge.war", "synagoge.plaque"],
    sources: "Bronnen: Gouds Metaheerhuis, Canon van Gouda, Joods Cultureel Kwartier",
  },
  {
    id: "oosthaven31",
    theme: "joods",
    chapter: 3,
    title: "Stenen in de stoep",
    where: "Oosthaven 31, nu gebouw De Haven",
    coords: OOSTHAVEN_31,
    map: { x: 75, y: 58.5 },
    photo: ARCHIVE.stolpersteineOosthaven,
    quiet: true,
    look: "Kijk naar de stenen in de stoep voor het huis. Lees een paar namen. Je hoeft niets te tellen.",
    intro: "In Hoofdstuk 3 loop je met Johanna naar dit huis. Dit is wat er nu ligt.",
    facts: ["spoor.oosthaven.huis", "spoor.oosthaven.avond", "spoor.oosthaven.bewoners", "spoor.oosthaven.stenen"],
    sources: "Bronnen: Joods Monument, Gouds Metaheerhuis, ZoGouds",
    dispute: "oosthaven",
  },
  {
    id: "sintjoris",
    theme: "herdenken",
    chapter: 12,
    title: "Sint-Joris en de draak",
    where: "De westgevel van het stadhuis, op de Markt",
    coords: { lat: 52.01167, lng: 4.7102 },
    map: { x: 50.5, y: 37 },
    photo: ARCHIVE.sintJoris,
    look: "Ga aan de westkant van het stadhuis staan. Zoek in de tekst onder de draak hoeveel Joodse ingezetenen er werden genoemd, en kijk dan naar de namen ernaast. Waarom wist men het toen nog niet?",
    intro: "Je kent het stadhuis van het zijspoor op de Markt. Aan de achterkant staat een ridder die een draak doodt.",
    facts: ["spoor.sintjoris.beeld", "spoor.sintjoris.ontwerp", "spoor.sintjoris.tekst", "spoor.sintjoris.namen"],
    sources: "Bronnen: Nationaal Comité 4 en 5 mei, Van Berkel Beelden, Gouda 40-45",
    dispute: "namen",
  },
  {
    id: "wielrijdersbank",
    theme: "herdenken",
    chapter: 4,
    title: "Een bank voor de stad",
    where: "Houtmansplantsoen, bij molen ’t Slot",
    coords: { lat: 52.00722, lng: 4.71667 },
    map: { x: 86.5, y: 77 },
    photo: ARCHIVE.wielrijdersbank,
    look: "Zoek de gemetselde bank in het plantsoen bij de molen. Lees de rugleuning en de zijkanten. Wie bedankt hier wie?",
    intro: "Een paar minuten lopen van de sluis van Hoofdstuk 4 staat een bank, met een bedankje van soldaten op de fiets.",
    facts: ["spoor.bank.tekst", "spoor.bank.wielrijders", "spoor.bank.gift"],
    sources: "Bronnen: indebuurt Gouda, Die Goude, Wikimedia Commons",
    dispute: "bank",
  },
  {
    id: "toonpille",
    theme: "herdenken",
    chapter: 5,
    title: "Hij zweeg",
    where: "Burgemeester Jamesplein, bij het Huis van de Stad",
    coords: { lat: 52.0166, lng: 4.7075 },
    map: { x: 10, y: 24 },
    photo: ARCHIVE.toonPille,
    look: "Zoek de steen bij het Huis van de Stad en lees de tekst. Kijk dan om je heen: hoe zag deze plek eruit, zonder de gebouwen van nu?",
    intro: "Je kent het station van het Vluchtspoor in Hoofdstuk 5. Vlakbij staat een steen voor iemand die niet ontkwam.",
    facts: ["spoor.pille.wie", "spoor.pille.dood", "spoor.pille.steen"],
    sources: "Bronnen: Wikipedia, ZoGouds",
  },
];

export const spoorById = (id: string) => SPOREN.find((s) => s.id === id);

/** The traces that count (the quiet one at Oosthaven 31 does not: chapter 3 has no score). */
export const COUNTED = SPOREN.filter((s) => !s.quiet);

/** The list, grouped by theme in the order of `THEMES`. */
export function sporenByTheme(): { theme: (typeof THEMES)[number]; items: Spoor[] }[] {
  return THEMES.map((theme) => ({ theme, items: SPOREN.filter((s) => s.theme === theme.id) }));
}
