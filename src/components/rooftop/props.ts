/**
 * Small things that make the roofs lived in (Polyfork models, see assets/polyfork.json): weathervanes on
 * some chimneys, barrels and a hatch on the flat roofs and one cat on a ridge. Pure scenery: the simulation never sees them, so they keep away from the courier's line.
 */
import type { ModelName } from "@/components/canal/Kit";
import { CHIMNEY_Z, HOUSES, RIDGE_Z, roofAt, type RoofHouse } from "./layout";
import { CHIMNEYS } from "./course";

export interface Prop {
  name: ModelName;
  x: number;
  y: number;
  z: number;
  yaw: number;
  s: number;
}

/** Height of a chimney above the roof it stands on (the smoke in RoofLife starts here). */
const CHIMNEY_H = 2.75;
/** Chimneys that carry a weathervane: three of the thirteen, spread over the run. */
const VANES = [1, 5, 9];
/** Where the cat sits: the first pitched roof from here on. */
const CAT_X = 34;
/** Props on a flat roof stand this far behind the chimneys' line, so the chimneys never hide them. */
const FLAT_Z = { barrels: -3.6, hatch: -4.3 };

const played = () => HOUSES.filter((h) => h.x1 > CHIMNEYS[0] && h.x0 < CHIMNEYS[CHIMNEYS.length - 1]);
const centre = (h: RoofHouse) => (h.x0 + h.x1) / 2;

export function roofProps(): Prop[] {
  const out: Prop[] = [];

  for (const i of VANES) {
    const x = CHIMNEYS[i];
    out.push({ name: "windvaan", x, y: roofAt(x, RIDGE_Z - CHIMNEY_Z) - 0.05 + CHIMNEY_H, z: CHIMNEY_Z, yaw: i * 1.9, s: 1 });
  }

  const pitched = played().filter((h) => h.kind !== "dakhuis_plat");

  // flat roofs: barrels or the hatch, behind the way across
  played()
    .filter((h) => h.kind === "dakhuis_plat")
    .forEach((h, i) => {
      const c = centre(h);
      if (i % 2 === 0) {
        out.push({ name: "ton", x: c - 2.3, y: h.ridge, z: FLAT_Z.barrels, yaw: 0.4, s: 1 });
        out.push({ name: "ton", x: c - 3.0, y: h.ridge, z: FLAT_Z.barrels - 0.5, yaw: 1.7, s: 1 });
      } else {
        out.push({ name: "dakluik", x: c - 2.4, y: h.ridge, z: FLAT_Z.hatch, yaw: Math.PI / 2, s: 1 });
      }
    });

  // one black cat on the ridge cap, just behind the courier's line, looking along the ridge
  const home = pitched.find((h) => h.x1 > CAT_X + 2) ?? pitched[0];
  const cx = Math.min(Math.max(CAT_X, home.x0 + 1.5), home.x1 - 1.5);
  out.push({ name: "kat", x: cx, y: home.ridge, z: RIDGE_Z - 0.35, yaw: Math.PI / 2, s: 1.8 });

  return out;
}
