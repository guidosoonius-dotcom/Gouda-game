/**
 * The little Jewish school behind the synagogue: a class, its teacher Carla Mogendorff, Margarete Dieckhoff who lived
 * and worked in Carla's home, and Carla's friend Mieke Steensma. For the memorial page of the synagogue (id 13). Kept
 * apart from `sources.ts` for size and spread into `FACTS` there, under the same rule for `verified`.
 * The story goes back to two sides that worked apart: Soesja Citroen, who looked for everybody in the archives before
 * the memorial stones were laid, helped by historian Hans Suijs (voice "citroen"), and Mieke herself. The recording of
 * 2002, her book of 1984, her daughter's speech and the town's decision on the street all go back to Mieke (voice
 * "steensma"). What only she tells stays open, also when five texts repeat it.
 * Carla died of typhus, her parents heard; the papers say 30 September 1944, "Central Europe". So: she perished.
 * Left out on purpose: how the police came to Mieke and to Carla. The sources contradict one another, and they give
 * names. The game points at nobody.
 */
import type { Fact } from "./sources";

const STENEN = "Stichting Gouds Metaheerhuis, ‘Plaatsingen 2016’ (het onderzoek voor de struikelstenen)";
const COLLEM = "WO2 Midden-Holland op de kaart, ‘Families van Collem en Schenkolewski’ (Streekarchief Midden-Holland, naar Soesja Citroen, ‘Hier woonden’, 2020)";
const LIJST = "Gouda 40-45, lijst van alle Goudse slachtoffers";
const SCOUTS = "Scouting Nederland, ‘Joodse scouts: Carla Mogendorff’";
const FOTO = "Joods Monument, foto ‘Het Joodse schooltje in Gouda’";
const GESPREK = "Mieke Steensma zelf, in een interview uit 2002 (Stichting Geschiedschrijving Philips-Kommando)";
const TOESPRAAK = "haar dochter, in een toespraak in Kamp Vught (2024)";
const PANEEL = "ZoGouds, ‘Onthulling infopanelen over Goudse verzetsvrouwen in Oosterwei’ (2025)";
/** The missing half is always the same: somebody other than Mieke. */
const NAAST_MIEKE = "een bron naast Mieke zelf. Haar interview uit 2002 kun je lezen en beluisteren";

