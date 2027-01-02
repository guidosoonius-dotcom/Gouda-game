import type { ChoiceId, Flags } from "@/game/choices";
import type { FactId } from "./sources";
import { ARCHIVE, shown } from "./archive";
import { OOSTHAVEN_NAMES, type Remembered } from "./names";

export type TaskKind = "packing" | "canal" | "rooftop" | "bicycle" | "ride" | "witness" | "puzzle";

/** The small paper puzzles of the side stories (zijsporen). All their contents are fiction. */
export type Puzzle =
  | { kind: "words"; intro: string; pairs: [string, string][]; done: string; /** Painted backdrop behind the exercise book. */ image?: string }
  | { kind: "acrostic"; intro: string; heading: string; lines: string[]; signed: string; answer: string; hint: string; done: string }
  | { kind: "stars"; intro: string; done: string }
  | { kind: "coupons"; intro: string; board: string[]; coupons: { id: string; label: string; ok: boolean; why?: string }[]; done: string }
  /** The messenger's desk at the town hall: a week of orders to stall (`game/bureau.ts`). */
  | { kind: "bureau"; title: string; intro: string; done: string }
  /** The rooms of the orphanage: a placement puzzle a month (`game/rooms.ts`). */
  | { kind: "rooms"; title: string; intro: string; done: string; /** Painted picture above the closing words. */ doneImage?: { src: string; alt: string } }
  /** Behind the counter at the Markt: coupons, margarine and bread for a queue (`game/toonbank.ts`). */
  | { kind: "toonbank"; title: string; intro: string; done: string }
  /** At the side door of the Kindervoeding: what do you do with your card? (`data/kaartje.ts`). */
  | { kind: "kaartje"; title: string; intro: string; done: string }
  /** A trading chain along the Kleiweg (side story 16, `game/ruil.ts`). */
  | { kind: "ruil"; title: string; intro: string; done: string }
  /** Sailing round two buoys against the wind (side story 17, `game/zeil.ts`). */
  | { kind: "zeil"; title: string; intro: string; done: string };

/** A real photograph with its rights: only images with a clear licence get in (see `data/archive.ts`). */
export interface ArchiveImage {
  /** Webp in `public/img/archive/`, made by `npm run archive`. */
  file: string;
  /** What the photograph shows, for screen readers. */
  alt: string;
  /** Who made it and where it is kept, as shown under the picture. */
  credit: string;
  /** "Nog na te gaan": supplied by the maker, rights being checked (said in the credit). */
  licence: "Publiek domein" | "CC BY-SA 4.0" | "Nog na te gaan";
  /** Page of the source (with the licence and the description). */
  source: string;
  /** CSS object-position for the crop in a wide block. */
  focus?: string;
}

export interface ArchiveSlot {
  /** What the licensed scan will show. Rendered by ArchivePlaceholder until `image` exists. */
  label: string;
  credit: string;
  image?: ArchiveImage;
}

export type DossierPage =
  /** `photo`: a real photograph instead of an illustration, shown with its credit. */
  | { kind: "scene"; image: string; lines: string[]; quote?: string; photo?: ArchiveImage }
  | { kind: "then-now"; image: string; intro: string; then: ArchiveSlot; now: ArchiveSlot; anchor: string }
  | { kind: "task"; image: string; title: string; brief: string; cta: string; photo?: ArchiveImage }
  | { kind: "dilemma"; image: string; lines: string[]; quote: string; choice: ChoiceId };

export interface MirrorStory {
  headline: string;
  body: string;
}

export interface Mirror {
  edition: string;
  dateline: string;
  /** Fiction: the player's own night, written from their flags. */
  story: (flags: Flags) => MirrorStory;
  /** The articles ("Wat echt gebeurde") live in `newspapers.ts`, by chapter id. */
  scan: ArchiveSlot;
  notice: { title: string; fact: FactId; body: string };
  reward: string;
}

/** A place of remembrance instead of a newspaper: no fiction headline, no stamp, no reward. */
export interface Memorial {
  title: string;
  lead: string;
  facts: FactId[];
  photo: ArchiveSlot;
  /** From the place to the people who belonged there: short true stories, each under its own heading, in paragraphs. */
  stories?: { title: string; paras: FactId[][] }[];
  /** Real people, shown only once their names are in two sources (`names.ts`); until then the stones stay blank. */
  names: Remembered[];
  /** Who they were, from the register: one tap from the lists the names come from. */
  namesFact?: FactId;
  /** Where to find the names of all the others. */
  namesNote?: string;
}

