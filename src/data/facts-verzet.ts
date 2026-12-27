/**
 * Two women from Gouda in the resistance: Hannie Sierink in the newspaper of chapter 2, Christina van der Stam in that
 * of chapter 6 (id 7). Kept apart from `sources.ts` for size and spread into `FACTS` there, under the same rule for
 * `verified`. Each story goes back to two people who worked apart: Hannie's own interview in Trouw and the man who
 * stencilled her papers; the minister who printed Christina's story in 1946 and the historian who found her letter and
 * the police report. What only one of them says stays open. Left out on purpose: who betrayed Christina, and why (one
 * source; he and his family were murdered), and that Hannie hid papers in the frame of her bicycle: newsletter 145 says
 * it of her, but the piece in Trouw it follows says it of couriers in general.
 */
import type { Fact } from "./sources";

const DUBOIS = "A. Dubois, ‘De muren spreken’ (1946), p. 27, ‘Een dappere vrouw’";
const KAART = "WO2 Midden-Holland op de kaart, ‘Christina van der Stam-van de Water’ (Streekarchief Midden-Holland, naar onderzoek van Peter Beukema)";
const BLOG = "P. Beukema, ‘Podcast Christina vd Stam-vd Water, Jodenhulp’ (Triplers.nl, 2025)";
const LEZING = "Die Goude, Nieuwsbrief 150, over een lezing van historicus Peter Beukema";

const GEMEENTEBLAD = "Gemeenteblad van Gouda 2022, nr. 494120 (met het bericht dat Trouw schreef na haar overlijden in 2011)";
const STENCILPOST = "Reformatorisch Dagblad, ‘Stencilpost Stolwijkersluis ontmaskerd’ (2009), een gesprek met de familie De Kool";
const PANEEL = "ZoGouds, ‘Onthulling infopanelen over Goudse verzetsvrouwen in Oosterwei’ (2025)";

