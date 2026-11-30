import { describe, expect, it } from "vitest";
import { HOUSES, RIDGE_Z } from "@/components/rooftop/layout";
import { roofProps } from "@/components/rooftop/props";
import { ROOF } from "@/components/rooftop/sim";

const props = roofProps();
const houseOf = (x: number) => HOUSES.find((h) => x >= h.x0 && x <= h.x1);
const named = (n: string) => props.filter((p) => p.name === n);

describe("rooftop props", () => {
  it("has each kind of thing, and stays small", () => {
    for (const n of ["windvaan", "dakladder", "waslijn", "ton", "dakluik", "kat"]) expect(named(n).length, n).toBeGreaterThan(0);
    expect(props.length).toBeLessThan(30);
    expect(named("kat")).toHaveLength(1);
  });

  it("puts a weathervane only on a chimney of the run", () => {
    for (const p of named("windvaan")) expect(ROOF.covers).toContain(p.x);
  });

  it("puts every ladder on a pitched roof, washing, barrels and the hatch on flat ones", () => {
    for (const p of named("dakladder")) expect(houseOf(p.x)!.kind).not.toBe("dakhuis_plat");
    for (const n of ["waslijn", "ton", "dakluik"]) for (const p of named(n)) expect(houseOf(p.x)!.kind, n).toBe("dakhuis_plat");
  });

  it("keeps everything on its own roof, at its height", () => {
    for (const p of props.filter((q) => q.name !== "windvaan")) {
      const h = houseOf(p.x);
      expect(h, `${p.name} at ${p.x}`).toBeDefined();
      expect(p.y, p.name).toBeLessThanOrEqual(h!.ridge + 0.2);
      expect(p.y, p.name).toBeGreaterThan(h!.ridge - 4);
    }
  });

  it("stays off the courier's line (the cat sits just behind it)", () => {
    for (const p of props) expect(Math.abs(p.z - RIDGE_Z), `${p.name} at ${p.x}`).toBeGreaterThanOrEqual(0.3);
  });

  it("lays a ladder along the slope: its up axis tilts toward the ridge", () => {
    for (const p of named("dakladder")) {
      expect(p.tilt!).toBeLessThan(-0.5);
      expect(p.tilt!).toBeGreaterThan(-Math.PI / 2);
    }
  });
});
