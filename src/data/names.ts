/**
 * The people of Oosthaven 31 for whom a stone lies in front of the house (chapter 3), with their age when they
 * died. Real people: never add, drop or change a name without two sources (fact `oosthaven.namen`).
 *
 * Checked one by one in December 2026 in three lists: the Joods Monument (residents, years of birth and death),
 * the Gouds Metaheerhuis (names and ages) and Gouda 40-45 (all victims of the town). Fifty-five of the
 * sixty-four are written the same in all three; for the others the spelling and the age of the Joods Monument
 * count (`docs/research/feitencontrole.md`). The order is that of the Metaheerhuis: by name, couples together.
 */
export interface Remembered {
  name: string;
  age: number;
}

export const OOSTHAVEN_NAMES: Remembered[] = [
  { name: "Schafte Adler", age: 86 },
  { name: "Amalie Adler-Herz", age: 79 },
  { name: "Isaak Alter", age: 55 },
  { name: "Jacob Levy van Baren", age: 76 },
  { name: "Lina Benjamin-Bender", age: 73 },
  { name: "Rosa ten Brink", age: 46 },
  { name: "David van Buuren", age: 78 },
  { name: "Jannetta Cohen-Mainzer", age: 81 },
  { name: "Helena Cohen-Markens", age: 69 },
  { name: "Ida Cohen-Wallach", age: 46 },
  { name: "Betje Boena van Dam-Frank", age: 67 },
  { name: "Leopold Davids", age: 70 },
  { name: "Julie Davids-Cohen", age: 67 },
  { name: "Paulina Elzas-Gersons", age: 93 },
  { name: "Catharina Jacoba Gersons-Salomon", age: 77 },
  { name: "Reintje Gompers-Beem", age: 74 },
  { name: "Markus Grunwerg", age: 40 },
  { name: "Grietje Haalman-Minco", age: 81 },
  { name: "Kaatje van Hasselt-Bernard", age: 71 },
  { name: "Lion Heijmans", age: 80 },
  { name: "Henri Heijmans", age: 76 },
  { name: "Antje Heijmans-van Kloeten", age: 82 },
  { name: "Elias Herzenberg", age: 74 },
  { name: "Frieda Herzenberg-Ettlinger", age: 58 },
  { name: "Julius Hirschberg", age: 39 },
  { name: "Samuël Khan", age: 74 },
  { name: "Bertha van der Kuijp-de Groot", age: 75 },
  { name: "Grete Lang", age: 36 },
  { name: "Sara Lange-Biberfeld", age: 71 },
  { name: "Levi de Leeuw", age: 81 },
  { name: "Elisabeth de Leeuw-de Leeuw", age: 82 },
  { name: "Lilli Marie de Leeuw-Dreijfus", age: 23 },
  { name: "Helena de Levie", age: 35 },
  { name: "Emma Levy-Mildenberg", age: 80 },
  { name: "Heintje Limburg-de Vries", age: 81 },
  { name: "Zirje Hudy Adele Linder-Sommer", age: 68 },
  { name: "Ruth Loewy", age: 21 },
  { name: "Judith van Maarsen", age: 64 },
  { name: "Bertus Samuel Meijer", age: 27 },
  { name: "Jacoba Keetje Meijer", age: 20 },
  { name: "Louise Michaelis-Schmul", age: 70 },
  { name: "Margarete Michelson", age: 41 },
  { name: "Lea Minco-Schweiger", age: 76 },
  { name: "Manus Minco", age: 79 },
  { name: "Roza Palm", age: 39 },
  { name: "Eva Piller-de Vrede", age: 90 },
  { name: "Emma Roos-Alexander", age: 77 },
  { name: "Anna Rosenfeld", age: 58 },
  { name: "Babette Schönfeld-Adelsdorfer", age: 74 },
  { name: "Gustav Seemann", age: 63 },
  { name: "Annetta Seijffers-de Jong", age: 69 },
  { name: "Antonie Selig-Kahn", age: 69 },
  { name: "Henriette Simons", age: 85 },
  { name: "Marie Spier-Rosenfeld", age: 74 },
  { name: "Eva Stranders", age: 90 },
  { name: "Saartje Vroman", age: 72 },
  { name: "Helena Wagenaar-Duizend", age: 76 },
  { name: "Rebekka Weil-Weil", age: 81 },
  { name: "Jacob Simon Weijl", age: 71 },
  { name: "Bernard Marcel Weill", age: 56 },
  { name: "Mientje Wijnberg-Groenberg", age: 74 },
  { name: "Rozette de Wolf", age: 80 },
  { name: "Mietje de Wolf", age: 72 },
  { name: "Saartje Zeelander-Morel", age: 82 },
];

/**
 * The six people the page of the synagogue tells about who did not come back: four children from the little Jewish
 * school, their teacher, and the woman who worked in the teacher's home. Names and ages stand in the Joods Monument
 * and in Gouda 40-45 (Margarete: Gouds Metaheerhuis and Gouda 40-45); facts `school.kinderen`, `carla.dood` and
 * `dieckhoff.dood`. Children first, then by age.
 */
export const SCHOOL_NAMES: Remembered[] = [
  { name: "Moses Schenkolewski", age: 8 },
  { name: "Mirjam Schenkolewski", age: 9 },
  { name: "Helga Kahlenberg", age: 10 },
  { name: "John Beek", age: 10 },
  { name: "Jetje Carla Mogendorff", age: 23 },
  { name: "Margarete Dieckhoff", age: 38 },
];