export const VERZET_FACTS = {
  "sierink.koerier": {
    claim: "In het laatste oorlogsjaar brengt Hannie Sierink de verboden krant Trouw rond, in en om Gouda. Haar schuilnaam is Jopie.",
    source: `${GEMEENTEBLAD}; ${STENCILPOST}; Die Goude, Nieuwsbrief 145; ${PANEEL}`,
    refs: ["gemeenteblad.sierink", "rd.stencilpost", "diegoude.nieuwsbrief145", "zogouds.infopanelen"],
    verified: true,
  },
  "koerier.vrouwen": {
    claim: "Koeriers zijn vaak vrouwen. De Duitsers verdenken hen minder. En mannen lopen het gevaar dat ze worden opgepakt om in Duitsland te werken. De kranten gaan mee in de fietstas.",
    source: `Verzetsmuseum, kennisbank ‘Legale en illegale pers’; ${GEMEENTEBLAD}`,
    refs: ["vzm.koeriers", "gemeenteblad.sierink"],
    verified: true,
  },
  "sierink.voorzichtig": {
    claim: "Een vriend van haar broer haalt haar over. ‘Risico’s en gevaar was ik me niet bewust, maar ik was wel heel voorzichtig’, vertelt ze later.",
    source: `${GEMEENTEBLAD}; Die Goude, Nieuwsbrief 145`,
    refs: ["gemeenteblad.sierink", "diegoude.nieuwsbrief145"],
    todo: "een tweede bron naast haar interview in Trouw van 1 mei 2010. Ook nog niet zeker is wanneer ze begon: Trouw noemt 1943, ZoGouds schrijft dat ze zeventien was, en dat werd ze in 1944",
    verified: false,
  },
  "sierink.kool": {
    claim: "Onderwijzer Theo de Kool stencilt de kranten in een slaapkamer van zijn huis in Stolwijkersluis. Hij kent haar alleen als Jopie. Pas in 2009 zien ze elkaar terug. Hij is dan 97.",
    source: `${STENCILPOST}, overgenomen door de Documentatiegroep ’40-’45`,
    refs: ["rd.stencilpost"],
    todo: "een tweede bron naast de familie De Kool. Schoondochter Corrie de Kool schreef er het boek ‘Frits S.S. van Stolwijkersluis’ over (2009)",
    verified: false,
  },
  "sierink.straat": {
    claim: "In Gouda is nu een straat naar haar genoemd: de Hannie Sierinkstraat.",
    source: `${GEMEENTEBLAD}; ${PANEEL}; Die Goude, Nieuwsbrief 145`,
    refs: ["gemeenteblad.sierink", "zogouds.infopanelen", "diegoude.nieuwsbrief145"],
    verified: true,
  },
  "stam.hulp": {
    claim: "Christina van der Stam hielp in de oorlog veel Joodse mensen. Ook in haar eigen huis zaten Joden verborgen.",
    source: `${DUBOIS}; ${KAART}; ${LEZING}`,
    refs: ["boek.dubois", "kaart.stam", "diegoude.nieuwsbrief150"],
    verified: true,
  },
  "stam.kwartier": {
    claim: "Op 10 februari 1944 stond er een man van de SD, de Duitse veiligheidsdienst, voor haar deur in de Joubertstraat. Christina vroeg om zijn legitimatie. Die kon hij niet laten zien. Hij bleef een kwartier weg om er een te halen. In dat kwartier konden de twee Joodse vrouwen in haar huis zich verstoppen. Ze werden niet gevonden.",
    source: `${KAART}; ${BLOG}; ${LEZING}`,
    refs: ["kaart.stam", "triplers.stam", "diegoude.nieuwsbrief150"],
    todo: "een tweede bron: dit kennen we alleen uit het onderzoek van Peter Beukema, naar de brief die Christina in 1945 schreef. Die ligt in het Streekarchief Midden-Holland. Volgens dominee Dubois was de man aan de deur een politieagent van de NSB",
    verified: false,
  },
  "stam.gevangen": {
    claim: "Christina werd opgepakt. Iemand die ze uit het verzet kende, had haar verraden. Ze zat wekenlang gevangen. Bij de verhoren werd ze vernederd, maar ze gaf niets toe.",
    source: `${DUBOIS}: vier en een halve week; ${LEZING}: bijna vier weken; ${KAART}: vrijgelaten op 6 maart 1944`,
    refs: ["boek.dubois", "diegoude.nieuwsbrief150", "kaart.stam"],
    verified: true,
  },
  "stam.zonen": {
    claim: "Ook haar twee zonen werden verhoord. Ze waren nog tieners. Ze lieten niets los.",
    source: `${DUBOIS}: vijftien en zestien jaar; ${BLOG}; ${LEZING}, met het politierapport van het verhoor`,
    refs: ["boek.dubois", "triplers.stam", "diegoude.nieuwsbrief150"],
    verified: true,
  },
  "stam.einde": {
    claim: "Christina kwam vrij. De Joden in haar huis bleven er tot het einde van de oorlog.",
    source: `${DUBOIS}; ${BLOG}; ${LEZING}`,
    refs: ["boek.dubois", "triplers.stam", "diegoude.nieuwsbrief150"],
    verified: true,
  },
  "stam.vrouwen": {
    claim: "De twee vrouwen heetten Berta Austeiczer en Roosje de Vries-Koppens. Berta was voor de oorlog advocaat in Rotterdam. Allebei overleefden ze de oorlog.",
    source: `${LEZING}; ${KAART}; Stichting Gouds Metaheerhuis, ‘Verhaal van Basia Austeiczer-Udler en haar dochter Bert(h)a’ (over Berta: advocaat, overleefde de oorlog)`,
    refs: ["diegoude.nieuwsbrief150", "kaart.stam", "metaheerhuis.austeiczer"],
    todo: "een tweede bron voor deze twee namen bij dit adres. Dat Berta advocaat was en de oorlog overleefde, zeggen twee bronnen. Dat ze bij Christina verborgen zat, schrijft alleen Peter Beukema",
    verified: false,
  },
  "stam.boek": {
    claim: "Vlak na de oorlog verzamelde de Goudse dominee Dubois de verhalen van mensen die gevangen hadden gezeten. Een deel ervan staat in zijn boek ‘De muren spreken’ uit 1946.",
    source: "A. Dubois, ‘De muren spreken’ (1946), ‘Een woord van raad en dank’ en de aanvullende informatie achterin; Die Goude, Nieuwsbrief 144, over een lezing van historicus Peter Beukema",
    refs: ["boek.dubois", "diegoude.nieuwsbrief144"],
    verified: true,
  },
} satisfies Record<string, Fact>;