/** Everything a memorial page claims, in reading order: the place, the people, the stones. */
export const memorialFacts = (m: Memorial): FactId[] => [...m.facts, ...(m.stories ?? []).flatMap((s) => s.paras.flat()), ...(m.namesFact ? [m.namesFact] : [])];

export interface Witness {
  /** Quiet moments, read one by one. Fiction, and labelled as such. */
  moments: { lines: string[]; quote?: string }[];
}

export interface Chapter {
  id: number;
  title: string;
  /** e.g. "14 MEI 1940" */
  date: string;
  /** Typed on the index card, e.g. "14 mei 1940". */
  dateShort: string;
  time: string;
  /** 0..1 on the timeline of the war years (`yearPos`). */
  timeline: number;
  place: string;
  placeHint: string;
  coords: { lat: number; lng: number };
  /** Position on the Blaeu map image, in percent, from `coords` (georeferenced on the town hall and the Sint-Jan). */
  map: { x: number; y: number };
  /** The railway station did not exist in 1649: shown as an edge marker. */
  offMap?: boolean;
  /** Outside the old town: a side mark at the map's edge with this label, and no stop on the city walk. */
  edge?: string;
  /** Not a stop on the city walk yet: the exact address still has to be checked (why, in words). */
  offWalk?: string;
  teaser: string;
  status: "playable" | "soon";
  task: TaskKind;
  pages: DossierPage[];
  /** A dilemma that comes up in the middle of the task instead of on a dossier page. */
  taskChoice?: ChoiceId;
  mirror?: Mirror;
  witness?: Witness;
  memorial?: Memorial;
  /** A side story (zijspoor): opens once main chapter `after` is done (0: from the start). */
  side?: { after: number };
  puzzle?: Puzzle;
  /** A short paper puzzle played before `puzzle`, as a way in. */
  warmup?: Puzzle;
}

/** The years on the timeline under the map: the first side story is in April 1939, the epilogue in May 1945. */
export const TIMELINE_YEARS = [1939, 1940, 1941, 1942, 1943, 1944, 1945];
export const yearPos = (year: number, month: number) => (year - TIMELINE_YEARS[0] + (month - 1) / 12) / TIMELINE_YEARS.length;

