/**
 * The card at the side door of the Kindervoeding (side story 15, `Twee borden kwark`). One choice and its
 * quiet consequence; no score, nothing to win. The people (you, Dirk), the card and what happens are
 * fiction; what they stand on (a card was needed, the quark was sour, children could not keep the food
 * down) is in the register as `bonera.*`.
 */
export type KaartjeChoice = "gedeeld" | "gehouden";

export const KAARTJE = {
  card: { head: "KINDERVOEDING · GOUDA", title: "Toegangskaart", line: "voor één kind, voor één bord", no: "nr. 217" },
  situation: [
    "Bij de zijdeur staat een vrouw met een schrift. Wie een kaartje heeft, mag naar binnen. Wie er geen heeft, niet.",
    "Naast je staat Dirk. Zijn jas is te dun en zijn wangen zijn hol. Hij heeft geen kaartje. Jij wel, en je weet wat er binnen op tafel staat: kwark, zonder één korreltje suiker.",
  ],
  question: "Wat doe je met je kaartje?",
  options: {
    gedeeld: { title: "Geef Dirk je kaartje", sub: "Hij gaat naar binnen. Jij wacht op de stoep." },
    gehouden: { title: "Ga zelf naar binnen", sub: "Dirk blijft op de stoep staan." },
  },
  after: {
    gedeeld: [
      "Dirk glipt langs de vrouw met het schrift, jouw kaartje in zijn vuist. Jij wacht op de stoep, met je handen onder je oksels.",
      "Hij is lang weg. Als hij terugkomt, ziet hij grauw. Een paar straten verder blijft hij staan: wat hij gegeten heeft, komt er weer uit, op straat.",
      "‘Zuur,’ zegt hij. Meer niet. Jullie lopen samen naar huis langs de gracht, en je weet niet of het goed was.",
    ],
    gehouden: [
      "Je laat je kaartje zien en gaat naar binnen. Aan de lange tafel is nog plek. De kwark is zuur, zo zuur dat je ogen ervan tranen. Je eet hem op, langzaam, tot de bodem.",
      "Als je weer buiten komt, staat Dirk er nog. Hij kijkt naar je schoenen en vraagt niets.",
      "Onderweg naar huis wordt je maag koud en krap. Wat je gegeten hebt, komt er weer uit, bij de brug. Dirk wacht tot je klaar bent.",
    ],
  },
} as const satisfies {
  card: Record<string, string>;
  situation: readonly string[];
  question: string;
  options: Record<KaartjeChoice, { title: string; sub: string }>;
  after: Record<KaartjeChoice, readonly string[]>;
};
