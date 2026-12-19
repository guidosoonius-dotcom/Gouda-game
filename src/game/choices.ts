/**
 * Choice system: every dilemma sets a flag, every flag echoes in a later chapter.
 * Pure data + pure functions, so it is trivially testable (tests/choices.test.ts).
 */
export type Flags = Record<string, string>;

export interface ChoiceOption {
  value: string;
  title: string;
  sub: string;
}

export interface ChoiceDef {
  id: string;
  chapter: number;
  question: string;
  /** Second half of the question, set in italics/ochre. */
  questionAccent: string;
  A: ChoiceOption;
  B: ChoiceOption;
}

export const EPILOGUE = 6;

export const CHOICES = [
  {
    id: "ch1.pass",
    chapter: 1,
    question: "Geef je hem",
    questionAccent: "het doorgangsbewijs?",
    A: {
      value: "student",
      title: "Geef het aan de student",
      sub: "Hij haalt de kust misschien. De glazen reizen zonder papier.",
    },
    B: {
      value: "glazen",
      title: "Bewaar het voor de glazen",
      sub: "De kisten kunnen weg. Hij moet het zonder doen.",
    },
  },
  {
    id: "ch2.kees",
    chapter: 2,
    question: "Neem je Kees mee",
    questionAccent: "over de daken?",
    A: { value: "mee", title: "Kees gaat mee", sub: "Hij ziet patrouilles eerder. Hij is veertien." },
    B: { value: "alleen", title: "Ik ga alleen", sub: "Veiliger voor hem. Hendrik kijkt je niet aan." },
  },
  {
    id: "ch4.broer",
    chapter: 4,
    question: "Mag Jaap",
    questionAccent: "mee in de boot?",
    A: { value: "mee", title: "Hij vaart mee", sub: "Zwaarder en luider. Wel een tweede roeier." },
    B: { value: "achter", title: "Hij blijft achter", sub: "De boot blijft stil. Hij moet zelf een adres vinden." },
  },
  {
    id: "ch5.puin",
    chapter: 5,
    question: "Waar ga jij",
    questionAccent: "heen?",
    A: { value: "zoeken", title: "Ik help de man zoeken", sub: "Gerrit brengt de groep alleen. Het duurt langer." },
    B: { value: "groep", title: "Ik breng de groep eerst", sub: "De groep is veilig. De man blijft achter." },
  },
] as const satisfies readonly ChoiceDef[];

export type ChoiceId = (typeof CHOICES)[number]["id"];

/** Outcomes of tasks/minigames. Failing never blocks progress; it changes the story. */
export const OUTCOMES = {
  "ch1.task": ["alleen", "willem"],
  "ch4.task": ["stil", "gezien", "omweg"],
  // Appended, not inserted: the recovery code stores outcomes in this order.
  "ch2.task": ["ongezien", "gezien", "telaat"],
  "ch5.task": ["allen", "enkelen", "telaat"],
  // Side story at the town hall: how much the occupier noticed the slow messenger.
  "side12.bode": ["stil", "lijstje", "weg"],
  // Side story at the Markt: whether there was bread left for you, and if not, why not.
  "side14.brood": ["thuis", "kok", "leeg"],
  // Side story at the Lage Gouwe: whether you gave your friend your card for the Kindervoeding.
  "side15.kaartje": ["gedeeld", "gehouden"],
  // At home after the second evening (data/family.ts): whether you asked Willem for a hiding place for Bert.
  // Stored with the outcomes (the choices' bit layout in the recovery code is fixed). Append only.
  "ch2.bert": ["onderduik", "duitsland"],
  // Chapter 6 (id 7), De rit: the count at the bridge, and how many sacks you gave away on the road.
  "ch6.task": ["klopt", "opgeschreven", "ingehouden"],
  "ch6.gegeven": ["geen", "een", "twee"],
} as const;
export type OutcomeId = keyof typeof OUTCOMES;

export type EchoSlot = "scene" | "satchel" | "cast" | "route" | "epilogue";

export interface Echo {
  id: string;
  /** Chapter in which the echo surfaces (6 = epilogue; the Natura ride, shown as chapter 6, has id 7). */
  chapter: number;
  slot: EchoSlot;
  when: { flag: string; is: string };
  text: string;
}

/** The Natura ride: id 7, played after chapter 5 and before the epilogue. */
export const RIDE = 7;

/** Where an evening comes in the order of play: the ride (id 7) between 5 and the epilogue (id 6). */
export const playOrder = (chapter: number) => (chapter === RIDE ? 5.5 : chapter === EPILOGUE ? 7 : chapter);