export const SCHOOLTJE_FACTS = {
  "school.joods": {
    claim: "In de oorlog mochten Joodse kinderen niet meer naar de openbare school. In Gouda kwam er een eigen, Joods schooltje.",
    source: `Joods Cultureel Kwartier, ‘Gouda’ (de school bestond tot april 1943); ${COLLEM}`,
    refs: ["jck", "kaart.collem"],
    verified: true,
  },
  "school.tuin": {
    claim: "Het schooltje stond in de tuin achter de synagoge.",
    source: `${COLLEM}; ${STENEN}: ‘achter de sjoel’, volgens Ies Cohen, die er zelf op school zat`,
    refs: ["kaart.collem", "metaheerhuis.2016"],
    todo: "een tweede bron voor de plek: ‘De oorlogsjaren van Ies Cohen’, de herinneringen van een leerling",
    verified: false,
  },
  "carla.juf": {
    claim: "Carla Mogendorff gaf les aan de Joodse kinderen van Gouda. Ze was begin twintig.",
    source: `${STENEN}; ${TOESPRAAK}; ${FOTO}, met Carla en twee leerlingen; ${SCOUTS}`,
    refs: ["metaheerhuis.2016", "nmkv.toespraak", "joodsmonument.school", "scouting.carla"],
    verified: true,
  },
  "school.klas": {
    claim: "Ies Cohen was een van de leerlingen. Hij overleefde de oorlog. Later schreef hij: ‘Ik gedenk hier mijn klasgenootjes Helga Kahlenberg, Johnny Beek en Mirjam en Mozes Schenkolewski.’",
    source: `${STENEN}, waar Ies Cohen wordt aangehaald; ${FOTO} (met Helga en Moses); ${COLLEM} (over Mirjam en Moses)`,
    refs: ["metaheerhuis.2016", "joodsmonument.school", "kaart.collem"],
    todo: "zijn herinneringen zelf lezen, ‘De oorlogsjaren van Ies Cohen’. Deze zin kennen we van de website van het Metaheerhuis",
    verified: false,
  },
  "school.kinderen": {
    claim: "Helga, John, Mirjam en Moses zijn vermoord, in Auschwitz en Sobibor. Helga en John waren tien, Mirjam was negen en Moses acht.",
    source: `Joods Monument, pagina’s van de vier kinderen; ${LIJST}`,
    refs: ["joodsmonument.helga", "joodsmonument.john", "joodsmonument.mirjam", "joodsmonument.moses", "gouda4045.lijst"],
    verified: true,
  },
  "carla.mieke": {
    claim: "Carla’s hartsvriendin was Mieke Steensma. Ze kenden elkaar van de padvindsters.",
    source: `${SCOUTS} (ze zaten in dezelfde groep); ${GESPREK}; ${STENEN}: ‘hartsvriendin’; Die Goude, Tidinge 2016 nr. 4 (Mieke leidde de padvindsters lange tijd)`,
    refs: ["scouting.carla", "philipskommando.mieke", "metaheerhuis.2016", "tidinge.bergen"],
    verified: true,
  },
  "carla.onderduik": {
    claim: "In het najaar van 1942 dook Carla onder, met haar ouders en haar zus.",
    source: `${STENEN}; ${TOESPRAAK}; Joods Monument, ‘Over Jetje Carla Mogendorff’ (over Carla)`,
    refs: ["metaheerhuis.2016", "nmkv.toespraak", "joodsmonument.carla"],
    verified: true,
  },
  "mieke.belofte": {
    claim: "Carla’s vader vroeg aan Mieke: ‘Je laat ons toch niet in de steek?’",
    source: `${GESPREK}; ${TOESPRAAK}; Die Goude, Nieuwsbrief 145, noemt de belofte`,
    refs: ["philipskommando.mieke", "nmkv.toespraak", "nieuwsbrief145.steensma"],
    todo: NAAST_MIEKE,
    verified: false,
  },
  "carla.gezocht": {
    claim: "De politie van Gouda liet Carla opsporen.",
    source: `Joods Monument, ‘Over Jetje Carla Mogendorff’ (het bericht staat in het Algemeen Politieblad van 1 oktober 1942); ${STENEN}`,
    refs: ["joodsmonument.carla", "metaheerhuis.2016"],
    verified: true,
  },
  "mieke.bonnen": {
    claim: "Mieke zorgde voor voedselbonnen voor het gezin, dat in Amsterdam zat.",
    source: `${STENEN}, naar historicus Hans Suijs; ${GESPREK}`,
    refs: ["metaheerhuis.2016", "philipskommando.mieke"],
    verified: true,
  },
  "mieke.trein": {
    claim: "Een paar keer bracht Mieke zelf spullen naar Amsterdam, met de trein. Zeep, bijvoorbeeld, en tandpasta.",
    source: `${GESPREK}; ${TOESPRAAK}`,
    refs: ["philipskommando.mieke", "nmkv.toespraak"],
    todo: NAAST_MIEKE,
    verified: false,
  },
  "mieke.gepakt": {
    claim: "Mieke werd opgepakt, omdat ze Carla en haar familie hielp.",
    source: `${STENEN}, naar historicus Hans Suijs; ${GESPREK}; ${PANEEL}`,
    refs: ["metaheerhuis.2016", "philipskommando.mieke", "zogouds.infopanelen"],
    verified: true,
  },
  "mieke.tas": {
    claim: "In juli 1943 was Mieke negentien, en werkte ze in een apotheek. Daar werd ze opgehaald. In haar tas zaten verboden krantjes. De apothekeres verstopte ze in een kist met Goudse Glazen, onder het stro.",
    source: GESPREK,
    refs: ["philipskommando.mieke"],
    todo: "een bron naast Mieke zelf. M.J. van Dam schreef op waar de kisten met de glazen stonden, en de apotheek staat er niet bij",
    verified: false,
  },
  "mieke.maleis": {
    claim: "Drie dagen lang werd Mieke verhoord. Ook haar moeder werd opgesloten. Na elk verhoor zong Mieke wat ze had gezegd, in het Maleis. Dat kenden ze allebei uit Nederlands-Indië. Zo kon haar moeder hetzelfde vertellen.",
    source: `${GESPREK}; ${TOESPRAAK} (over het verhoor)`,
    refs: ["philipskommando.mieke", "nmkv.toespraak"],
    todo: NAAST_MIEKE,
    verified: false,
  },
  "mieke.kampen": {
    claim: "Mieke kwam in verschillende concentratiekampen terecht. Ze overleefde.",
    source: `${STENEN}, naar historicus Hans Suijs; ${PANEEL}; L. van Eerdt, ‘Herinneren met een boodschap’ (Erasmus Universiteit, 2009): Vught, Ravensbrück, Reichenbach en andere kampen`,
    refs: ["metaheerhuis.2016", "zogouds.infopanelen", "eur.eerdt"],
    verified: true,
  },
  "mieke.straat": {
    claim: "In Gouda is nu een straat naar Mieke genoemd: de Mieke Steensmastraat.",
    source: `Gemeenteblad van Gouda 2022, nr. 494120; ${PANEEL}; Die Goude, Nieuwsbrief 145`,
    refs: ["gemeenteblad.steensma", "zogouds.infopanelen", "nieuwsbrief145.steensma"],
    verified: true,
  },
  "carla.auschwitz": {
    claim: "Carla werd opgepakt en naar Auschwitz gebracht.",
    source: `${STENEN} (in mei 1944, via Westerbork); ${GESPREK}`,
    refs: ["metaheerhuis.2016", "philipskommando.mieke"],
    verified: true,
  },
  "carla.dood": {
    claim: "Carla kwam om in 1944. Ze was 23.",
    source: `Joods Monument, ‘Jetje Carla Mogendorff’; ${STENEN}; Joods Erfgoed Rotterdam, ‘Gouda’; ${LIJST}`,
    refs: ["joodsmonument.jetje", "metaheerhuis.2016", "joodserfgoed", "gouda4045.lijst"],
    verified: true,
  },
  "carla.familie": {
    claim: "Haar ouders en haar zus overleefden de oorlog.",
    source: `${STENEN}; Joods Erfgoed Rotterdam, ‘Gouda’`,
    refs: ["metaheerhuis.2016", "joodserfgoed"],
    verified: true,
  },
  "dieckhoff.huis": {
    claim: "Margarete Dieckhoff had een naaiatelier in Duitsland. Ze vluchtte, en kwam in Gouda werken bij het gezin van Carla.",
    source: STENEN,
    refs: ["metaheerhuis.2016"],
    todo: "een tweede bron naast het onderzoek voor de struikelstenen. Haar naam en haar dood staan wel in twee bronnen",
    verified: false,
  },
  "dieckhoff.dood": {
    claim: "Margarete werd in Auschwitz vermoord. Ze was 38.",
    source: `${STENEN}; ${LIJST}`,
    refs: ["metaheerhuis.2016", "gouda4045.lijst"],
    verified: true,
  },
  "stenen.carla": {
    claim: "Zulke stenen liggen echt in Gouda. Die van Carla ligt in de Van Swietenstraat, voor het huis waar ze woonde.",
    source: `${STENEN}; Joods Monument, een foto van de steen en ‘Van Swietenstraat 3, Gouda’; ${SCOUTS}`,
    refs: ["metaheerhuis.2016", "joodsmonument.steen", "scouting.carla"],
    verified: true,
  },
} satisfies Record<string, Fact>;
