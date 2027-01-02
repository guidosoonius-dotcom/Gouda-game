/** What the screen says during the run: one line at a time, the most urgent first. */
import { TUNING } from "@/game/tuning";
import { BIRDS, TILES } from "./course";
import { GUTTER, RIDGE_Z } from "./layout";
import { isStill, type RoofSim } from "./sim";
import { onLadder } from "./steer";

const T = TUNING.rooftop;

/** What you can hear of the patrol in the street: nothing, steps, steps that stopped, or a torch along the gutter. */
export type Boots = "ver" | "lopen" | "stil" | "lamp";

export interface RoofHudState {
  timeLeft: number;
  noise: number;
  seen: number;
  /** You stand in a light; and the guard has seen you: seconds left to get out of it. */
  lit: boolean;
  hide: number;
  caught: number;
  boots: Boots;
  raid: boolean;
  line: string;
}
export const ROOF_HUD_START: RoofHudState = { timeLeft: T.time, noise: 0, seen: 0, lit: false, hide: 0, caught: 0, boots: "ver", raid: false, line: "" };

export function bootsOf(s: RoofSim): Boots {
  if (s.raid !== null || Math.abs(s.patrol.x - s.x) > T.patrol.near) return "ver";
  return s.patrol.mode === "walk" ? "lopen" : s.patrol.mode === "halt" ? "stil" : "lamp";
}

/** The first thing to know, and what there is to know about each kind of roof: for you alone and from Kees. */
const HOW = "Sleep omhoog. Een klein stukje is sluipen, ver is rennen.";
const HOW_ONE = "Houd de knop vast om te gaan. Laat los als het licht komt.";
const ROOFS: [until: number, alone: string, kees: string][] = [
  [7, HOW, "‘Zachtjes. Ik weet de weg.’"],
  [13, "Laat los als het licht komt. Wie stil ligt, lijkt een schoorsteen.", "‘Komt het licht? Dan liggen, en niet bewegen.’"],
  [31.3, "Vlak onder de nok is het donker, aan de kant van de straat.", "‘Onder de nok schijnt het licht over ons heen.’"],
  [51.4, "Een laag dak: alleen bij de goot is het donker. Daaronder lopen ze.", "‘Hier is het pas donker bij de goot. Maar daar hoor je de laarzen.’"],
  [69.7, "Plat dak. Schuil achter de was en de schoorstenen.", "‘Achter de lakens. Daar komt het licht niet.’"],
  [90, "Twee zoeklichten nu. Blijf in het donker.", "‘Nog drie daken. Vader zit nog te drukken.’"],
  [999, "Daar is het dakraam.", "‘Daar! Dat raam!’"],
];
/** Why you stand still at an alley. */
function stopLine(s: RoofSim, dz: number) {
  const kees = !!s.kees;
  if (s.stop === "edge") return "Een steeg. Sleep ver naar voren, dan spring je.";
  if (s.stop === "kees") return "Kees springt eerst. Dan trekt hij jou op.";
  if (s.stop === "high") return "De overkant is hier te hoog. Ga hoger op het dak staan.";
  if (kees) return "Te breed. Ga naar de nok: Kees trekt je op.";
  return dz < 0.9 ? "Te breed om te halen. Of toch? Iets lager ligt een ladder." : "Te breed. Hogerop ligt een ladder.";
}