export const CHAPTERS: Chapter[] = [
  {
    id: 1,
    title: "De Kisten van Sint-Jan",
    date: "14 MEI 1940",
    dateShort: "14 mei 1940",
    time: "16:40 uur",
    timeline: yearPos(1940, 5),
    place: "Sint-Janskerk",
    placeHint: "Zuidzijde, Achter de Kerk",
    coords: { lat: 52.01083, lng: 4.71139 },
    map: { x: 60.9, y: 46.5 },
    teaser: "De grond trilt. De kisten moeten weg, en buiten wacht iemand op een antwoord.",
    status: "playable",
    task: "packing",
    pages: [
      {
        kind: "scene",
        image: "/img/scenes/kisten.webp",
        lines: [
          "Dinsdagmiddag, de vijfde dag van de oorlog. In de lege Sint-Jan hoor je je eigen voetstappen.",
          "De ramen zijn er al maanden uit. Vandaag moeten de kisten opnieuw dicht, voordat ze verder weg gaan.",
        ],
        quote: "‘Handen uit de mouwen, koerier. Glas wacht op niemand.’",
      },
      {
        kind: "then-now",
        image: "/img/scenes/kisten.webp",
        intro: "Sleep de schuif. Links de kerk zonder glazen, rechts de kerk van nu.",
        then: {
          label: "ARCHIEFFOTO · koor van de Sint-Jan zonder glazen",
          credit: "Rechten aanvragen: Streekarchief Midden-Holland",
        },
        now: { label: "FOTO VAN NU · zelfde standpunt", credit: "Zelf maken bij veldbezoek" },
        anchor: "Op locatie: zoek in de kerk het anker van dit hoofdstuk [te bepalen bij veldbezoek].",
      },
      {
        kind: "task",
        image: "/img/scenes/kisten.webp",
        title: "Pak de panelen opnieuw in",
        brief:
          "Elke kist moet tot de rand gevuld. Glas dat kan schuiven, breekt. Sleep de panelen in het stro; tik op een paneel om het te draaien.",
        cta: "Aan het werk",
      },
      {
        kind: "dilemma",
        image: "/img/scenes/student.webp",
        lines: [
          "Buiten, bij de kerkmuur, staat een student met zijn fiets. Hij wil naar de kust, vannacht nog.",
          "Voor de pont heeft hij een doorgangsbewijs nodig. Jullie hebben er één, voor het transport van de kisten.",
        ],
        quote: "‘Ik vraag het maar één keer. Daarna ben ik weg.’",
        choice: "ch1.pass",
      },
    ],
    mirror: {
      edition: "No. 1",
      dateline: "GOUDA · 14 MEI 1940",
      story: (flags) => {
        const helped = flags["ch1.task"] === "willem";
        const gave = flags["ch1.pass"] === "student";
        return {
          headline: gave
            ? "Kisten dicht voor donker; student vertrekt met kerkpapier"
            : "Kisten dicht, papieren compleet; student rijdt weg zonder bewijs",
          body:
            (helped
              ? "Bij de laatste kist nam Willem het van je over: de vloer trilde te hard. "
              : "Je pakte de laatste panelen zelf in, tot er geen strohalm meer bij kon. ") +
            (gave
              ? "Het reservebewijs verdween in de binnenzak van een jongen op een fiets. Willem zei er niets van."
              : "Het doorgangsbewijs bleef bij de kisten. De student knikte en reed de steeg uit. Je hebt nooit gehoord of hij de kust haalde."),
        };
      },
      scan: {
        label: "FOTO · uitneming van de glazen uit de Sint-Jan",
        credit: "Bron volgt: Streekarchief Midden-Holland, inv.nr.",
        image: shown(ARCHIVE.glazenUitgenomen),
      },
      notice: {
        title: "En de student?",
        fact: "vroman.flight",
        body: "De student in jouw verhaal is verzonnen. Deze dichter niet. Ook de kisten die op 14 mei 1940 nog dicht moesten, zijn verzonnen: het uithalen van de ramen begon al in 1939.",
      },
      reward: "De eerste editie van De Koerier, en een keuze die je nog terugziet",
    },
  },
  {
    id: 2,
    title: "Drukinkt in het Donker",
    date: "NOVEMBER 1942",
    dateShort: "nov. 1942",
    time: "19:52 uur",
    timeline: yearPos(1942, 11),
    place: "De Waag",
    placeHint: "Achterzijde, aan de Markt",
    coords: { lat: 52.01222, lng: 4.71111 },
    map: { x: 55.7, y: 34.1 },
    teaser: "Acht minuten voor spertijd. De straten zijn afgezet, de daken niet.",
    status: "playable",
    task: "rooftop",
    pages: [
      {
        kind: "scene",
        image: "/img/scenes/daken.webp",
        lines: [
          "November, acht minuten voor spertijd. Na de aanslag van vorige week is die vervroegd naar acht uur, en de Peperstraat is afgezet: aan beide einden staat een post.",
          "Drukker Hendrik weet van niets. Zijn pers draait nog.",
        ],
        quote: "‘Over de daken dan. Een andere weg is er niet.’",
      },
      {
        kind: "dilemma",
        image: "/img/scenes/daken.webp",
        lines: [
          "Op de zolder achter de Waag wacht Kees, de zoon van de drukker. Veertien jaar, zijn jas al aan.",
          "Hij kent hier elke dakgoot. Hij is ook de enige zoon die Hendrik heeft.",
        ],
        quote: "‘Laat mij mee. Twee paar ogen zien meer dan één.’",
        choice: "ch2.kees",
      },
      {
        kind: "task",
        image: "/img/scenes/daken.webp",
        title: "Over de daken naar de drukkerij",
        brief:
          "Over de nok gaat het snel, maar daar zien ze je. Eronder is het donker, en liggen de pannen los. Wie rent, wordt gehoord. Om acht uur slaat de klok: dan moet Hendrik het weten.",
        cta: "Het dak op",
      },
    ],
    mirror: {
      edition: "No. 2",
      dateline: "GOUDA · NOVEMBER 1942",
      story: (flags) => {
        const kees = flags["ch2.kees"] === "mee";
        const run = flags["ch2.task"];
        return {
          headline:
            run === "telaat"
              ? "Controle in de Peperstraat; drukker ontkomt op het nippertje"
              : run === "gezien"
                ? "Fluitsignaal boven de Markt, maar de pers staat op tijd stil"
                : "Koerier ongezien over de daken; drukkerij gewaarschuwd",
          body:
            (run === "telaat"
              ? "Aan de voorkant ging de bel al toen je bij de achterdeur aankwam. Hendrik kon alleen nog het zetsel in de kachel gooien. "
              : run === "gezien"
                ? "Iemand heeft een schim op het dak gezien. Toen de controle kwam, lag het lood al onder de vloer. "
                : "Niemand keek omhoog. Toen de controle aanbelde, stond de pers stil en rook het naar soep. ") +
            (kees
              ? "Kees wees je elke losse pan. Zijn vader zei niets, en legde een hand in zijn nek."
              : "Je ging alleen. Kees zat thuis bij het raam en heeft je niet gegroet."),
        };
      },
      scan: {
        label: "SCAN · illegale uitgave uit Gouda",
        credit: "Bron volgt: Streekarchief Midden-Holland, inv.nr.",
      },
      notice: {
        title: "Acht uur",
        fact: "curfew.hours",
        body: "Hendrik, Kees en de aanslag van vorige week zijn verzonnen. Of de spertijd in Gouda in 1942 voor iedereen al om acht uur begon, weten we niet. Wie er in Gouda echt in het geheim drukten, lees je in deze krant.",
      },
      reward: "De tweede editie van De Koerier",
    },
  },
  {
    id: 3,
    title: "Stille Getuigen aan de Oosthaven",
    date: "VOORJAAR 1943",
    dateShort: "voorjaar 1943",
    time: "avond",
    timeline: yearPos(1943, 4),
    place: "Oosthaven 31",
    placeHint: "Bij de stenen voor de deur",
    coords: { lat: 52.009053, lng: 4.712419 },
    map: { x: 71.7, y: 61.4 },
    teaser: "Hier valt niets te winnen. Hier wordt herinnerd.",
    status: "playable",
    task: "witness",
    pages: [
      {
        kind: "scene",
        image: "",
        // the only picture in this chapter: the place itself, on a real postcard (no illustrations here)
        photo: shown(ARCHIVE.oosthaven),
        lines: [
          "Voorjaar 1943, tegen de avond. Johanna vraagt of je meeloopt naar de Oosthaven.",
          "Ze draagt een tas met brood en zegt onderweg bijna niets.",
        ],
        quote: "‘Je hoeft niets te doen. Alleen kijken, en het onthouden.’",
      },
      {
        kind: "then-now",
        image: "",
        intro: "Sleep de schuif. Links het huis zoals het toen was, rechts het huis van nu.",
        then: { label: "ARCHIEFFOTO · Oosthaven 31, ca. 1940", credit: "Rechten aanvragen: Streekarchief Midden-Holland" },
        now: { label: "FOTO VAN NU · zelfde standpunt", credit: "Zelf maken bij veldbezoek" },
        anchor: "Op locatie: voor de deur liggen de Stolpersteine. Lees de namen voordat je verdergaat.",
      },
      {
        kind: "task",
        image: "",
        // the same postcard stays on: the player stands still in front of it
        photo: shown(ARCHIVE.oosthaven),
        title: "Blijf even staan",
        brief: "Dit hoofdstuk heeft geen opdracht, geen klok en geen goed of fout. Je loopt met Johanna mee naar binnen. Meer niet.",
        cta: "Ga mee naar binnen",
      },
    ],
    witness: {
      moments: [
        {
          lines: [
            "Binnen ruikt het naar gekookte melk en boenwas. In de gang staan stoelen tegen de muur.",
            "Op elke stoel zit iemand te wachten, al weet niemand waarop.",
          ],
        },
        {
          lines: ["Johanna deelt het brood uit. Ze noemt iedereen bij de naam.", "Een vrouw vraagt of het al lente is."],
          quote: "‘Bijna,’ zegt Johanna.",
        },
        {
          lines: ["Een oude man wenkt je. Hij houdt een envelop vast met twee handen, alsof die zwaar is."],
          quote: "‘Voor mijn zoon. Als je ooit in Amsterdam komt.’",
        },
        {
          lines: ["Je steekt de brief in je tas, onder de dubbele bodem. Pas buiten zegt Johanna iets."],
          quote: "‘Meer kunnen we niet. Onthoud hun gezichten.’",
        },
      ],
    },
    memorial: {
      title: "Oosthaven 31",
      lead: "De mensen in de gang waren verzonnen. De mensen die hier woonden niet.",
      facts: ["oosthaven.home", "oosthaven.deportation"],
      photo: { label: "ARCHIEFFOTO · gevel Oosthaven 31", credit: "Rechten aanvragen: Streekarchief Midden-Holland" },
      names: OOSTHAVEN_NAMES,
      namesFact: "oosthaven.namen",
    },
  },
  {
    id: 4,
    title: "Nachtvaart naar de Havensluis",
    date: "OKTOBER 1944",
    dateShort: "okt. 1944",
    time: "19:45 uur",
    timeline: yearPos(1944, 10),
    place: "De Havensluis",
    placeHint: "Aan de kade bij de sluisdeuren",
    coords: { lat: 52.0082, lng: 4.7125 },
    map: { x: 82, y: 80.5 },
    teaser: "Marie wacht bij de sluis. Er moet iemand weg, vannacht nog.",
    status: "playable",
    task: "canal",
    pages: [
      {
        kind: "scene",
        image: "/img/scenes/nachtvaart.webp",
        lines: [
          "Oktober, kwart voor acht. De gracht ligt zwart en glad.",
          "Bij de kade wacht Marie met een schouw. Onder een zeil zit een man die vannacht de stad uit moet.",
        ],
        quote: "‘Geen woord op het water. Geluid draagt ver.’",
      },
      {
        kind: "dilemma",
        image: "/img/scenes/nachtvaart.webp",
        lines: [
          "Op de kade staat Jaap, de broer van Marie. Zeventien, een plunjezak over zijn schouder.",
          "Hij is opgeroepen om in Duitsland te gaan werken en is niet gegaan. Thuis kan hij niet blijven.",
        ],
        quote: "‘Ik kan roeien. Laat me hier niet staan.’",
        choice: "ch4.broer",
      },
      {
        kind: "task",
        image: "/img/scenes/nachtvaart.webp",
        title: "Roei naar de sluis",
        brief:
          "Honderdveertig meter gracht. Een brug met een wacht en een zoeklicht, en aan het eind de sluis. Blijf uit het licht, en maak geen lawaai.",
        cta: "Naar de boot",
      },
    ],
    mirror: {
      edition: "No. 4",
      dateline: "GOUDA · OKTOBER 1944",
      story: (flags) => {
        const jaap = flags["ch4.broer"] === "mee";
        const run = flags["ch4.task"];
        return {
          headline:
            run === "omweg"
              ? "Schouw keert om; onderduiker ontkomt langs een achtersloot"
              : run === "gezien"
                ? "Fluit en geschreeuw bij de brug, maar de schouw haalt de sluis"
                : "Ongezien langs de wacht: schouw bereikt de sluis",
          body:
            (run === "omweg"
              ? "Drie keer vond het licht jullie. Toen stuurde Marie de boot een sloot in die op geen kaart staat. "
              : run === "gezien"
                ? "Eén keer lag de boot vol in het licht. Het riet heeft jullie gered. "
                : "Niemand op de brug heeft iets gehoord. De sluisdeur ging op een kier. ") +
            (jaap
              ? "Jaap roeide mee tot zijn handen open lagen. Hij is niet teruggegaan."
              : "Jaap bleef op de kade staan. Marie heeft niet meer omgekeken."),
        };
      },
      scan: {
        label: "KAART · sluizen en plassen rond Gouda, 1944",
        credit: "Bron volgt: Streekarchief Midden-Holland, inv.nr.",
      },
      notice: {
        title: "Na acht uur",
        fact: "curfew.1944",
        body: "Marie, Jaap en de man onder het zeil zijn verzonnen. Dat mensen zo via de Goudse sluizen vluchtten, hebben we nog in geen bron gevonden. Wie hier echt voer, zoeken we nog uit.",
      },
      reward: "De vierde editie van De Koerier",
    },
  },
  {
    id: 5,
    title: "Vluchtspoor bij het Station",
    date: "26 NOVEMBER 1944",
    dateShort: "26 nov. 1944",
    time: "16:44 uur",
    timeline: yearPos(1944, 11.8),
    place: "Stationsplein",
    placeHint: "Voor het station",
    coords: { lat: 52.0163, lng: 4.7062 },
    map: { x: 13.6, y: 27.8 },
    offMap: true,
    teaser: "Luchtalarm. Door de rook heen moet een groep mensen de kelder vinden.",
    status: "playable",
    task: "bicycle",
    taskChoice: "ch5.puin",
    pages: [
      {
        kind: "scene",
        image: "/img/scenes/vluchtspoor.webp",
        lines: [
          "Zondagmiddag, tegen vijven. Boven het spoor hangen vliegtuigen. De eerste inslag doet de ruiten springen.",
          "Gerrit van de luchtbescherming duwt je een fiets in handen. De banden zijn van hout.",
        ],
        quote: "‘Bel zo hard je kunt. Wie je hoort, loopt achter je aan naar de kelder.’",
      },
      {
        kind: "task",
        image: "/img/scenes/vluchtspoor.webp",
        title: "Breng ze naar de schuilkelder",
        brief:
          "Mensen staan verdwaasd langs de straat. Bel, en ze volgen je. Rijd om het puin heen, en blijf weg van waar het fluiten vandaan komt.",
        cta: "Op de fiets",
      },
    ],
    mirror: {
      edition: "No. 5",
      dateline: "GOUDA · 26 NOVEMBER 1944",
      story: (flags) => {
        const search = flags["ch5.puin"] === "zoeken";
        const run = flags["ch5.task"];
        return {
          headline:
            run === "telaat"
              ? "Lucht\u00ADbescherming neemt het over; koerier komt te laat bij de kelder"
              : search
                ? "Vrouw levend onder het puin vandaan gehaald"
                : run === "allen"
                  ? "Hele straat veilig in de schuilkelder"
                  : "Alarm bij het station; niet iedereen heeft de bel gehoord",
          body:
            (run === "telaat"
              ? "Het werd stil boven het spoor voordat je er was. Gerrit heeft de laatsten zelf naar binnen gebracht. "
              : run === "allen"
                ? "Niemand bleef achter in de rook. "
                : "In de rook raakte je mensen kwijt. Gerrit is ze later gaan zoeken. ") +
            (search
              ? "Je liet de groep bij Gerrit en reed door naar het ingestorte huis. De man groef met zijn handen. Jij ook."
              : "Je koos voor de groep. De man van het ingestorte huis heb je niet meer gezien."),
        };
      },
      scan: {
        label: "FOTO · omgeving van het station na 26 november 1944",
        credit: "Bron volgt: Streekarchief Midden-Holland, inv.nr.",
      },
      notice: {
        title: "Luchtbescherming",
        fact: "lbd.role",
        body: "Gerrit en de mensen in deze straat zijn verzonnen. De doden van die dag waren echt.",
      },
      reward: "De vijfde editie van De Koerier",
    },
  },
  {
    // Id 7, shown as chapter 6: id 6 is the epilogue in saves and recovery codes (see `chapterNumber`).
    id: 7,
    title: "De Winkel van Simon en De Wit",
    date: "FEBRUARI 1945",
    dateShort: "feb. 1945",
    time: "12:20 uur",
    timeline: yearPos(1945, 2.3),
    place: "Lage Gouwe",
    // The book says "Gouwe 30"; we take the Lage Gouwe (fact natura.adres, marked as an assumption).
    placeHint: "Lage Gouwe 30",
    coords: { lat: 52.010097, lng: 4.709431 },
    map: { x: 51, y: 57.3 },
    teaser: "Veertig zakken graan, een vrachtbrief met een stempel, en een soldaat bij de brug die telt.",
    status: "playable",
    task: "ride",
    pages: [
      {
        kind: "scene",
        image: "/img/scenes/rit.webp",
        lines: [
          "Aan de Gouwe zegt niemand ‘Natura’. Ze zeggen: de winkel van Simon en De Wit. Wie er komt, krijgt eten zonder bon.",
          "Vandaag haal jij de vracht op. Op de bok, naast het paard van de voerman, met een vrachtbrief op schoot.",
        ],
        quote: "‘Je hoeft je niet te verstoppen. Je moet alleen doen alsof het heel gewoon is.’",
      },
      {
        kind: "then-now",
        image: "/img/scenes/rit.webp",
        intro: "Hier stond volgens ons het huis met de werkplaats waar Natura het eten uitdeelde.",
        then: {
          label: "FOTO · leden van de LO voor de winkel van Bennis, Gouwe 30",
          credit: "Collectie W. Gerritsen-Prevoo, in: M.J. van Dam, Gouda in de Tweede Wereldoorlog [rechten nog na te gaan]",
        },
        now: { label: "NU · Lage Gouwe 30", credit: "Foto: Gouwenaar, 2010, Wikimedia Commons (publiek domein)", image: shown(ARCHIVE.lageGouwe30) },
        anchor: "Op locatie: zoek op de Lage Gouwe nummer 30, het smalle huis met de gepleisterde tuitgevel. Het boek noemt alleen ‘Gouwe 30’: dat het deze kant van het water was, is onze aanname.",
      },
      {
        kind: "task",
        image: "/img/scenes/rit.webp",
        title: "Breng de zakken naar de molen",
        brief:
          "Van Boskoop langs de Gouwe de stad in, met paard en wagen. Rustig over de keien, om de kuilen heen. Bij de brug telt een soldaat de lading na. Op de vrachtbrief staan veertig zakken.",
        cta: "Op de bok",
      },
    ],
    mirror: {
      edition: "No. 6",
      dateline: "GOUDA · FEBRUARI 1945",
      story: (flags) => {
        const run = flags["ch6.task"];
        const gave = flags["ch6.gegeven"];
        const given = gave === "twee" ? "twee zakken" : gave === "een" ? "één zak" : "";
        return {
          headline:
            run === "klopt"
              ? "Graanwagen haalt de molen; de telling klopt"
              : run === "opgeschreven"
                ? "Graanwagen haalt de molen; koerier opgeschreven bij de brug"
                : "Wachtpost houdt een deel van de graanwagen achter",
          body:
            (given ? `Langs de weg bleven ${given} achter, bij mensen die erom vroegen. ` : "Langs de weg vroegen mensen om eten. Je reed door. ") +
            (run === "klopt"
              ? "Bij de brug telde de soldaat en gaf de brief terug. Het brood op de adressen was die week niet dunner."
              : run === "opgeschreven"
                ? "Bij de brug klopte de telling niet. De soldaat schreef je op en hield zakken achter. Op de adressen in de stad was het brood die week dunner."
                : "Bij de brug miste er te veel. Een groot deel van de lading bleef bij de wachtpost. Volgende week rijdt iemand anders."),
        };
      },
      scan: {
        label: "FOTO · leden van de LO voor de winkel van Bennis, Gouwe 30",
        credit: "Collectie W. Gerritsen-Prevoo, in: M.J. van Dam, Gouda in de Tweede Wereldoorlog (rechten nog na te gaan)",
      },
      notice: {
        title: "Natura",
        fact: "natura.gouwe30",
        body: "De rit, de controle, de mensen langs de weg en jouw rol zijn verzonnen. De mensen van Natura waren echt. Hun namen komen uit één boek, van Rinus van Dam; een tweede bron zoeken we nog.",
      },
      reward: "De zesde editie van De Koerier",
    },
  },
];

/** Main chapters only; use `chapterById` from `@/data/places` for side stories too. */
export const mainChapterById = (id: number) => CHAPTERS.find((c) => c.id === id)!;

/** The number a player sees: the place in the order of the evenings (the Natura chapter has id 7 but is the sixth). */
export const chapterNumber = (id: number) => CHAPTERS.findIndex((c) => c.id === id) + 1;
