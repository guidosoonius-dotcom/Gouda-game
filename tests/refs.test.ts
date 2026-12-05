import { describe, expect, it } from "vitest";
import { REFS, siteOf, type Ref, type RefId } from "@/data/refs";
import { FACTS, type Fact } from "@/data/sources";

const facts = Object.entries(FACTS) as [string, Fact][];
const refs = Object.entries(REFS) as [RefId, Ref][];

describe("clickable sources (feedback point 3)", () => {
  it("gives every fact with a known source at least one reference, and none to the unknown ones", () => {
    for (const [id, f] of facts) {
      const open = f.source.startsWith("nog te bepalen");
      expect(open ? (f.refs ?? []).length : (f.refs ?? []).length > 0, id).toBe(open ? 0 : true);
      expect(new Set(f.refs).size, id).toBe((f.refs ?? []).length);
    }
  });

  it("uses every reference in the register", () => {
    const used = new Set(facts.flatMap(([, f]) => f.refs ?? []));
    expect(refs.map(([id]) => id).filter((id) => !used.has(id))).toEqual([]);
  });

  it("links only over https, and marks catalogue searches as such", () => {
    for (const [id, r] of refs) {
      if (!r.url) continue;
      expect(r.url.startsWith("https://"), id).toBe(true);
      expect(siteOf(r.url).length, id).toBeGreaterThan(3);
      if (r.url.includes("worldcat.org") || r.url === "https://samh.nl/archieven") expect(r.catalog, id).toBe(true);
    }
  });

  it("no longer cites pages that turned out not to exist", () => {
    const text = facts.map(([, f]) => f.source).join("\n");
    for (const gone of ["Goudsche Machinale Kaarsenfabriek", "Spoorwegstaking (1944)", "Strenge winters", "R&Z Gouda"]) expect(text).not.toContain(gone);
  });
});