/** `one`: with one button you choose when to go, not where; then there is nothing to say about the way. */
export function lineOf(s: RoofSim, one = false): string {
  const dz = s.z - RIDGE_Z, kees = !!s.kees, still = isStill(s);
  if (s.hide > 0) return kees ? "‘Ze zien ons! Weg uit het licht!’" : "Gezien! Weg uit het licht!";
  if (s.me.doing === "hang") return kees ? "‘Pak mijn hand. Ik trek je op.’" : "Je hangt aan de goot. Optrekken…";
  if (s.raid !== null) return s.raid < 3.4 ? "Een overvalwagen! Hij rijdt naar Hendrik. Rennen!" : "Harder! Jij moet er eerder zijn.";
  if (s.seen > 0.2 && s.me.doing === "air") return "Het licht! Ga liggen zodra je landt.";
  if (s.seen > 0.2) return still ? "Stil… niet ademen." : "Het licht! Laat los en blijf liggen.";
  if (dz > 2.6 && bootsOf(s) === "stil") return "De laarzen staan stil. Ze luisteren.";
  if (dz > 2.6 && bootsOf(s) === "lamp") return "Een zaklamp langs de goot. Wacht tot ze doorlopen.";
  if (onLadder(s.x, dz)) return "De ladder. Rustig, sport voor sport.";
  if (s.stop === "kees" || (s.stop && !one)) return stopLine(s, dz);
  if (s.noise > T.noise.heard) return "Te veel lawaai. Het licht komt kijken.";
  const near = (q: { x: number; dz: number }, wide: number) => q.x > s.x - 0.2 && q.x < s.x + 3.6 && Math.abs(q.dz - dz) < wide;
  if (TILES.some((q, i) => s.tiles[i] < 2 && near(q, 0.7))) return one ? "Een losse pan. Heel voorzichtig." : kees ? "‘Kijk uit, losse pan. Zachtjes.’" : "Losse pannen. Hier sluipen.";
  if (!one && BIRDS.some((q, i) => !s.birds[i] && near(q, 2))) return kees ? "‘Duiven. Loop eromheen.’" : "Slapende duiven. Loop er met een boog omheen.";
  if (dz > GUTTER - 0.5 && bootsOf(s) === "lopen") return "Onder je lopen ze. Zink klinkt ver.";
  if (s.x < 3.5 || (one && s.x < 9)) return one ? HOW_ONE : HOW;
  const [, alone, his] = ROOFS.find(([until]) => s.x < until)!;
  return kees ? his : alone;
}

export const hudOf = (s: RoofSim, one = false): RoofHudState => ({
  timeLeft: s.timeLeft, noise: s.noise, seen: s.seen, lit: s.lit > 0.12, hide: s.hide, caught: s.caught, boots: bootsOf(s), raid: s.raid !== null, line: lineOf(s, one),
});

/** 19:52 at the start, 20:00 when the time is up. */
export function clockOf(timeLeft: number) {
  const m = 52 + Math.floor((480 * (1 - Math.min(1, timeLeft / T.time))) / 60 + 1e-6);
  return m >= 60 ? "20:00" : `19:${m}`;
}

/** Too late is the clock, the van that got there first, or roofs where every light is looking for you. */
const whyLate = (s: RoofSim) => (s.caught >= T.maxCaught ? "gejaagd" : s.timeLeft <= 0 ? "klok" : "wagen");
const LATE = {
  klok: { line: "De klok slaat acht.", title: "De klok slaat acht", body: "Te laat voor de daken. Je neemt de steeg en bonst op de achterdeur, terwijl aan de voorkant al wordt aangebeld." },
  wagen: { line: "Onder je piepen de remmen.", title: "De overvalwagen was eerder", body: "Ze staan al voor de deur. Je laat je zakken in de steeg en bonst op de achterdeur, terwijl aan de voorkant wordt aangebeld." },
  // seen three times: the clock has not run out, but the roofs are no longer safe
  gejaagd: { line: "Alle lichten zoeken nu naar jou.", title: "De daken zijn niet meer veilig", body: "Alle lichten zoeken nu naar jou. Je laat je zakken in een steeg, wacht tot de laarzen voorbij zijn en bonst op de achterdeur, terwijl aan de voorkant al wordt aangebeld." },
};
/** What is said when somebody has to leave the roofs. */
export const lateLine = (s: RoofSim) => LATE[whyLate(s)].line;
/** The card after the run. */
export function endingOf(s: RoofSim): { title: string; body: string } {
  if (s.outcome === "telaat") return LATE[whyLate(s)];
  if (s.outcome === "gezien") return { title: "Gezien, maar op tijd", body: "Beneden klinkt een fluit. Je laat je door het dakraam zakken. ‘Controle,’ zeg je. Meer is niet nodig." };
  return { title: "Niemand keek omhoog", body: "Je tikt op het dakraam. Hendrik kijkt op van de pers en begrijpt het meteen." };
}
