/**
 * The articles of De Koerier, the newspaper after each evening and side story ("Wat echt
 * gebeurde"). A paragraph is a fact from the register, or a line that claims nothing: a question
 * or a turn that carries the reader to the next fact. Drawings are drawings (made for this game),
 * never presented as photographs.
 */
import { ARCHIVE, shown } from "./archive";
import type { ArchiveImage } from "./chapters";
import type { DisputeId } from "./disputes";
import type { FactId } from "./sources";

/** A fact, or `{ say }`: a line without a claim of its own (tested: no years, no numbers). */
export type Para = FactId | { say: string };

/**
 * A real photograph, coloured in and briefly moved with AI. Shown labelled as such, with the
 * original one tap away (`ArchiveFilm`); never instead of the original.
 */
export interface ArchiveFilm {
  original: ArchiveImage;
  /** The coloured still: first frame of the video, and the picture with "minder beweging". */
  poster: string;
  video: string;
  alt: string;
}

export interface Article {
  headline: string;
  /** One line under the headline; claims nothing. */
  deck?: string;
  drawing?: { src: string; alt: string };
  /** Instead of a drawing: an archive photograph coloured in and moved with AI. */
  film?: ArchiveFilm;
  paras: Para[];
  /** Where the sources disagree: a "Bronnen verschillen" card under the article. */
  dispute?: DisputeId;
  /** A smaller article that is too long for half the page: it takes both columns. */
  wide?: boolean;
}

/** Which of the smaller articles take both columns: a long one, and one that would stand alone in its row. */
export function fullWidth(side: readonly Pick<Article, "wide">[]): boolean[] {
  const full = side.map((a) => !!a.wide);
  for (let i = 0; i < side.length; i++) {
    if (full[i]) continue;
    if (i + 1 < side.length && !full[i + 1]) i++; // these two share a row
    else full[i] = true;
  }
  return full;
}

const draw = (name: string, alt: string) => ({ src: `/img/krant/${name}.webp`, alt });

