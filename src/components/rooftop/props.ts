/**
 * Small things that make the roofs lived in (Polyfork models, see assets/polyfork.json): weathervanes on
 * some chimneys, roof ladders on the pitched roofs, washing, barrels and a hatch on the flat ones and one
 * cat on a ridge. Pure scenery: the simulation never sees them, so they keep away from the courier's line.
 */
import type { ModelName } from "@/components/canal/Kit";
import { CHIMNEY_Z, HOUSES, RIDGE_Z, roofAt, type RoofHouse } from "./layout";
import { ROOF } from "./sim";

export interface Prop {
  name: ModelName;
  x: number;
  y: number;
  z: number;
  yaw: number;
  s: number;
  /** Rotation about x in radians (a ladder lying on a slope). */
  tilt?: number;
}

/** Height of a chimney above the roof it stands on (the smoke in RoofLife starts here). */
const CHIMNEY_H = 2.75;
/** Chimneys that carry a weathervane: three of the thirteen, spread over the run. */
const VANES = [1, 5, 9];
/** Where the cat sits: the first pitched roof from here on. */
const CAT_X = 34;
/** Props on a flat roof stand this far behind the chimneys' line, so the chimneys never hide them. */
const FLAT_Z = { line: -3.9, barrels: -3.6, hatch: -4.3 };

const played = () => HOUSES.filter((h) => h.x1 > ROOF.covers[0] && h.x0 < ROOF.covers[ROOF.covers.length - 1]);
const centre = (h: RoofHouse) => (h.x0 + h.x1) / 2;

export function roofProps(): Prop[] {
  const out: Prop[] = [];

  for (const i of VANES) {
    const x = ROOF.covers[i];
    out.push({ name: "windvaan", x, y: roofAt(x, RIDGE_Z - CHIMNEY_Z) - 0.05 + CHIMNEY_H, z: CHIMNEY_Z, yaw: i * 1.9, s: 1 });
  }

  // a ladder on every second pitched roof, lying on the near slope with its foot at the gutter
  const pitched = played().filter((h) => h.kind !== "dakhuis_plat");
  pitched
    .filter((_, i) => i % 2 === 1)
    .forEach((h, i) => {
      const x = centre(h) + (i % 2 ? 1.4 : -1.4);
      const foot = 3.4;
      out.push({
        name: "dakladder",
        x,
        y: h.ridge - h.slope * foot + 0.12,
        z: RIDGE_Z + foot,
        yaw: 0,
        s: 1,
        // the ladder's up axis points up the slope: toward the ridge, so -z
        tilt: -Math.atan(1 / h.slope),
      });
    });

  // flat roofs: washing at one side, barrels or the hatch at the other
  played()
    .filter((h) => h.kind === "dakhuis_plat")
    .forEach((h, i) => {
      const c = centre(h);
      out.push({ name: "waslijn", x: c + 2.3, y: h.ridge, z: FLAT_Z.line, yaw: 0, s: 1.1 });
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
