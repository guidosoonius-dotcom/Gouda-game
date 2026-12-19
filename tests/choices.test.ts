import { SIDES } from "@/data/sides";
import { describe, expect, it } from "vitest";
import {
  CHOICES,
  ECHOES,
  EPILOGUE,
  RIDE,
  playOrder,
  OUTCOMES,
  applyChoice,
  applyOutcome,
  danglingEchoes,
  echoesFor,
  unreadChoiceValues,
} from "@/game/choices";
import { CHAPTERS } from "@/data/chapters";
import { satchelItems } from "@/data/satchel";

describe("choice system", () => {
  it("every option of every dilemma echoes in a later chapter", () => {
    expect(unreadChoiceValues()).toEqual([]);
  });

  it("echoes only reference flags and values that exist", () => {
    expect(danglingEchoes()).toEqual([]);
  });

  it("echoes never surface before their flag can be set", () => {
    for (const e of ECHOES) {
      // "ch4.x" is set in chapter 4; "side12.x" in a side story, which opens after the chapter it follows
      const side = e.when.flag.match(/^side(\d+)\./);
      // "ch6.x" is set in the Natura ride (id RIDE), which comes after chapter 5 and before the epilogue
      const setIn = side ? SIDES.find((s) => s.id === Number(side[1]))!.side!.after : e.when.flag.startsWith("ch6.") ? RIDE : Number(e.when.flag.slice(2, 3));
      expect(playOrder(e.chapter), e.id).toBeGreaterThan(playOrder(setIn));
      expect(playOrder(e.chapter), e.id).toBeLessThanOrEqual(playOrder(EPILOGUE));
    }
  });

  it("choice ids are unique and belong to an existing chapter", () => {
    const ids = CHOICES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CHOICES) {
      expect(CHAPTERS.some((ch) => ch.id === c.chapter), c.id).toBe(true);
      expect(c.A.value).not.toBe(c.B.value);
    }
  });

  it("applyChoice stores the option value without mutating", () => {
    const before = {};
    const after = applyChoice(before, "ch1.pass", "A");
    expect(after).toEqual({ "ch1.pass": "student" });
    expect(before).toEqual({});
    expect(applyChoice(after, "ch1.pass", "B")["ch1.pass"]).toBe("glazen");
  });

  it("echoesFor returns exactly the echoes matching the flags", () => {
    const flags = applyOutcome(applyChoice({}, "ch1.pass", "B"), "ch1.task", "willem");
    expect(echoesFor(2, flags).map((e) => e.id).sort()).toEqual(["pass-glazen-key", "task-willem-tease"]);
    expect(echoesFor(2, flags, "route").map((e) => e.id)).toEqual(["pass-glazen-key"]);
    expect(echoesFor(4, flags).map((e) => e.id)).toEqual(["pass-glazen-marie"]);
    expect(echoesFor(4, applyChoice({}, "ch1.pass", "A")).map((e) => e.id)).toEqual(["pass-student-note"]);
  });

  it("every task outcome of a playable chapter changes that chapter's own story", () => {
    const ch1 = CHAPTERS[0].mirror!;
    const variants = new Set<string>();
    for (const task of OUTCOMES["ch1.task"]) {
      for (const pass of ["student", "glazen"]) {
        const story = ch1.story({ "ch1.task": task, "ch1.pass": pass });
        variants.add(story.headline + story.body);
      }
    }
    expect(variants.size).toBe(4);
  });

  it("the brother's choice and the outcome of the crossing give six different newspapers", () => {
    const ch4 = CHAPTERS.find((c) => c.id === 4)!.mirror!;
    const variants = new Set<string>();
    for (const task of OUTCOMES["ch4.task"]) {
      for (const broer of ["mee", "achter"]) {
        const story = ch4.story({ "ch4.task": task, "ch4.broer": broer });
        variants.add(story.headline + story.body);
      }
    }
    expect(variants.size).toBe(6);
  });

  it("every choice, whichever way it went, is remembered on the Markt in May 1945", () => {
    for (const c of CHOICES) {
      for (const key of ["A", "B"] as const) {
        const flags = applyChoice({}, c.id, key);
        expect(echoesFor(EPILOGUE, flags, "epilogue").length, `${c.id}=${c[key].value}`).toBe(1);
      }
    }
  });

  it("a playable chapter is complete: a scene, one dilemma, a task and a newspaper", () => {
    for (const ch of CHAPTERS.filter((c) => c.status === "playable" && c.task !== "witness")) {
      expect(ch.pages[0]?.kind, ch.title).toBe("scene");
      // the ride's dilemma is played on the road (people ask for a sack), stored as the outcome ch6.gegeven
      expect(ch.pages.filter((p) => p.kind === "dilemma").length + (ch.taskChoice || ch.task === "ride" ? 1 : 0), ch.title).toBe(1);
      expect(ch.pages.filter((p) => p.kind === "task").length, ch.title).toBe(1);
      expect(ch.mirror, ch.title).toBeDefined();
    }
  });

  it("every dilemma on a dossier page is a registered choice of that chapter", () => {
    for (const ch of CHAPTERS) {
      for (const page of ch.pages) {
        if (page.kind !== "dilemma") continue;
        expect(CHOICES.find((c) => c.id === page.choice)?.chapter).toBe(ch.id);
      }
    }
  });
});

describe("satchel", () => {
  it("is empty before the first chapter and fills from progress", () => {
    expect(satchelItems([], {})).toEqual([]);
    const kept = satchelItems([1], { "ch1.pass": "glazen" });
    expect(kept.map((i) => i.id)).toEqual(["krant-1", "bron-1", "pass"]);
    const gave = satchelItems([1], { "ch1.pass": "student" });
    expect(gave.map((i) => i.id)).toEqual(["krant-1", "bron-1"]);
  });

  it("labels invented objects as fiction", () => {
    const pass = satchelItems([1], { "ch1.pass": "glazen" }).find((i) => i.id === "pass")!;
    expect(pass.fiction).toBe(true);
  });
});
