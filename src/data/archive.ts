/**
 * The real photographs of the game. Every one has a licence we checked on the source page (Nov 2026)
 * and is shown with its credit. Not here: anything whose rights lie with an archive that has not
 * answered yet (Streekarchief Midden-Holland, Die Goude); those slots keep their placeholder.
 *
 * The files are made by `npm run archive` (downloads the originals from Wikimedia Commons, scales
 * them to 960 px and writes webp under 250 KB to `public/img/archive/`).
 */
import type { ArchiveImage } from "./chapters";
import present from "./archive-files.json";

const COMMONS = "https://commons.wikimedia.org/wiki/File:";

export const ARCHIVE = {
  lageGouwe30: {
    file: "lage-gouwe-30.webp",
    alt: "Lage Gouwe 30 in Gouda: een smal huis met een gepleisterde tuitgevel, 2010.",
    credit: "Foto: Gouwenaar, 2010, Wikimedia Commons (publiek domein)",
    licence: "Publiek domein",
    source: `${COMMONS}Lage_Gouwe_30_Gouda.jpg`,
  },
  stadhuisTrap: {
    file: "stadhuis-trap.webp",
    alt: "De trap en de hoofdingang van het stadhuis op de Markt in Gouda, september 1940.",
    credit: "Foto: Wiel van der Randen, Spaarnestad Photo (SFA004001294), via Wikimedia Commons",
    licence: "Publiek domein",
    source: `${COMMONS}De_trap_van_het_raadhuis_of_stadhuis_op_de_Markt_te_Gouda,_Nederland_september_1940,_SFA004001294.jpg`,
  },
  stadhuisWerkkamer: {
    file: "stadhuis-werkkamer.webp",
    alt: "De werkkamer van de burgemeester op het stadhuis van Gouda, 1940: een bewerkt bureau en een stoel, een kroonluchter en een schilderij boven de schoorsteenmantel.",
    credit: "Foto: Wiel van der Randen, Spaarnestad Photo (SFA004001297), via Wikimedia Commons",
    licence: "Publiek domein",
    source: `${COMMONS}De_werkkamer_van_de_burgemeester_op_het_stadhuis,_Markt_te_Gouda,_Nederland_1940,_SFA004001297.jpg`,
  },
  glazenUitgenomen: {
    file: "sint-jan-glazen.webp",
    alt: "Werklui nemen de gebrandschilderde glazen uit de Sint-Janskerk, aan het begin van de oorlog.",
    credit: "Foto: onbekend, Rijksdienst voor het Cultureel Erfgoed (20326661), CC BY-SA 4.0",
    licence: "CC BY-SA 4.0",
    source: `${COMMONS}Uitneming_glazen_-_Gouda_-_20326661_-_RCE.jpg`,
  },
  synagoge: {
    file: "synagoge-turfmarkt.webp",
    alt: "De Turfmarkt in Gouda met de voormalige synagoge, nu het kerkgebouw van de Vrije Evangelische Gemeente.",
    credit: "Foto: Gouwenaar, 2009, Wikimedia Commons (publiek domein)",
    licence: "Publiek domein",
    source: `${COMMONS}Turfmarkt_Gouda_met_voormalige_synagoge.jpg`,
  },
  plaquette: {
    file: "synagoge-plaquette.webp",
    alt: "De plaquette van Ralph Prins op de deur van de voormalige synagoge: uit het wapen van Gouda is de zesde ster gevallen.",
    credit: "Foto: Gouwenaar, 2010, Wikimedia Commons (publiek domein). Plaquette: Ralph Prins, 1997",
    licence: "Publiek domein",
    source: `${COMMONS}Plaquette_door_Ralph_Prins_op_de_deur_voormalige_synagoge_Gouda.jpg`,
  },
  // A postcard the maker supplied (not on Commons): 1916, publisher and photographer unknown, so in the
  // public domain under Dutch law (art. 38 Auteurswet, anonymous work published before 1955).
  oosthaven: {
    file: "oosthaven-prentbriefkaart.webp",
    alt: "Prentbriefkaart van de Oosthaven in Gouda, 1916: kale bomen langs de gracht, winkels en woonhuizen aan de kade, in de verte de toren van de Sint-Jan.",
    credit: "Prentbriefkaart ‘Gouda, Oost Haven’, 1916, uitgever onbekend",
    licence: "Publiek domein",
    source: "Prentbriefkaart uit 1916, uitgever onbekend; aangeleverd door de maker van dit spel",
    focus: "62% 50%",
  },
  // Supplied by the maker for the walk, from Streekarchief Midden-Holland, free of rights. The same
  // photograph is in the NIOD Beeldbank WO2 (image 73356), captioned 6 November 1944.
  stationSeinhuis: {
    file: "station-seinhuis.webp",
    alt: "Het zwaar beschadigde seinhuis bij het station van Gouda na het bombardement van november 1944: kapotte muren en ramen, puin naast de rails, een man loopt over het spoor.",
    credit: "Foto: Streekarchief Midden-Holland, Fotocollectie Midden-Holland, inv.nr. 0440.68543",
    licence: "Publiek domein",
    source: "Streekarchief Midden-Holland, Fotocollectie Midden-Holland, inventarisnummer 0440.68543 (rechtenvrij; aangeleverd door de maker van dit spel). Ook in NIOD Beeldbank WO2, beeldnummer 73356: ‘Bombardement d.d. 6 november 1944 op het station van Gouda. Beschadigd seinhuis’",
  },
  // Supplied by the maker for the newspaper of chapter 5, rights arranged by the maker. Shown as the
  // original next to an AI-coloured, briefly moving version (`newspapers.ts`, `ArchiveFilm`).
  stadRook: {
    file: "stad-rook.webp",
    alt: "Zwart-witfoto vanaf een hoog raam: een lange straat met oude gevels in Gouda, links een torentje, rechts een hoge kerktoren; boven de daken een dikke zwarte rookwolk, op straat een paar mensen en een fietser.",
    credit: "Foto aangeleverd door de maker van dit spel; herkomst wordt nagegaan",
    licence: "Nog na te gaan",
    source: "Aangeleverd door de maker van dit spel (december 2026); archief en inventarisnummer nog in te vullen",
  },
  // Sporen and Gewoon leven (December 2026). Licences and descriptions from the Commons pages; the
  // descriptions (`alt`) follow those pages and must be checked against the photo after the first
  // download (see assets/archive/README.md).
  joodsPoortje: {
    file: "joods-poortje.webp",
    alt: "Het Joodse poortje in het Raoul Wallenbergplantsoen in Gouda: de oude ingang van de Joodse begraafplaats, nu een monument.",
    credit: "Foto: Gouwenaar, Wikimedia Commons (publiek domein)",
    licence: "Publiek domein",
    source: `${COMMONS}Joods_poortje_Gouda.jpg`,
  },
  stolpersteineOosthaven: {
    file: "stolpersteine-oosthaven.webp",
    alt: "Rijen messing Stolpersteine in de stoep voor Oosthaven 31 in Gouda, elk met een naam.",
    credit: "Foto: Christian Michelides, Wikimedia Commons, CC BY-SA 4.0",
    licence: "CC BY-SA 4.0",
    source: `${COMMONS}Stolpersteine_Oosthaven_31_(Gouda).jpg`,
  },
  sintJoris: {
    file: "sint-joris.webp",
    alt: "Het oorlogsmonument Sint-Joris en de draak tegen de westgevel van het stadhuis van Gouda.",
    credit: "Foto: Agaath, 2024, Wikimedia Commons, CC BY-SA 4.0. Beeld: Oswald Wenckebach",
    licence: "CC BY-SA 4.0",
    source: `${COMMONS}Oorlogsmonument_Sint-Joris_en_de_draak_(Gouda)_01.jpg`,
  },
  wielrijdersbank: {
    file: "wielrijdersbank.webp",
    alt: "De gemetselde Wielrijdersbank in het Houtmansplantsoen in Gouda, met een tekst in de rugleuning.",
    credit: "Foto: Gouwenaar, Wikimedia Commons (publiek domein)",
    licence: "Publiek domein",
    source: `${COMMONS}Wielrijdersbank.jpg`,
  },
  toonPille: {
    file: "toon-pille.webp",
    alt: "De gedenksteen voor Toon Pille op zijn nieuwe stenen sokkel bij het Burgemeester Jamesplein in Gouda.",
    credit: "Foto: Agaath, 2026, Wikimedia Commons, CC BY-SA 4.0",
    licence: "CC BY-SA 4.0",
    source: `${COMMONS}Monument_voor_Toon_Pille_(Gouda,_2026).jpg`,
  },
  afficheBonnen: {
    file: "affiche-bonnen.webp",
    alt: "Een bekendmaking van de Distributiedienst Gouda uit maart 1945: welke bonnen die week geldig zijn.",
    credit: "Affiche, drukker Joh. Mulder, Streekarchief Midden-Holland (inv.nr. 0037.374), via Wikimedia Commons (publiek domein)",
    licence: "Publiek domein",
    source: `${COMMONS}Distributiedienst_Gouda.jpg`,
  },
  pijproker: {
    file: "pijproker.webp",
    alt: "Het beeld van een pijproker bij het station van Gouda, door Willem van Norden.",
    credit: "Foto: Gouwenaar, Wikimedia Commons (publiek domein). Beeld: Willem van Norden",
    licence: "Publiek domein",
    source: `${COMMONS}De_pijproker_Station_Gouda_door_Willem_van_Norden.jpg`,
  },
  afficheEenpan: {
    file: "affiche-eenpan.webp",
    alt: "Een bekendmaking van de Winterhulp uit december 1943: een eenpansmaaltijd tegen betaling in zaal Kunstmin in Gouda.",
    credit: "Affiche, Streekarchief Midden-Holland (inv.nr. 0037.127), via Wikimedia Commons (publiek domein)",
    licence: "Publiek domein",
    source: `${COMMONS}Winterhulp_Eenpansmaaltijd.jpg`,
  },
  afficheBoom: {
    file: "affiche-boom.webp",
    alt: "Een affiche uit maart 1945 op witte ondergrond met de woorden ‘Spaar deze boom’: een oproep om het groen in Gouda te sparen.",
    credit: "Affiche, Streekarchief Midden-Holland (inv.nr. 0037.28), via Wikimedia Commons (publiek domein)",
    licence: "Publiek domein",
    source: `${COMMONS}Spaar_deze_boom.jpg`,
  },
} as const satisfies Record<string, ArchiveImage>;

/** What a story shows: its real photograph once the file exists, else its illustration, else nothing. */
export interface Picture {
  src: string;
  alt: string;
  credit?: string;
}

export function pictureOf(item: { image?: { src: string; alt: string }; photo?: ArchiveImage }): Picture | undefined {
  const photo = item.photo && shown(item.photo);
  if (photo) return { src: `/img/archive/${photo.file}`, alt: photo.alt, credit: photo.credit };
  return item.image;
}

/**
 * The photograph if its file exists (written to `archive-files.json` by `npm run archive`), else
 * undefined: a slot without a file keeps its placeholder, which players never see.
 */
export const shown = (img: ArchiveImage): ArchiveImage | undefined => ((present as string[]).includes(img.file) ? img : undefined);
