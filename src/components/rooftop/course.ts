/**
 * The way over the roofs, from the attic behind the Waag to the skylight of the print shop. `x` runs along the row (m),
 * `dz` from the ridge toward the street (m). Each block of houses asks for something else:
 * 1. two plain roofs, to get the feel; 2. steep red ones: dark right under the ridge, but the tiles are loose there;
 * 3. low ones, where the searchlight reaches over the ridge and only the gutter is dark; 4. flat ones: nothing but
 * chimneys to hide behind; 5. after the widest alley the steep ones again, with both lights; 6. the last stretch.
 */
export const CHIMNEYS = [0, 9, 19, 27, 38, 47, 58, 66, 77, 88, 97, 108, 118];
/** The start, and where Willem's key gets you: two roofs further. */
export const START = [0.4, 19.6] as const;

export interface Alley {
  from: number;
  to: number;
}
export const ALLEYS: Alley[] = [
  { from: 13.1, to: 14.9 },
  { from: 31.4, to: 33.6 },
  { from: 51.5, to: 53.5 },
  { from: 69.8, to: 73.2 },
  { from: 101.65, to: 103.35 },
];
/** The widest one: from the ridge your hands just reach the other side; lower down lies a ladder. */
export const WIDE = 3;
export const LADDER = { alley: WIDE, dz: 1.32, half: 0.2 };

/** The two lookout towers behind the roofs (the lens is at TOWER.y, TOWER.z), and the stretch each of them watches. */
export const TOWERS = [
  { x: 38, from: 2, to: 80 },
  { x: 93, from: 69, to: 126 },
] as const;
export const TOWER = { y: 15.65, z: -11.8 };

/** Washing that nobody took in: sheets on a line, just behind the way over the flat roofs. Behind one the light does not reach. */
export const SHEETS = [
  { x: 54.8, w: 2.6 },
  { x: 62.0, w: 3.2 },
  { x: 66.9, w: 2.6 },
];

/** Loose tiles: whoever runs over one slips, whoever sneaks only makes it creak. */
export const TILES = [
  { x: 6.3, dz: 2.4 },
  { x: 16.1, dz: 1.5 }, { x: 19.6, dz: 1.35 }, { x: 23.9, dz: 1.6 }, { x: 27.9, dz: 1.4 },
  { x: 36.0, dz: 3.7 }, { x: 43.5, dz: 3.9 }, { x: 45.2, dz: 2.7 },
  { x: 78.2, dz: 1.55 }, { x: 82.2, dz: 1.4 }, { x: 83.5, dz: 2.7 }, { x: 87.8, dz: 1.5 }, { x: 97.3, dz: 1.5 },
];

/** Pigeons asleep: they fly up, with a noise, for whoever comes near in a hurry. */
export const BIRDS = [
  { x: 22.4, dz: 0, n: 3 },
  { x: 44.3, dz: 0, n: 4 },
  { x: 60.6, dz: 3.1, n: 4 },
  { x: 79.4, dz: 0, n: 3 },
  { x: 91.3, dz: 0, n: 4 },
];
