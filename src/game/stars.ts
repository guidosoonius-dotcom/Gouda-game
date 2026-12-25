/**
 * Stars: one for finishing a game, two and three for playing it well. Pure functions of what a game
 * reports at its end, so a bot can check them (tests/stars.test.ts). Stars measure skill only, never a
 * choice: whoever gives the last bread away or takes Kees along can still get three. Chapter 3, the
 * synagogue and the card at Bonera have no stars at all (CLAUDE.md rule 8 and the tone of those places).
 */
import { TUNING } from "./tuning";

export type Stars = 1 | 2 | 3;

/** Games that give stars, by chapter or side-story id, with the name shown on the card. */
export const STAR_GAMES: Record<number, string> = {
  1: "Glas inpakken",
  2: "Over de daken",
  4: "Nachtvaart",
  5: "Vluchtspoor",
  7: "De rit",
  11: "Het huis vult zich",
  12: "Op het bureau",
  14: "Achter de toonbank",
  16: "Een veter voor de bal",
  17: "Rond de boeien",
};
export const starGameIds = Object.keys(STAR_GAMES).map(Number);

/** What each star stands for, per game: shown under the stars so a player knows what to aim for. */
export const STAR_RULES: Record<number, [string, string, string]> = {
  1: ["Alle kisten dicht", "Zonder Willems hulp", "Zonder hulp, binnen één schokgolf"],
  2: ["Aan de overkant", "Op tijd, voor de spertijd", "Helemaal ongezien"],
  4: ["Aangekomen", "Zonder omweg", "Helemaal ongezien"],
  5: ["In de kelder", "Een deel van de straat mee", "Iedereen op tijd binnen"],
  7: ["Bij de molen", "Hoogstens twee zakken gevallen", "Geen zak gevallen"],
  11: ["Alle kamers ingericht", "Weinig verplaatst", "Bijna niets verplaatst"],
  12: ["De week door", "Niet overgeplaatst", "Niemand merkte iets"],
  14: ["De rij geholpen", "Bijna alle bonnen goed", "Alle bonnen goed, margarine precies"],
  16: ["Een veter voor de bal", "Weinig omwegen", "Geen enkele ruil te veel"],
  17: ["Binnen", "Weinig slagen verspild", "De snelste koers"],
};

const S = () => TUNING.stars;

export const packingStars = (helped: boolean, rumbles: number): Stars => (helped ? 1 : rumbles <= S().packingRumbles ? 3 : 2);
export const roofStars = (o: "ongezien" | "gezien" | "telaat"): Stars => (o === "ongezien" ? 3 : o === "gezien" ? 2 : 1);
export const canalStars = (o: "stil" | "gezien" | "omweg"): Stars => (o === "stil" ? 3 : o === "gezien" ? 2 : 1);
/** `brought`: people who came along with you; arriving alone is the first star, not the second. */
export const bikeStars = (o: "allen" | "enkelen" | "telaat", brought = 1): Stars => (o === "allen" ? 3 : o === "enkelen" && brought > 0 ? 2 : 1);
/** Only the sacks that fell off count: the ones you gave away never do. */
export function rideStars(fallen: number): Stars {
  const [three, two] = S().rideFallen;
  return fallen <= three ? 3 : fallen <= two ? 2 : 1;
}
export const bureauStars = (o: "stil" | "lijstje" | "weg"): Stars => (o === "stil" ? 3 : o === "lijstje" ? 2 : 1);

/** `moves`: placements over all rooms; `tokens`: children placed in all rooms. */
export function roomsStars(moves: number, tokens: number): Stars {
  const [three, two] = S().roomsMovesPerToken;
  return moves <= tokens * three ? 3 : moves <= tokens * two ? 2 : 1;
}

/** Only the coupons and the scales count: the bread you gave away without a coupon does not. */
export function toonbankStars(wrong: number, over: number): Stars {
  const [three, two] = S().toonbankWrong;
  if (wrong <= three && over <= S().toonbankOver) return 3;
  return wrong <= two ? 2 : 1;
}

/** Keep the best result of every attempt. */
export const best = (old: number | undefined, now: Stars): Stars => Math.max(old ?? 0, now) as Stars;
