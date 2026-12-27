/**
 * Zijsporen: short side stories at places in the centre of Gouda, each with a small paper
 * puzzle instead of a 3D game. They sit beside the five evenings, set no choices and are never
 * required. Fiction (people, notes, coupons) is labelled as such; facts live in `sources.ts`.
 * Ids 11..17 (the recovery code stores them as bits, see `game/save.ts`). 16 and 17 belong to
 * "Gewoon leven" (`gewoon.ts`): everyday life, not resistance, victims or collaborators.
 */
import { yearPos, type Chapter } from "./chapters";
import { ARCHIVE, shown } from "./archive";
import { SCHOOL_NAMES } from "./names";

export const SIDES: Chapter[] = [
  {
    id: 11,
    title: "Veertig Jongens in het Weeshuis",
    date: "APRIL 1939",
    dateShort: "april 1939",
    time: "ochtend",
    timeline: yearPos(1939, 4),
    place: "Het Weeshuis",
    placeHint: "Spieringstraat 1, de poort",
    coords: { lat: 52.010531, lng: 4.713342 },
    map: { x: 73.9, y: 46.5 },
    teaser: "Een jaar voor de oorlog. Er komen bedden binnen, en jongens die geen Nederlands spreken.",
    status: "playable",
    task: "puzzle",
    side: { after: 0 },
    pages: [
      {
        kind: "scene",
        image: "/img/scenes/weeshuis.webp",
        lines: [
          "April 1939, een jaar voor de oorlog. In de Spieringstraat staan ijzeren bedden op de stoep.",
          "Je draagt dekens naar binnen. Op de binnenplaats wachten jongens met een koffer, sommigen niet ouder dan tien.",
        ],
      },
      {
        kind: "scene",
        image: "/img/weeshuis/binnenplaats.webp",
        lines: ["Ze staan stil, ieder bij zijn koffer. Langs de lange muur met de rode luiken knoppen de takken van de linde, alsof er niets aan de hand is."],
        quote: "‘Wie Duits kan, mag tolk zijn. Wie het niet kan, leert het vandaag.’",
      },
      {
        kind: "then-now",
        image: "/img/scenes/weeshuis.webp",
        intro: "Sleep de schuif. Links het weeshuis van toen, rechts het gebouw van nu.",
        then: { label: "ARCHIEFFOTO · poort van het weeshuis, ca. 1939", credit: "Rechten aanvragen: Streekarchief Midden-Holland" },
        now: { label: "FOTO VAN NU · zelfde standpunt", credit: "Zelf maken bij veldbezoek" },
        anchor: "Op locatie: boven de poort staan twee weeskinderen met het wapen van Gouda, en een jaartal. Vergelijk de echte poort met de tekening: wat is er anders?",
      },
      {
        kind: "task",
        image: "/img/weeshuis/schrift.webp",
        title: "Een schrift met twee talen",
        brief:
          "Max, een van de jongens, schrijft woorden in een schrift: links Duits, rechts Nederlands. Help hem eerst met de woorden. Daarna help je het huis in te richten, maand na maand, tot december.",
        cta: "Pak het schrift",
      },
    ],
    puzzle: {
      kind: "rooms",
      doneImage: { src: "/img/weeshuis/afscheid.webp", alt: "Jongens met koffers lopen door de poort de straat op; een vrouw zwaait" },
      title: "Het huis vult zich",
      intro: "Elke maand een kamer: de slaapzaal, de keuken, de klas. Tik op een naam en dan op een plek. Elke regel zegt zelf of hij klopt.",
      done: "December 1939. De opvang gaat dicht; de jongens gaan naar tehuizen in Amsterdam. Max schrijft nog één brief: ‘Wir gehen nach Amsterdam. Het schrift neem ik mee.’",
    },
    warmup: {
      kind: "words",
      image: "/img/weeshuis/schrift.webp",
      intro: "Tik een Duits woord en daarna het Nederlandse woord dat erbij hoort.",
      pairs: [
        ["Brot", "brood"],
        ["Bett", "bed"],
        ["Freund", "vriend"],
        ["Heimweh", "heimwee"],
        ["Schule", "school"],
        ["danke", "dank je"],
      ],
      done: "Onder de laatste regel schrijft Max nog één woord, in het Nederlands: ‘thuis?’ Met een vraagteken. Dan roept de directrice: er moeten bedden worden verdeeld.",
    },
    mirror: {
      edition: "Zijspoor",
      dateline: "GOUDA · APRIL 1939",
      story: () => ({
        headline: "Bedden het weeshuis in; Max leert ‘brood’ en ‘vriend’",
        body: "Je droeg dekens tot je armen trilden. Max wees naar alles wat hij zag en vroeg hoe het heette. Tegen de avond zei hij ‘dank je’ zonder accent, en lachte er zelf om.",
      }),
      scan: { label: "SCAN · vluchtelingenkinderen in het Goudse weeshuis, 1939", credit: "Bron volgt: Streekarchief Midden-Holland" },
      notice: {
        title: "Max",
        fact: "weeshuis.overleefden",
        body: "Max is verzonnen. De kinderen in het weeshuis niet.",
      },
      reward: "Het schrift met twee talen",
    },
  },
  {
    id: 12,
    title: "De Burgemeester Zegt Nee",
    date: "JUNI 1940",
    dateShort: "juni 1940",
    time: "middag",
    timeline: yearPos(1940, 6),
    place: "Het Stadhuis",
    placeHint: "Markt 1, bij de stoep",
    coords: { lat: 52.01167, lng: 4.71056 },
    map: { x: 53.6, y: 39.9 },
    teaser: "In het stadhuis wordt gefluisterd: de burgemeester heeft nee gezegd. En nu?",
    status: "playable",
    task: "puzzle",
    side: { after: 1 },
    pages: [
      {
        kind: "scene",
        image: "/img/scenes/stadhuis.webp",
        lines: [
          "Juni 1940. In het stadhuis wordt gefluisterd: de burgemeester heeft nee gezegd tegen de bezetter. Iedereen wacht af wat er nu gebeurt.",
          "De bode trekt je aan je mouw, het portaal in. Hij heeft een bekendmaking die vandaag nog op de deur moet.",
        ],
        quote: "‘Lees hem goed, {jongen|meisje}. Niet alleen wat er staat.’",
      },
      {
        kind: "then-now",
        image: "/img/scenes/stadhuis.webp",
        intro: "Sleep de schuif. Links het stadhuis in 1940, rechts het stadhuis van nu.",
        then: { label: "ARCHIEFFOTO · stadhuis van Gouda, 1940", credit: "Rechten aanvragen: Streekarchief Midden-Holland", image: shown(ARCHIVE.stadhuisTrap) },
        now: { label: "FOTO VAN NU · zelfde standpunt", credit: "Zelf maken bij veldbezoek" },
        anchor: "Op locatie: loop om het stadhuis heen. Aan de westkant, onder Sint-Joris, hangen twee panelen met de namen van de Gouwenaars die in de oorlog zijn omgekomen. Lees er een paar.",
      },
      {
        kind: "task",
        image: "/img/scenes/stadhuis.webp",
        title: "Een bekendmaking met een geheim",
        brief: "De bode heeft iets in de tekst verstopt, voor wie goed kijkt. Vind zijn boodschap. Daarna neem je zijn plaats aan het bureau in, de week voordat ze de burgemeester komen halen.",
        cta: "Lees de bekendmaking",
      },
    ],
    puzzle: {
      kind: "bureau",
      title: "Op het bureau",
      intro: "Elke dag komt er een bevel van de bezetter. Wie traag is en fouten vindt, wint tijd voor de stad.",
      done: "Het bureau is leeg. Buiten op de Markt staat een auto met draaiende motor.",
    },
    warmup: {
      kind: "acrostic",
      intro: "Een nagemaakte bekendmaking: de tekst is voor dit spel verzonnen. Wat zegt de bode tegen de stad?",
      heading: "BEKENDMAKING · VERDUISTERING",
      lines: [
        "Het is verboden na zonsondergang licht naar buiten te laten vallen.",
        "Openbare lantaarns blijven tot nader order gedoofd.",
        "Uitzonderingen gelden alleen voor artsen en vroedvrouwen.",
        "Deuren en ramen worden afgedekt met zwart papier of dekens.",
        "Met de fiets rijdt men na donker met een afgedekte lamp.",
        "Overtreding wordt gestraft met een geldboete of hechtenis.",
        "Een ieder wordt verzocht deze bepalingen stipt na te leven.",
        "Doet allen uw plicht.",
      ],
      signed: "Gouda, juni 1940",
      answer: "HOUD MOED",
      hint: "Kijk niet naar de zinnen, maar naar hoe ze beginnen.",
      done: "Je hangt de bekendmaking op de deur. Wie hem van boven naar beneden leest, ziet het staan. ‘Kom morgen terug,’ zegt de bode. ‘Dan leer ik je mijn vak: traag zijn.’",
    },
    mirror: {
      edition: "Zijspoor",
      dateline: "GOUDA · JUNI 1940",
      story: (flags) =>
        flags["side12.bode"] === "weg"
          ? {
              headline: "Bode overgeplaatst; bevelen liepen dagen vertraging op",
              body: "Je hebt de Ortskommandant een week lang laten wachten, en dat heeft hij gemerkt. Op maandag zit er een nieuwe bode aan het bureau, een die snel tekent. Jij telt bonkaarten bij de distributie.",
            }
          : flags["side12.bode"] === "lijstje"
            ? {
                headline: "Trage bode mag blijven; ‘maar we kijken mee’",
                body: "Een sergeant kwam twee keer langs om naar je bureau te kijken. Je glimlachte en zocht een pen. Op de deur hangt nog steeds de bekendmaking, en wie hem van boven naar beneden leest, ziet het staan.",
              }
            : {
                headline: "Bekendmaking op de deur; op het stadhuis gaat alles heel traag",
                body: "Een bevel met een datum die niet bestaat, een adres dat niet klopt: het stadhuis stuurde ze keurig terug. Niemand verdenkt de saaie bode. Op de deur staat ‘houd moed’, voor wie het ziet.",
              },
      scan: { label: "FOTO · werkkamer van de burgemeester, 1940", credit: "Bron volgt: Streekarchief Midden-Holland", image: shown(ARCHIVE.stadhuisWerkkamer) },
      notice: {
        title: "Wat hij zei",
        fact: "stadhuis.paratrooper",
        body: "De bode en zijn verstopte boodschap zijn verzonnen. Deze woorden niet.",
      },
      reward: "De bekendmaking van de bode (een afschrift)",
    },
  },
  {
    id: 13,
    title: "Een Ster Minder",
    date: "ZOMER 1943",
    dateShort: "zomer 1943",
    time: "avond",
    timeline: yearPos(1943, 7),
    place: "De Synagoge",
    placeHint: "Turfmarkt 23, bij de deur",
    coords: { lat: 52.01192, lng: 4.70819 },
    map: { x: 38.2, y: 40.9 },
    teaser: "Een gesloten deur aan de Turfmarkt. Hier valt niets op te lossen.",
    status: "playable",
    task: "puzzle",
    side: { after: 3 },
    pages: [
      {
        kind: "scene",
        image: "",
        lines: [
          "Zomer 1943. Aan de Turfmarkt zit de deur van de synagoge dicht.",
          "Niemand loopt er nog naar binnen. Wie langskomt, kijkt even, en loopt dan door.",
        ],
        quote: "Jij blijft staan.",
      },
      {
        kind: "then-now",
        image: "",
        intro: "Sleep de schuif. Links de synagoge van toen, rechts het gebouw van nu.",
        then: { label: "ARCHIEFFOTO · synagoge aan de Turfmarkt, voor 1940", credit: "Rechten aanvragen: Streekarchief Midden-Holland" },
        now: { label: "FOTO VAN NU · de voormalige synagoge", credit: "Zelf maken bij veldbezoek", image: shown(ARCHIVE.synagoge) },
        anchor: "Op locatie: kijk naar de deur. Tel de sterren in het wapen van Gouda.",
      },
      {
        kind: "task",
        image: "",
        title: "Het wapen van Gouda",
        brief: "Dit zijspoor heeft geen opdracht en geen goed of fout. Kijk naar het wapen van de stad.",
        cta: "Kijk naar het wapen",
      },
    ],
    puzzle: {
      kind: "stars",
      intro: "Het wapen van Gouda heeft zes sterren. Raak ze een voor een aan.",
      done: "Een ster laat los. Zo ziet het wapen eruit op de deur van de synagoge, sinds 1997.",
    },
    memorial: {
      title: "Turfmarkt 23",
      lead: "Hier kwam de Joodse gemeente van Gouda samen. Na de oorlog was er bijna niemand meer om terug te komen.",
      facts: ["synagoge.building", "synagoge.war", "synagoge.thora", "synagoge.after", "synagoge.plaque", "synagoge.prins"],
      photo: { label: "FOTO · de plaquette op de deur", credit: "Zelf maken bij veldbezoek, of rechten aanvragen", image: shown(ARCHIVE.plaquette) },
      stories: [
        { title: "Het Joodse schooltje", paras: [["school.joods", "school.tuin", "carla.juf"], ["school.moses"]] },
        {
          title: "Twee vriendinnen",
          paras: [
            ["carla.mieke", "waag.padvindsters"],
            ["carla.onderduik", "mieke.afscheid", "carla.gezocht", "mieke.hulp"],
          ],
        },
        {
          title: "Hoe het afliep",
          paras: [
            ["mieke.gepakt", "mieke.kampen", "mieke.straat"],
            ["carla.dood", "carla.familie", "dieckhoff.huis", "dieckhoff.dood"],
          ],
        },
      ],
      names: SCHOOL_NAMES,
      namesFact: "stenen.gouda",
      namesNote: "De namen van alle vermoorde Joodse Gouwenaars staan op de panelen aan het stadhuis, in het Metaheerhuis aan de Oosthaven en in het Joods Monument.",
    },
  },
  {
    id: 14,
    title: "Hemels Gewoon",
    date: "MAART 1945",
    dateShort: "maart 1945",
    time: "ochtend",
    timeline: yearPos(1945, 3),
    place: "De Markt",
    placeHint: "Op de Markt",
    coords: { lat: 52.0121, lng: 4.7101 },
    map: { x: 47.5, y: 32.5 },
    teaser: "Aan het eind van de hongerwinter staat er een rij op de Markt. Er is wit brood, zeggen ze. Echt wit.",
    status: "playable",
    task: "puzzle",
    side: { after: 5 },
    pages: [
      {
        kind: "scene",
        image: "/img/scenes/markt.webp",
        lines: [
          "Maart 1945. De winter is bijna voorbij, de honger nog lang niet. Op de Markt staat een lange rij, stil en mager.",
          "Je moeder heeft je de bonkaart meegegeven. ‘Niet kwijtraken. En niet de verkeerde bon.’ Dan wenkt de winkelier je: hij komt handen tekort.",
        ],
        quote: "‘Jij kunt lezen en tellen. Kom achter de toonbank, dan ben jij straks als laatste aan de beurt.’",
      },
      {
        kind: "then-now",
        image: "/img/scenes/markt.webp",
        intro: "Sleep de schuif. Links de Markt in 1945, rechts de Markt van nu.",
        then: { label: "ARCHIEFFOTO · uitdeling van Zweeds wittebrood, Gouda 1945", credit: "Rechten aanvragen: Streekarchief Midden-Holland" },
        now: { label: "FOTO VAN NU · zelfde standpunt", credit: "Zelf maken bij veldbezoek" },
        anchor: "Op locatie: zoek op de Markt de plek waar je de Waag, het stadhuis en De Zalm tegelijk ziet. Albert Heijn aan de Markt deelde er brood uit. In welk pand dat was, zoeken we nog uit.",
      },
      {
        kind: "task",
        image: "/img/scenes/markt.webp",
        title: "Achter de toonbank",
        brief:
          "Vijf klanten, één mand brood. Knip alleen de bonnen die op het bord staan, weeg de margarine af en geef het brood mee. Wat je weggeeft zonder bon, is er niet meer als jij aan de beurt bent.",
        cta: "Ga achter de toonbank",
      },
    ],
    puzzle: {
      kind: "toonbank",
      title: "Achter de toonbank",
      intro: "De klanten, hun kaarten en de bonnummers zijn voor dit spel verzonnen. Het brood niet.",
      done: "De winkel gaat dicht. Buiten is het plein leeg, op een paar kruimels na.",
    },
    mirror: {
      edition: "Zijspoor",
      dateline: "GOUDA · MAART 1945",
      story: (flags) =>
        flags["side14.brood"] === "kok"
          ? {
              headline: "Hulpje geeft brood weg op verlopen bon",
              body: "Je kwam met lege handen thuis. Je moeder vroeg niets; ze had het al gehoord, van de buurvrouw van mevrouw Kok. Die avond at je de laatste aardappels. Drie straten verder at een kind met koorts wit brood.",
            }
          : flags["side14.brood"] === "leeg"
            ? {
                headline: "Mand leeg voor de rij op is",
                body: "Eén brood te veel over de toonbank, en het was het jouwe. Je liep met de lege bonkaart terug naar huis. ‘Volgende week,’ zei je moeder. Ze zei het alsof ze het geloofde.",
              }
            : {
                headline: "Bonkaart klopt; wit brood mee naar huis",
                body: "Je liep langzaam terug, met het brood onder je jas zodat het warm bleef. Thuis sneed je moeder het in dunne plakken, zo dun als het kon. Niemand zei iets tot alles op was.",
              },
      scan: { label: "SCAN · personeel van Albert Heijn aan de Markt deelt Zweeds brood uit, 1945", credit: "Bron volgt: Streekarchief Midden-Holland" },
      notice: {
        title: "Hoe het smaakte",
        fact: "brood.gouka",
        body: "Jij en je moeder zijn verzonnen. Deze jongen niet.",
      },
      reward: "Een bonkaart met een gat erin",
    },
  },
  {
    id: 15,
    title: "Twee borden kwark",
    date: "WINTER 1944–1945",
    dateShort: "winter 1944–45",
    time: "middag",
    timeline: yearPos(1945, 2),
    place: "De Bonerafabriek",
    placeHint: "Aan de Lage Gouwe, voor de gevel met de klok",
    // to within some tens of metres: to be checked on location (see `sporen.ts`)
    coords: { lat: 52.0099, lng: 4.7075 },
    map: { x: 40, y: 62 },
    teaser: "De snoepfabriek staat stil. In de lege hal krijgen kinderen eten, als ze een kaartje hebben.",
    status: "playable",
    task: "puzzle",
    side: { after: 5 },
    pages: [
      {
        kind: "scene",
        image: "/img/scenes/bonera.webp",
        lines: [
          "Winter 1945. In de fabriek aan de Lage Gouwe draait geen machine meer: geen kolen, geen stroom, geen suiker. In de lege hal om de hoek staan tafels en banken.",
          "Je hebt een toegangskaartje. Zonder kaartje komt niemand binnen, en vandaag staat Dirk naast je.",
        ],
        quote: "‘Eén bord per kaartje. Niet vragen om meer.’",
      },
      {
        kind: "then-now",
        image: "/img/scenes/bonera.webp",
        intro: "Sleep de schuif. Links de Bonerafabriek van toen, rechts de gevel van nu.",
        then: { label: "ARCHIEFFOTO · de Bonerafabriek aan de Lage Gouwe", credit: "Rechten aanvragen: Streekarchief Midden-Holland" },
        now: { label: "FOTO VAN NU · zelfde standpunt", credit: "Zelf maken bij veldbezoek" },
        anchor: "Op locatie: zoek aan de Lage Gouwe de gevel met de klok en de keramieken letters. Loop dan om de hoek naar de Nieuwe Haven en kijk om je heen.",
      },
      {
        kind: "task",
        image: "/img/scenes/bonera.webp",
        title: "Het toegangskaartje",
        brief: "Bij de zijdeur wordt elk kaartje bekeken. Dirk heeft er geen, jij wel, en je weet wat er binnen op tafel staat. Bepaal wat je met je kaartje doet.",
        cta: "Naar de zijdeur",
      },
    ],
    puzzle: {
      kind: "kaartje",
      title: "Het toegangskaartje",
      intro: "Dirk, het kaartje en jouw keuze zijn verzonnen. De Kindervoeding, de zure kwark en het toegangskaartje niet.",
      done: "In de hal worden de banken tegen de muur geschoven. Buiten wordt het donker, en het vriest.",
    },
    mirror: {
      edition: "Zijspoor",
      dateline: "GOUDA · WINTER 1944–1945",
      story: (flags) =>
        flags["side15.kaartje"] === "gehouden"
          ? {
              headline: "{Jongen|Meisje} eet de kwark op; vriend wacht buiten",
              body: "Je at je bord leeg, langzaam, tot de bodem. Dirk stond nog op de stoep toen je naar buiten kwam. Onderweg naar huis moest je even blijven staan. Hij wachtte, en zei niets.",
            }
          : {
              headline: "{Jongen|Meisje} geeft kaartje weg; vriend eet, {hij|zij} niet",
              body: "Je gaf Dirk je kaartje en wachtte op de stoep. Hij at, en gaf het op straat weer terug. Jij hebt niets gegeten en liep met hem mee naar huis. Thuis zei je dat je geen trek had.",
            },
      scan: { label: "FOTO · de Bonerafabriek aan de Lage Gouwe, rond 1945", credit: "Bron volgt: Streekarchief Midden-Holland" },
      notice: {
        title: "Wat hij vertelde",
        fact: "bonera.kaartje",
        body: "Dirk en jouw keuze zijn verzonnen. Het toegangskaartje en het vriendje niet: een Gouwenaar vertelde dat hij ze als kind meemaakte.",
      },
      reward: "Een toegangskaartje voor de Kindervoeding (een afschrift)",
    },
  },
  {
    id: 16,
    title: "Zondag op het veld",
    date: "NAJAAR 1942",
    dateShort: "najaar 1942",
    time: "zaterdagmiddag",
    timeline: yearPos(1942, 10),
    place: "De Kleiweg",
    placeHint: "Halverwege de Kleiweg, de winkelstraat vanaf de singel",
    coords: { lat: 52.0137, lng: 4.7098 },
    map: { x: 31, y: 26 },
    teaser: "Morgen speelt de club. Maar de veter van de bal is geknapt, en leer is er niet meer.",
    status: "playable",
    task: "puzzle",
    side: { after: 2 },
    pages: [
      {
        kind: "scene",
        image: "/img/zijspoor/kleiweg.webp",
        lines: [
          "Najaar 1942. Er is oorlog, er gaat van alles op de bon, en morgen om twee uur speelt de club gewoon. Langs het hek staan elke week meer mensen.",
          "Maar de bal is oud. Gisteren knapte de leren veter waarmee hij dichtgeregen wordt, en een nieuwe bal is nergens te krijgen.",
        ],
        quote: "‘Zonder veter geen bal, en zonder bal geen zondag.’",
      },
      {
        kind: "task",
        image: "/img/zijspoor/kleiweg.webp",
        title: "Een veter voor de bal",
        brief: "In je zak zitten drie knikkers. De zadelmaker op de Kleiweg kan een veter snijden, maar niet voor niets. Ruil je een weg door de straat.",
        cta: "De Kleiweg op",
      },
    ],
    puzzle: {
      kind: "ruil",
      title: "Een veter voor de bal",
      intro: "De mensen en hun ruilwaar zijn verzonnen; dat leer schaars was en het voetbal doorging niet. Tik op iemand om te horen wat die wil.",
      done: "Zondag om twee uur ligt de bal op de middenstip, strak dichtgeregen. Langs het hek staan de mensen drie rijen dik.",
    },
    mirror: {
      edition: "Zijspoor",
      dateline: "GOUDA · NAJAAR 1942",
      story: () => ({
        headline: "Bal gered met leren veter; wedstrijd gaat door",
        body: "Met drie knikkers begon het, met een veter van de zadelmaker eindigde het. Zondag rolde de bal weer. Na afloop vroeg de keeper waar je die veter vandaan had. Je zei: ‘Van de Kleiweg.’",
      }),
      scan: { label: "FOTO · een voetbalwedstrijd in Gouda, jaren veertig", credit: "Bron volgt: Streekarchief Midden-Holland" },
      notice: {
        title: "Wat er niet meer was",
        fact: "voetbal.leer",
        body: "De zadelmaker, Henk en de ruil zijn verzonnen. Dat er geen leer meer was voor nieuwe schoenen en ballen niet.",
      },
      reward: "Een oude leren veter",
    },
  },
  {
    id: 17,
    title: "Zeilweek 1942",
    date: "ZOMER 1942",
    dateShort: "zomer 1942",
    time: "ochtend",
    timeline: yearPos(1942, 7),
    place: "De plassen",
    placeHint: "Buiten de stad, op de plassen bij Reeuwijk",
    // only roughly: where the 1942 races were sailed is still open (`zeil.plas`)
    coords: { lat: 52.031, lng: 4.733 },
    map: { x: 90, y: 17 },
    edge: "PLASSEN ↗",
    teaser: "Midden in de oorlog staat er een zeilweek op het programma. Jij mag mee in een kleine boot.",
    status: "playable",
    task: "puzzle",
    side: { after: 1 },
    pages: [
      {
        kind: "scene",
        image: "/img/zijspoor/plas.webp",
        lines: [
          "Zomer 1942. Op de steiger hangt een programma: de Goudse Zeilweek. Boten met witte zeilen liggen te dobberen, alsof er niets aan de hand is.",
          "De schipper van een kleine boot zoekt bemanning. ‘Jij hebt lichte handen. Kom maar.’",
        ],
        quote: "‘Recht tegen de wind in kan niemand. Dus ga je schuin, en dan weer andersom.’",
      },
      {
        kind: "task",
        image: "/img/zijspoor/roer.webp",
        title: "Rond de boeien",
        brief: "De wind komt van boven, van het noorden. Zeil om boei 1, dan om boei 2, en terug naar de start. Elke keer overstag kost vaart.",
        cta: "Naar de start",
      },
    ],
    puzzle: {
      kind: "zeil",
      title: "Rond de boeien",
      intro: "De wedstrijd en jouw boot zijn verzonnen; de programma’s van de zeilweek liggen echt in het archief. Tik op een vak naast de boot.",
      done: "Bij de finish klinkt een toeter. Op de steiger zegt iemand dat het net is alsof er geen oorlog is. Niemand antwoordt.",
    },
    mirror: {
      edition: "Zijspoor",
      dateline: "REEUWIJK · ZOMER 1942",
      story: () => ({
        headline: "Kleine boot rondt beide boeien; zeilweek gaat door",
        body: "Je zat met je voeten in het water en het zeil boven je hoofd. Bij boei 2 riep de schipper dat je goed had gekeken. ’s\u00a0Avonds fietste je terug naar de stad, met verbrande handen.",
      }),
      scan: { label: "PROGRAMMA · Goudse Zeilweek 1942", credit: "Streekarchief Midden-Holland, Collectie varia (0200), inv.nr. 307 · nog in te zien" },
      notice: {
        title: "Wat bewaard bleef",
        fact: "zeil.archief",
        body: "De schipper en de wedstrijd zijn verzonnen. De programma’s van de zeilweek niet. Maar niet elke bron noemt 1942: lees ze naast elkaar in de krant.",
      },
      reward: "Een programma van de zeilweek (een afschrift)",
    },
  },
];
