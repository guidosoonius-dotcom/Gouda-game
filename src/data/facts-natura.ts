/**
 * Facts for chapter 6, De rit (research note: `docs/research/natura-verzet.md`). Kept apart from
 * `sources.ts` for size and spread into `FACTS` there, under the same rule for `verified`. The people of
 * Natura and what they did come from one book, so they stay open; they are shown, visibly marked, with that
 * book as the source. A second one would be Streekarchief Midden-Holland, toegang 196, inv.nr. 521.
 */
import type { Fact } from "./sources";

const BOOK = "M.J. van Dam, ‘Gouda in de Tweede Wereldoorlog’ (Eburon, 2006), p. 131–132, ‘Voedsel in natura’";

export const NATURA_FACTS = {
  "natura.lo": {
    claim: "In de zomer van 1944 zette de LO groepen op die voedsel ‘in natura’ haalden: eten zelf, geen bonkaarten. Gouda kreeg een eigen Natura.",
    source: BOOK,
    refs: ["boek.vandam", "samh.0196"],
    todo: "datum van de oprichting in Gouda; controleer in SAMH toegang 196, inv.nr. 521 (geschiedenis van de LO Gouda)",
    verified: false,
  },
  "natura.lo.gouda": {
    claim: "In 1943 kreeg Gouda een eigen afdeling van de Landelijke Organisatie voor Hulp aan Onderduikers, de LO. Die hielp mensen die zich voor de Duitsers moesten verbergen.",
    source: "Canon van Gouda, ‘Tweede Wereldoorlog’; Gouda 40-45, ‘Willem Johannes Dercksen sr.’ (voorjaar 1943); Verzetsmuseum, kennisbank ‘Onderduik(hulp)’",
    refs: ["canon.gouda", "gouda4045.dercksen", "vzm.lolkp"],
    verified: true,
  },
  "natura.gouwe30": {
    claim: "Natura werkte vanuit het huis en de werkplaats van Cor Bennis aan de Gouwe 30, met Theo Gerritsen. In de stad heette het ‘de winkel van Simon en De Wit’, naar hun schuilnamen.",
    source: BOOK,
    refs: ["boek.vandam"],
    todo: "wat voor winkel Bennis had; de schuilnamen in een tweede bron (het adres: zie natura.adres)",
    verified: false,
  },
  "natura.adres": {
    claim: "Het boek noemt het adres ‘Gouwe 30’. In het spel gaan we uit van de Lage Gouwe 30: een pand met een gepleisterde tuitgevel uit de achttiende eeuw, nu een rijksmonument.",
    source: `${BOOK}; Rijksmonumentenregister, monument 16785 (Lage Gouwe 30). De keuze voor de Lage Gouwe is een aanname van de makers.`,
    refs: ["boek.vandam", "rce.16785"],
    todo: "Hoge of Lage Gouwe: na te gaan in het adresboek van Gouda (1940–1945) of in de stukken van de LO in het Streekarchief Midden-Holland",
    verified: false,
  },
  "natura.boskoop": {
    claim: "Aardappelen en graan kwamen uit Boskoop, via exporteur Maarten Haring (schuilnaam ‘Van der Horst’). Voerman Arie Anker reed ze met paard en wagen naar Gouda.",
    source: BOOK,
    refs: ["boek.vandam"],
    todo: "voornaam en schuilnaam van Haring in een tweede bron; de route van Boskoop naar Gouda",
    verified: false,
  },
  "natura.papieren": {
    claim: "Jan Aantjes, gemachtigde voor de voedselvoorziening, zorgde voor papieren en stempels, zodat het vervoer er legaal uitzag.",
    source: BOOK,
    refs: ["boek.vandam"],
    todo: "functie van Aantjes in een tweede bron",
    verified: false,
  },
  "natura.molen": {
    claim: "Het graan werd opgeslagen en gemalen in molen De Korenbloem van de gebroeders Galama, bij de Turfsingel. Bakker Steenland bakte er brood van.",
    source: `${BOOK}; Wikipedia, ‘Molens in Gouda’`,
    refs: ["boek.vandam", "w.molens"],
    todo: "of De Korenbloem in 1944–1945 nog op wind draaide (deels afgebroken in 1926); adres van bakker Steenland",
    verified: false,
  },
  "natura.uitdelen": {
    claim: "Vanaf de Gouwe 30 werd het eten uitgedeeld, door Koos Prevoo, Leen Lafeber, Arie Anker en de vrouwen van Gerritsen en Bennis. In de hongerwinter hielp Natura ook mensen met hongeroedeem en alleenstaanden zonder familie.",
    source: BOOK,
    refs: ["boek.vandam"],
    todo: "een tweede bron: de stukken van de LO liggen in het Streekarchief Midden-Holland",
    verified: false,
  },
  "natura.korenbloem": {
    claim: "De Korenbloem stond aan de Vest, op de hoek van de Verlorenkost. In 1949 ging de molen in vlammen op. De gevelsteen uit 1751 is bewaard gebleven.",
    source: "W. Denslagen, ‘Gouda’ (2001), ‘Ruimtelijke veranderingen’ (de tekst op de gevelsteen: ‘Anno 1751’); Die Goude, ‘Gouda 1701–1800, Kroniek van Gouda’ (herbouwd in 1751), ‘Gouda 1901–1965’ (15 april 1949) en ‘Gouda 2001–heden’ (de gevelsteen)",
    refs: ["denslagen.ruimte", "diegoude.1700", "diegoude.kroniek", "diegoude.2001"],
    verified: true,
  },
} satisfies Record<string, Fact>;
