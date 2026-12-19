import { describe, expect, it } from "vitest";
import { decodeSave, encodeSave, type Progress } from "@/game/save";
import { CHOICES, OUTCOMES } from "@/game/choices";

describe("recovery code", () => {
  it("round-trips an empty game", () => {
    const p: Progress = { completed: [], flags: {} };
    expect(decodeSave(encodeSave(p))).toEqual(p);
  });

  it("round-trips every combination of choices for a finished game", () => {
    const n = CHOICES.length;
    for (let mask = 0; mask < 3 ** n; mask++) {
      const flags: Record<string, string> = {};
      let m = mask;
      for (const c of CHOICES) {
        const v = m % 3;
        m = Math.floor(m / 3);
        if (v === 1) flags[c.id] = c.A.value;
        if (v === 2) flags[c.id] = c.B.value;
      }
      const p: Progress = { completed: [1, 2, 3, 4, 5, 6], flags };
      expect(decodeSave(encodeSave(p))).toEqual(p);
    }
  });

  it("round-trips task outcomes", () => {
    for (const a of OUTCOMES["ch1.task"]) {
      for (const b of OUTCOMES["ch4.task"]) {
        const p: Progress = { completed: [1, 4], flags: { "ch1.task": a, "ch4.task": b } };
        expect(decodeSave(encodeSave(p))).toEqual(p);
      }
    }
  });

  it("round-trips the side stories", () => {
    const p: Progress = { completed: [1, 3, 11, 12, 14], flags: { "ch1.pass": "glazen" } };
    expect(decodeSave(encodeSave(p))).toEqual(p);
  });

  it("still restores a code written down before the side stories existed (version 1)", () => {
    // the empty game, as the satchel showed it in version 1
    expect(decodeSave("KG-10000-A")).toEqual({ completed: [], flags: {} });
  });

  it("round-trips the messenger's week at the town hall, and still reads a code from before it (version 2)", () => {
    for (const bode of OUTCOMES["side12.bode"]) {
      const p: Progress = { completed: [1, 12], flags: { "side12.bode": bode, "ch4.task": "omweg" } };
      expect(decodeSave(encodeSave(p))).toEqual(p);
    }
    expect(decodeSave("KG-T01043-E")).toEqual({ completed: [1, 2, 11, 12], flags: { "ch1.pass": "glazen", "ch2.task": "gezien" } });
  });

  it("round-trips the counter at the Markt, and still reads a code from before it (version 3)", () => {
    for (const brood of OUTCOMES["side14.brood"]) {
      const p: Progress = { completed: [1, 14], flags: { "side14.brood": brood, "side12.bode": "stil" } };
      expect(decodeSave(encodeSave(p))).toEqual(p);
    }
    // written by version 3, before the counter had an outcome
    expect(decodeSave("KG-V0106A1-0")).toEqual({ completed: [1, 2, 12, 14], flags: { "ch1.pass": "glazen", "ch2.task": "telaat", "side12.bode": "lijstje" } });
  });

  it("round-trips the card at the Kindervoeding, and still reads codes from before it (versions 1 to 4)", () => {
    for (const kaartje of OUTCOMES["side15.kaartje"]) {
      const p: Progress = { completed: [1, 2, 14, 15], flags: { "side15.kaartje": kaartje, "side14.brood": "kok", "side12.bode": "stil" } };
      expect(decodeSave(encodeSave(p))).toEqual(p);
    }
    // written by version 4, before the Kindervoeding
    expect(decodeSave("KG-W000485-4")).toEqual({ completed: [1, 2, 14], flags: { "side14.brood": "kok", "ch2.task": "gezien", "side12.bode": "lijstje" } });
  });

  it("round-trips the stars, boy or girl and the choice about Bert, and still reads a code from before them (version 5)", () => {
    const p: Progress = { completed: [1, 2, 3], flags: { "ch2.bert": "onderduik", hero: "meisje", "ch2.task": "ongezien" }, stars: { 1: 2, 2: 3, 14: 1 } };
    expect(decodeSave(encodeSave(p))).toEqual(p);
    const q: Progress = { completed: [1, 2], flags: { "ch2.bert": "duitsland", hero: "jongen" } };
    expect(decodeSave(encodeSave(q))).toEqual(q);
    // written by version 5, before stars and the family
    expect(decodeSave("KG-XG0000R0-P")).toEqual({ completed: [1, 2, 15], flags: { "side15.kaartje": "gedeeld", "ch1.pass": "student" } });
  });

  it("round-trips Zondag op het veld and Zeilweek 1942 with their stars, and still reads a code from before them (version 6)", () => {
    const p: Progress = { completed: [1, 2, 16, 17], flags: { hero: "jongen" }, stars: { 2: 2, 16: 3, 17: 1 } };
    expect(decodeSave(encodeSave(p))).toEqual(p);
    // written by version 6, before the two side stories of everyday life
    expect(decodeSave("KG-Y110028J306-5")).toEqual({ completed: [1, 2, 3, 12, 15], flags: { "ch1.pass": "glazen", "ch2.bert": "onderduik", hero: "meisje" }, stars: { 1: 3, 12: 2, 14: 1 } });
  });

  it("round-trips the ride to the mill (chapter 6, id 7), and still reads a code from before it (version 7)", () => {
    for (const task of OUTCOMES["ch6.task"]) {
      for (const given of OUTCOMES["ch6.gegeven"]) {
        const p: Progress = { completed: [1, 5, 6, 7], flags: { "ch6.task": task, "ch6.gegeven": given }, stars: { 7: 2 } };
        expect(decodeSave(encodeSave(p))).toEqual(p);
      }
    }
    // written by version 7, the last with a 3-bit version and no escape
    expect(decodeSave("KG-Z010000030G4-J")).toEqual({ completed: [1, 2, 16], flags: { "ch1.pass": "glazen" }, stars: { 1: 3, 16: 2 } });
  });

  it("is short enough to write down", () => {
    expect(encodeSave({ completed: [1, 2, 3, 4, 5, 6, 11, 12, 13, 14], flags: { "side12.bode": "weg" } }).length).toBeLessThanOrEqual(20);
  });

  it("accepts sloppy typing: lower case, spaces, O for 0, I/L for 1", () => {
    const p: Progress = { completed: [1], flags: { "ch1.pass": "glazen", "ch1.task": "alleen" } };
    const code = encodeSave(p);
    expect(decodeSave(code.toLowerCase().replace(/-/g, " "))).toEqual(p);
    expect(decodeSave(code.replace(/0/g, "O").replace(/1/g, "l"))).toEqual(p);
  });

  it("rejects typos and garbage instead of restoring a wrong game", () => {
    const code = encodeSave({ completed: [1], flags: { "ch1.pass": "student" } });
    const body = code.split("-")[1];
    const wrong = body[0] === "A" ? "B" : "A";
    expect(decodeSave(`KG-${wrong}${body.slice(1)}-${code.split("-")[2]}`)).toBeNull();
    expect(decodeSave("")).toBeNull();
    expect(decodeSave("KG-HELLO")).toBeNull();
    expect(decodeSave("KG-ZZZZZZ-Z")).toBeNull();
  });
});