export const ECHOES: readonly Echo[] = [
  {
    id: "broer-mee-ride",
    chapter: RIDE,
    slot: "cast",
    when: { flag: "ch4.broer", is: "mee" },
    text: "Jaap, de broer van Marie, loopt naast het paard mee tot aan de Gouwe. Hij kent de weg.",
  },
  {
    id: "puin-zoeken-ride",
    chapter: RIDE,
    slot: "cast",
    when: { flag: "ch5.puin", is: "zoeken" },
    text: "De man van het ingestorte huis herkent je op de bok. Hij tikt tegen zijn pet en zegt niets.",
  },
  {
    id: "gegeven-square",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "ch6.gegeven", is: "twee" },
    text: "Een meisje trekt aan de mouw van haar vader en wijst naar jou. Ze weet nog wie de zak gaf.",
  },
  {
    id: "gegeven-een-square",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "ch6.gegeven", is: "een" },
    text: "Iemand in de menigte knikt naar je, alsof jullie elkaar ergens van kennen. Van een weg langs de Gouwe, misschien.",
  },
  {
    id: "rit-ingehouden-square",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "ch6.task", is: "ingehouden" },
    text: "Aan de Gouwe hangt een vlag uit het raam van de werkplaats. Over die ene rit naar de molen praat niemand meer.",
  },
  {
    id: "pass-student-note",
    chapter: 4,
    slot: "satchel",
    when: { flag: "ch1.pass", is: "student" },
    text: "Via de lijn komt een briefje zonder afzender: ‘De fiets heeft de kust gehaald.’",
  },
  {
    id: "pass-glazen-marie",
    chapter: 4,
    slot: "scene",
    when: { flag: "ch1.pass", is: "glazen" },
    text: "Marie kent je van de kisten in de Sint-Jan. ‘Jij bent die van het glas. Jou vertrouw ik.’",
  },
  {
    id: "pass-glazen-key",
    chapter: 2,
    slot: "route",
    when: { flag: "ch1.pass", is: "glazen" },
    text: "Willem heeft de sleutel van de kerkzolder voor je geregeld. Je begint hoger dan de patrouille kijkt.",
  },
  {
    id: "task-willem-tease",
    chapter: 2,
    slot: "scene",
    when: { flag: "ch1.task", is: "willem" },
    text: "‘Deze keer til je zelf,’ zegt Willem, en hij knipoogt.",
  },
  {
    id: "task-alleen-trust",
    chapter: 2,
    slot: "scene",
    when: { flag: "ch1.task", is: "alleen" },
    text: "‘Wie glas kan pakken, kan ook een boodschap dragen,’ zegt Willem.",
  },
  {
    id: "bode-stil-paper",
    chapter: 4,
    slot: "route",
    when: { flag: "side12.bode", is: "stil" },
    text: "De bode van het stadhuis heeft je een getekend papier voor de sluis meegegeven. De wacht kijkt er niet eens naar.",
  },
  {
    id: "bode-lijstje-paper",
    chapter: 4,
    slot: "route",
    when: { flag: "side12.bode", is: "lijstje" },
    text: "De bode kon nog één papier voor de sluis regelen. Er staat geen stempel op, maar het ziet er officieel uit.",
  },
  {
    id: "bode-weg-none",
    chapter: 4,
    slot: "route",
    when: { flag: "side12.bode", is: "weg" },
    text: "De bode van het stadhuis zit nu bij de distributie. Een papier voor de sluis is er dit keer niet.",
  },
  {
    id: "kees-mee-courier",
    chapter: 5,
    slot: "cast",
    when: { flag: "ch2.kees", is: "mee" },
    text: "Kees is zestien nu. Hij fietst naast je, een koerierstas over zijn schouder.",
  },
  {
    id: "kees-alleen-distant",
    chapter: 5,
    slot: "cast",
    when: { flag: "ch2.kees", is: "alleen" },
    text: "Kees kijkt je nauwelijks aan. Toch is hij de eerste die de verbandkist pakt.",
  },
  {
    id: "kees-mee-papers",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "ch2.kees", is: "mee" },
    text: "Kees wringt zich door de menigte met een stapel kranten onder zijn arm. De eerste die niet verstopt hoeft.",
  },
  {
    id: "kees-alleen-nod",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "ch2.kees", is: "alleen" },
    text: "Aan de overkant staat Kees. Hij knikt naar je. Het is geen vergeving, maar hij knikt.",
  },
  {
    id: "pass-student-card",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "ch1.pass", is: "student" },
    text: "Willem geeft je een kaart die weken onderweg is geweest. Geen afzender. ‘De fiets staat er nog.’",
  },
  {
    id: "pass-glazen-crates",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "ch1.pass", is: "glazen" },
    text: "Willem zegt dat de kisten nog dicht zijn. Hij heeft ze elke week geteld.",
  },
  {
    id: "broer-mee-square",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "ch4.broer", is: "mee" },
    text: "Naast Marie staat haar broer, magerder, met een geleende jas.",
  },
  {
    id: "broer-achter-silence",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "ch4.broer", is: "achter" },
    text: "Marie staat alleen op de Markt. Over haar broer zegt ze niets.",
  },
  {
    id: "puin-zoeken-letter",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "ch5.puin", is: "zoeken" },
    text: "Een man drukt je hand en laat hem lang niet los.",
  },
  {
    id: "kaartje-gedeeld-dirk",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "side15.kaartje", is: "gedeeld" },
    text: "Aan de rand van het plein staat Dirk. Hij draagt iets minder grauw dan in de winter en steekt even zijn hand op. Meer zeggen jullie niet.",
  },
  {
    id: "kaartje-gehouden-dirk",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "side15.kaartje", is: "gehouden" },
    text: "Dirk staat achter in de menigte en kijkt over iedereen heen. Als jullie ogen elkaar vinden, kijkt hij weg, en dan toch weer naar jou.",
  },
  {
    id: "bert-onderduik-note",
    chapter: 4,
    slot: "scene",
    when: { flag: "ch2.bert", is: "onderduik" },
    text: "Willem buigt zich naar je toe. ‘Je broer maakt het goed. Hij vraagt om een boek, en om nieuwe sokken.’",
  },
  {
    id: "bert-duitsland-card",
    chapter: 4,
    slot: "scene",
    when: { flag: "ch2.bert", is: "duitsland" },
    text: "Al weken is er geen brief van Bert gekomen. Moeder zegt dat de post uit Duitsland gewoon langzaam is.",
  },
  {
    id: "bert-onderduik-square",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "ch2.bert", is: "onderduik" },
    text: "En dan loopt Bert de Markt op, bleek, met een baard die nergens op lijkt. Twee jaar heeft hij op een zolder buiten de stad gezeten. Hij tilt je op alsof je nog twaalf bent.",
  },
  {
    id: "bert-duitsland-card-home",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "ch2.bert", is: "duitsland" },
    text: "Bert is er niet. Twee weken later komt er een kaart van een opvangkamp bij de grens: hij leeft. In juni staat hij voor de deur, mager, met het koffertje van moeder.",
  },
  {
    id: "puin-groep-faces",
    chapter: EPILOGUE,
    slot: "epilogue",
    when: { flag: "ch5.puin", is: "groep" },
    text: "Zes gezichten uit de kelder knikken naar je. Eén man kijkt weg.",
  },
];

