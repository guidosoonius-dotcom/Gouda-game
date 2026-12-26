/** The line under a trace or story ("Bronnen: …"), worked out from the register, so it never runs behind the facts. */
import { REFS, type RefId } from "./refs";
import { FACTS, type Fact, type FactId } from "./sources";

/** Who made a source, as short as a line needs: the publisher, without the route it reached us by. */
const maker = (id: RefId) =>
  REFS[id].by
    .replace(/, (via|met) .*$/, "")
    .replace(/^.*Die Goude$/, "Die Goude")
    .replace(/^Rijksinstituut voor Oorlogsdocumentatie$/, "RIOD")
    .replace(/^Stichting Gouds/, "Gouds")
    .replace(/^Canon van Nederland$/, "Canon van Gouda");

/** Everyone behind these facts, the one behind most of them first. */
export function sourcesLine(facts: FactId[]): string {
  const count = new Map<string, number>();
  for (const id of facts) for (const name of new Set(((FACTS[id] as Fact).refs ?? []).map(maker))) count.set(name, (count.get(name) ?? 0) + 1);
  const names = [...count].sort((a, b) => b[1] - a[1]).map(([name]) => name);
  return `${names.length === 1 ? "Bron" : "Bronnen"}: ${names.join(", ")}`;
}
