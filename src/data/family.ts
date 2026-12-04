/**
 * The story that runs through the game: the courier's family at the Gouwe (father at the railway workshop,
 * mother, older brother Bert, little sister Rie), framed by a pupil in 2026 who is given the courier's bag
 * for a history assignment. All of them are fiction, labelled as such; the history they stand on is one
 * fact per scene from `sources.ts`. Scenes show on the map after a chapter's newspaper; letters land in
 * the satchel. Text may use `{boy word|girl word}` (`game/hero.ts`).
 */
import type { Flags } from "@/game/choices";
import type { FactId } from "./sources";

export type LetterId = "bert" | "vader" | "rie";

export interface Interlude {
  id: string;
  /** Shown once this chapter is done (0: before the first evening, 6: after the epilogue). */
  after: number;
  /** "2026" for the frame story, else the date at home. */
  label: string;
  image: string;
  lines: (flags: Flags) => string[];
  quote?: string;
  /** The real history under the scene, one tap away like every fact. */
  fact?: FactId;
  choice?: {
    id: "ch2.bert";
    question: string;
    options: { value: "onderduik" | "duitsland"; title: string; sub: string }[];
  };
  letter?: LetterId;
}

const bert = (f: Flags) => f["ch2.bert"] === "onderduik";

export const INTERLUDES: Interlude[] = [
  {
    id: "proloog",
    after: 0,
    label: "Gouda, 2026",
    image: "/img/thuis/tas.webp",
    lines: () => [
      "Voor geschiedenis moet je een werkstuk maken over een gewone Gouwenaar in de oorlog. Geen held, zegt je docent. Gewoon iemand.",
      "Ze zet een versleten leren tas op tafel, gevonden bij het leeghalen van een huis aan de Gouwe. Erin zit een plattegrond met vijf adressen, een kaartje voor de Kindervoeding en een stapel brieven.",
      "Je slaat de kaart open. Het eerste adres is de Sint-Jan, en de datum erbij is 14 mei 1940.",
    ],
    quote: "‘Lees niet alleen wat erin zit. Ga erheen.’",
  },
  {
    id: "thuis-1",
    after: 1,
    label: "Thuis · mei 1940",
    image: "/img/thuis/keuken.webp",
    lines: () => [
      "Thuis ruikt het naar aardappels en petroleum. Vader komt laat binnen van de werkplaats bij het station, zijn pet nog op.",
      "Boven de daken in het westen hangt rook. ‘Rotterdam,’ zegt hij, en verder niets. Bert wil alles weten. Rie wil op schoot.",
      "Moeder schept op en kijkt je aan. Ze weet niet waar je vandaan komt, en ze vraagt het ook niet.",
    ],
    quote: "‘Over vandaag praten we niet. Niet hier, en niet op straat.’",
    fact: "rotterdam.bombing",
  },
  {
    id: "thuis-2",
    after: 2,
    label: "Thuis · november 1942",
    image: "/img/thuis/oproep.webp",
    lines: () => [
      "Op tafel ligt een brief met een stempel. Bert moet zich melden: hij gaat werken in Duitsland.",
      "Moeder heeft zijn koffertje al gepakt, met twee paar sokken en een foto. Vader kijkt naar zijn handen. Bert staat bij het raam en zegt dat het maar voor een paar maanden is.",
      "Jij kent iemand die adressen weet: Willem. Maar wie om een adres vraagt, maakt de kring groter, en elk adres is een gevaar voor wie het geeft.",
    ],
    fact: "arbeitseinsatz.oproep",
    choice: {
      id: "ch2.bert",
      question: "Vraag je Willem om een onderduikadres voor Bert?",
      options: [
        { value: "onderduik", title: "Vraag het Willem", sub: "Bert verdwijnt van de ene dag op de andere. Niemand mag weten waar." },
        { value: "duitsland", title: "Zeg niets", sub: "Bert neemt de trein naar het oosten, met het koffertje van moeder." },
      ],
    },
  },
  {
    id: "thuis-3",
    after: 3,
    label: "Thuis · voorjaar 1943",
    image: "/img/thuis/stoel.webp",
    lines: (f) =>
      bert(f)
        ? [
            "Aan tafel staat een stoel leeg. Als de buurvrouw vraagt waar Bert is, zegt moeder: ‘Bij familie in Friesland.’ Er woont geen familie in Friesland.",
            "Na de kerk stopt Willem je een opgevouwen briefje toe, zonder afzender.",
          ]
        : [
            "Aan tafel staat een stoel leeg. Moeder zet er toch een bord bij, en haalt het dan weer weg.",
            "Er komt een brief uit Duitsland. Hele regels zijn zwart gemaakt. Moeder leest hem drie keer en legt hem dan achter de klok.",
          ],
    fact: "arbeitseinsatz.gouda",
    letter: "bert",
  },
  {
    id: "thuis-4",
    after: 4,
    label: "Thuis · oktober 1944",
    image: "/img/thuis/zolder.webp",
    lines: () => [
      "In september vroeg de regering in Londen de spoormannen om te staken. Vader legde zijn pet in de kast en ging de trap op naar zolder.",
      "Sindsdien woont hij boven. Als er gebeld wordt, schuift hij een plank opzij en ligt hij stil. Jij brengt hem eten, als er eten is.",
      "Er is steeds minder. Rie vraagt elke avond of er morgen brood is.",
    ],
    fact: "spoorwegstaking",
    letter: "vader",
  },
  {
    id: "thuis-5",
    after: 5,
    label: "Thuis · januari 1945",
    image: "/img/thuis/vertrek.webp",
    lines: () => [
      "Rie is zo licht geworden dat je haar met één arm optilt.",
      "Op een maandagavond, in het donker, staat er een vuilnisauto in de straat. Kinderen klimmen erin, met een kussensloop vol kleren. Ze gaan naar boeren in het oosten, waar nog eten is.",
      "Moeder knoopt Rie's sjaal twee keer dicht. Dan gaat de klep omhoog, en is het stil in de straat.",
    ],
    fact: "hongerwinter.vuilnisauto",
    letter: "rie",
  },
  {
    id: "slot",
    after: 6,
    label: "Gouda, 2026",
    image: "/img/thuis/tas.webp",
    lines: (f) => [
      "Je legt de brieven terug in de tas. Je docent vroeg om een gewone Gouwenaar.",
      `Je hebt er vijf gevonden: een vader op zolder, een broer ${bert(f) ? "op een onderduikadres" : "in een Duitse fabriek"}, een moeder die niets mocht vragen, een zusje bij de boeren, en een kind met een koerierstas.`,
      "Niemand van hen heeft de oorlog gewonnen of verloren. Ze zijn er doorheen gekomen, en sommige mensen in de straat niet.",
    ],
    quote: "‘Gewoon iemand,’ zei ze. Zo gewoon was het niet.",
  },
];