export function choiceById(id: string): ChoiceDef | undefined {
  return CHOICES.find((c) => c.id === id);
}

/** Pure reducer: returns new flags with the chosen option's value stored. */
export function applyChoice(flags: Flags, id: ChoiceId, option: "A" | "B"): Flags {
  const def = choiceById(id);
  if (!def) throw new Error(`Unknown choice: ${id}`);
  return { ...flags, [id]: def[option].value };
}

export function applyOutcome<K extends OutcomeId>(
  flags: Flags,
  id: K,
  value: (typeof OUTCOMES)[K][number],
): Flags {
  return { ...flags, [id]: value };
}

/** Echoes that surface in `chapter` for the given flags, optionally for one slot. */
export function echoesFor(chapter: number, flags: Flags, slot?: EchoSlot): Echo[] {
  return ECHOES.filter(
    (e) =>
      e.chapter === chapter && flags[e.when.flag] === e.when.is && (slot === undefined || e.slot === slot),
  );
}

/** Design check: every option of every choice must be read by an echo in a later chapter. */
export function unreadChoiceValues(): string[] {
  const missing: string[] = [];
  for (const c of CHOICES) {
    for (const key of ["A", "B"] as const) {
      const value = c[key].value;
      const read = ECHOES.some(
        (e) => e.when.flag === c.id && e.when.is === value && e.chapter > c.chapter,
      );
      if (!read) missing.push(`${c.id}=${value}`);
    }
  }
  return missing;
}

/** Design check: echoes must only reference flags and values that exist. */
export function danglingEchoes(): string[] {
  const known = new Map<string, readonly string[]>();
  for (const c of CHOICES) known.set(c.id, [c.A.value, c.B.value]);
  for (const [id, values] of Object.entries(OUTCOMES)) known.set(id, values);
  return ECHOES.filter((e) => !known.get(e.when.flag)?.includes(e.when.is)).map((e) => e.id);
}
