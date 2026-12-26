import { HW } from "./layout";
import { COURSE } from "./sim";

/** From the middle of the boat to the tip of an oar held straight out (m). */
const REACH = 2.9;

const smooth = (v: number) => {
  const k = Math.max(0, Math.min(1, v));
  return k * k * (3 - 2 * k);
};

/** Open water on that side, from the middle of the canal: up to the quay, or up to a boat moored within `reach` metres. */
export function openTo(z: number, side: 1 | -1, reach: number): number {
  let wall = HW - 0.15;
  for (const m of COURSE.moored) {
    if (m.x * side < 0) continue;
    // `r` is how close the middle of our boat can come: half our own width and half of theirs
    wall += (Math.abs(m.x) - (m.r - 0.75) - wall) * smooth((m.half + reach - Math.abs(z - m.z)) / 1.8);
  }
  return wall;
}

/** How far an oar has to trail (radians from straight out) to clear the quay, or a moored boat, on that side. */
export const trail = (s: { x: number; z: number }, side: 1 | -1) =>
  Math.acos(Math.max(0.1, Math.min(1, (openTo(s.z, side, 3.4) - side * s.x) / REACH)));

/** The oar at this moment of the stroke: the full `sweep` in open water, less and further back where there is no room. */
export const swing = (sweep: number, trailing: number) => {
  const tight = smooth(trailing / 0.4);
  return sweep * (1 - 0.7 * tight) - trailing * tight;
};