/** By chapter id: the lead article first, then the smaller ones. */
export const PAPERS: Record<number, Article[]> = {
  1: [
    {
      headline: "De glazen gingen ondergronds",
      deck: "Hoe verstop je de ramen van een hele kerk?",
      drawing: draw("glas", "Tekening: twee werklieden op een steiger tillen een paneel uit een kerkraam, onder hen kisten"),
      paras: ["glazen.what", "glazen.removed", { say: "Maar waar laat je al die kisten, als er oorlog komt?" }, "glazen.stored", "glazen.returned"],
    },
    {
      headline: "Op stro in de kerk",
      drawing: draw("soldaten", "Tekening: soldaten liggen op stro tussen de pilaren, fietsen tegen de zuilen"),
      paras: ["kerk.soldaten"],
      dispute: "soldaten",
    },
    {
      headline: "Rook boven Rotterdam",
      paras: ["rotterdam.bombing", "spoor.zalm.1940", { say: "Wat dat betekent, weet nog niemand." }],
    },
  ],
  2: [
    {
      headline: "Gouda drukt door",
      deck: "Wie een verboden krant maakt, heeft papier nodig, inkt, en een plek waar niemand komt kijken.",
      drawing: draw("pers", "Tekening: in een kelder draait een man aan een stencilmachine, stapels papier op tafel"),
      paras: ["press.gouda", "press.flitspuit", { say: "Maar waar maak je een krant die niemand mag zien?" }, "press.grafkelder", "press.verzijl"],
    },
    {
      headline: "Jopie brengt de krant",
      deck: "De koerier in dit spel is verzonnen. Deze was echt.",
      wide: true,
      paras: ["sierink.koerier", { say: "Waarom juist een meisje op de fiets?" }, "koerier.vrouwen", "sierink.voorzichtig", "sierink.kool", "sierink.straat"],
    },
    {
      headline: "De lamp die de bommen trok",
      paras: ["bommen.1941", { say: "Waarom juist Gouda?" }, "bommen.baken", "bommen.nepveld", "bommen.kooistra"],
    },
  ],
  4: [
    {
      headline: "Water rond Gouda",
      deck: "Hoe maak je van een polder een verdedigingslinie?",
      drawing: draw("water", "Tekening: een roeibootje bij nacht, op het water tussen de knotwilgen"),
      paras: ["locks.route", "locks.naam"],
      dispute: "water",
    },
    {
      headline: "Open water achter de deuren",
      deck: "Waar kwam je uit, als je door de sluis voer?",
      paras: ["sluis.rivier", { say: "Ga er vandaag eens voor staan. Waar is de rivier gebleven?" }, "sluis.dam"],
    },
    {
      headline: "Wat hangt er nog in de toren?",
      deck: "Kon de Sint-Jan die herfst nog wel slaan?",
      paras: ["sintjan.klokken", "sintjan.toren"],
    },
    {
      headline: "Bommen in de Nobelstraat",
      paras: ["kaarsen.bom", "kaarsen.huizen", "kaarsen.doel", { say: "Daarmee is het niet voorbij." }, "kaarsen.beslag"],
      dispute: "nobelstraat",
    },
  ],
  5: [
    {
      headline: "Bommen op het spoor",
      deck: "Wat moest er geraakt worden, en wat werd er geraakt?",
      // the coloured film only while the original is there to show next to it; otherwise the drawing
      ...(shown(ARCHIVE.stadRook)
        ? {
            film: {
              original: ARCHIVE.stadRook,
              poster: "/img/krant/stad-rook-kleur.webp",
              video: "/video/stad-rook-kleur.mp4",
              alt: "Ingekleurde foto die een paar seconden beweegt: boven de daken van een lange Goudse straat drijft een dikke rookwolk, op straat lopen een paar mensen.",
            },
          }
        : { drawing: draw("station", "Tekening: een kapotte perronoverkapping na een bombardement, puin op de rails") }),
      paras: ["spoor.station.doel", "raid.6nov", "station.raid", "station.namen", { say: "En wat is er nu nog van te zien?" }, "spoor.station.inslagen"],
      dispute: "zesnovember",
    },
    {
      headline: "Mannen uit Rotterdam",
      paras: ["spoor.kerk.razzia", "spoor.kerk.nacht", "spoor.kerk.ochtend"],
    },
  ],
  7: [
    {
      headline: "Eten zonder bon",
      deck: "Hoe geef je eten aan mensen die officieel niet bestaan?",
      paras: ["natura.lo.gouda", "natura.lo", "natura.gouwe30", "natura.adres", { say: "Maar waar haal je dat eten vandaan, en hoe kom je ermee langs de controles?" }, "natura.boskoop", "natura.papieren", "natura.molen", "natura.uitdelen"],
    },
    {
      headline: "Ze hielden hun mond",
      deck: "Wat zeg je als ze vragen wie er bij jou thuis verstopt zit?",
      wide: true,
      paras: ["stam.hulp", "stam.kwartier", "stam.gevangen", "stam.zonen", "stam.einde", "stam.vrouwen", { say: "Hoe weten we wat Christina meemaakte?" }, "stam.boek"],
    },
    {
      headline: "De molen aan de Vest",
      paras: ["natura.korenbloem"],
    },
  ],
  11: [
    {
      headline: "Veertig kinderen en een weeshuis",
      deck: "Wat heb je nodig om veertig gevluchte kinderen op te vangen?",
      drawing: draw("weeshuis", "Tekening: jongens met koffers lopen de poort van het weeshuis in, ijzeren bedden tegen de muur"),
      paras: ["weeshuis.arrival", "weeshuis.care", "weeshuis.les", "weeshuis.help", { say: "Maar hoe lang blijft een veilige haven veilig?" }, "weeshuis.end"],
    },
  ],
  12: [
    {
      headline: "De burgemeester zegt nee",
      deck: "Wat doe je als de bezetter iets vraagt wat je niet wilt geven?",
      drawing: draw("stadhuis", "Tekening: het stadhuis van Gouda op een bijna leeg plein, een motor met zijspan bij de trap"),
      paras: ["stadhuis.refuse", "stadhuis.ypenburg", "stadhuis.landoorlog", "stadhuis.vorderen", "stadhuis.aanwijzingen", "stadhuis.arrest", { say: "En wie zit er dan op zijn stoel?" }, "stadhuis.nsb", "stadhuis.liera", "stadhuis.return"],
    },
    {
      headline: "Een commandant in De Zalm",
      paras: ["spoor.zalm.1940", "spoor.zalm.staf"],
    },
  ],
  15: [
    {
      headline: "Twee borden kwark",
      deck: "Wat eet een kind als er geen suiker meer is?",
      drawing: draw("kindervoeding", "Tekening: kinderen aan lange tafels in een kale fabriekshal, langs de muur lege kratten en zakken"),
      paras: ["bonera.stil", "bonera.kindervoeding", { say: "Wat krijgt een kind te eten als er geen suiker meer is?" }, "bonera.kwark", "bonera.kaartje"],
    },
    {
      headline: "Geen kind gestorven?",
      deck: "Drie bronnen, drie verhalen.",
      paras: ["hongerwinter.geenkind", "hongerwinter.comite", "hongerwinter.plaquette", { say: "Wie heeft gelijk? Misschien tellen ze niet dezelfde mensen." }, "hongerwinter.burgemeester"],
    },
    {
      headline: "Een vuilnisauto in het donker",
      paras: ["hongerwinter.vuilnisauto"],
    },
    {
      headline: "De fabriek daarna",
      paras: ["bonera.later"],
    },
  ],
  16: [
    {
      headline: "Het voetbal ging door",
      deck: "Wat doe je op zondag, in een bezet land?",
      drawing: draw("voetbal", "Tekening: toeschouwers in jassen leunen op een houten hek langs een modderig veld, van achteren gezien"),
      paras: ["voetbal.door", { say: "Maar waar haal je nog voetbalschoenen vandaan?" }, "voetbal.schoenen", "voetbal.leer", "voetbal.stop"],
    },
    {
      headline: "Wie mocht er nog meedoen?",
      paras: ["voetbal.joden"],
    },
    {
      headline: "Voetbal op zaterdag",
      paras: ["voetbal.eenbond", "voetbal.jodanboys"],
    },
  ],
  17: [
    {
      headline: "Een zeilweek in de oorlog",
      deck: "Wat er in het archief bewaard is gebleven.",
      drawing: draw("zeilweek", "Tekening: kleine houten zeilboten met witte zeilen op een plas met riet, een boei op de voorgrond"),
      paras: ["zeil.archief", "zeil.vereniging", { say: "Maar was het die zomers op het water echt zo gewoon?" }, "zeil.elfhoeven"],
      dispute: "zeilweek",
    },
    {
      headline: "Waar werd gezeild?",
      paras: ["zeil.plas"],
    },
  ],
  14: [
    {
      headline: "Brood uit Zweden",
      deck: "Wit brood, na een lange winter. Maar waar kwam het vandaan?",
      drawing: draw("markt", "Tekening: een rij mensen in winterjassen voor een winkel, op de toonbank ronde broden"),
      paras: ["markt.hunger", "manna.gouda", "brood.ships", "brood.portie", "brood.gouda"],
    },
    {
      headline: "Kinderen naar het oosten",
      paras: ["kinderen.ikb"],
    },
  ],
};

/** Every fact a newspaper uses, for the register checks. */
export const paperFacts = (id: number): FactId[] => (PAPERS[id] ?? []).flatMap((a) => a.paras.filter((p): p is FactId => typeof p === "string"));