/** Who stands at home in May 1945 (the brother's return is an echo of your choice, in `choices.ts`). */
export const HOME_IN_MAY = [
  "Vader komt de zolder af. Op de onderste tree blijft hij even staan: de straat is te licht.",
  "Rie is nog bij de boeren. In juni komt ze terug, met ronde wangen en een Drents woord dat ze een week volhoudt.",
];

export interface Letter {
  from: string;
  place: string;
  date: string;
  /** Lines; `■` marks words the censor blacked out. */
  lines: (flags: Flags) => string[];
  /** One line about the paper itself, under the letter. */
  note: (flags: Flags) => string;
}

export const LETTERS: Record<LetterId, Letter> = {
  bert: {
    from: "Bert",
    place: "",
    date: "voorjaar 1943",
    lines: (f) =>
      bert(f)
        ? [
            "Ik zit goed. Ik mag niet zeggen waar, en ik weet het zelf ook niet precies, want ik kwam er in het donker.",
            "Er zijn hier kippen. Ik heb leren melken, al vindt de koe dat ik het fout doe.",
            "Zeg tegen moeder dat ik mijn sokken draag. Zeg tegen niemand anders iets.",
            "Gooi dit briefje weg als je het gelezen hebt.",
            "B.",
          ]
        : [
            "Lieve allemaal,",
            "Ik ben goed aangekomen. We werken in een fabriek, ik mag niet zeggen welke. Het eten is ■■■■■■■■■■■■■■■■.",
            "We slapen met veertig man in een barak. Er zijn ook jongens uit Gouda.",
            "■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■",
            "Zeg tegen {mijn broertje|mijn zusje} dat {hij|ze} goed op Rie moet passen. En dat {hij|ze} niet moet doen wat ik denk dat {hij|ze} doet.",
            "Bert",
          ],
    note: (f) => (bert(f) ? "Een briefje zonder afzender, kleiner dan je hand. Je hebt het niet weggegooid." : "Uit Duitsland, gelezen door een censor. De zwarte balken zijn met inkt gezet."),
  },
  vader: {
    from: "Vader",
    place: "zolder",
    date: "oktober 1944",
    lines: () => [
      "Aan {mijn jongen|mijn meisje} op de trap,",
      "Dank voor de soep. Hij was koud, maar ik heb hem opgegeten alsof hij warm was.",
      "Ik hoor je 's avonds de deur uitgaan. Ik vraag niet waarheen. Ik weet dat je voorzichtig bent, want je bent mijn kind.",
      "Als moeder vraagt of ik slaap: ja.",
      "Vader",
    ],
    note: () => "Op de achterkant van een dienstrooster van de spoorwegen, met potlood.",
  },
  rie: {
    from: "Rie",
    place: "Drenthe",
    date: "februari 1945",
    lines: () => [
      "Lieve allemaal,",
      "Ik woon bij een boer. Ik heb pap met suiker gehad. ECHTE SUIKER.",
      "Er is een hond. Ik mag hem niet mee naar binnen nemen, maar dat doe ik wel.",
      "Ik huil alleen nog 's avonds. De boerin zegt dat dat mag.",
      "Dag {broer|zus}, dag mamma, dag pappa op zolder (sst).",
      "Rie",
    ],
    note: () => "Onder de brief staat een tekening van een hond met zes poten.",
  },
};

/** The first scene not seen yet whose chapter is done (the prologue as soon as the map opens). */
export function pendingInterlude(completed: number[], seen: string[]): Interlude | undefined {
  return INTERLUDES.find((i) => !seen.includes(i.id) && (i.after === 0 || completed.includes(i.after)));
}

/** Letters you have, by the scenes whose chapter is done. */
export const lettersFor = (completed: number[]): LetterId[] =>
  INTERLUDES.filter((i) => i.letter && completed.includes(i.after)).map((i) => i.letter!);
