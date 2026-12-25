import { afterEach, describe, expect, it } from "vitest";
import { applyAssist } from "@/game/assist";
import { bikeStars, rideStars } from "@/game/stars";
import { BIKE, CANAL, RIDE, ROOF, playBike, playCanal, playRide, playRoof } from "./players";

/**
 * Difficulty as a promise: a beginner gets through and wants another go, someone who does not look or
 * listen notices it, and someone who is good at it is rewarded. The players are simulations (players.ts);
 * the margins are wide, so ordinary tuning passes and a change that breaks a game does not.
 */
const RUNS = 60;
const many = <R>(play: (seed: number) => R) => Array.from({ length: RUNS }, (_, i) => play(i));
const share = <R>(runs: R[], test: (r: R) => boolean) => runs.filter(test).length / runs.length;
const mean = <R>(runs: R[], value: (r: R) => number) => runs.reduce((n, r) => n + value(r), 0) / runs.length;

afterEach(() => applyAssist(false));

describe("Nachtvaart, for players of different skill", () => {
  it("rowing on without looking or listening never stays unseen", () => {
    const runs = many((i) => playCanal(CANAL.tikker, i));
    expect(share(runs, (r) => r.outcome === "stil")).toBeLessThan(0.05);
  });

  it("a beginner mostly gets there, and the help mode takes the sting out", () => {
    expect(share(many((i) => playCanal(CANAL.beginner, i)), (r) => r.outcome === "omweg")).toBeLessThan(0.38);
    applyAssist(true);
    expect(share(many((i) => playCanal(CANAL.beginner, i)), (r) => r.outcome === "omweg")).toBeLessThan(0.15);
  });

  it("someone who listens to Marie mostly stays unseen, also with Jaap aboard", () => {
    expect(share(many((i) => playCanal(CANAL.goed, i)), (r) => r.outcome === "stil")).toBeGreaterThan(0.55);
    expect(share(many((i) => playCanal(CANAL.goed, i, 3)), (r) => r.outcome === "stil")).toBeGreaterThan(0.4);
  });

  it("lasts between one and two minutes", () => {
    for (const p of [CANAL.beginner, CANAL.goed]) {
      const t = mean(many((i) => playCanal(p, i)), (r) => r.time);
      expect(t).toBeGreaterThan(55);
      expect(t).toBeLessThan(120);
    }
  });
});

describe("Over de daken, for players of different skill", () => {
  it("running without looking gets you seen", () => {
    expect(share(many((i) => playRoof(ROOF.tikker, i)), (r) => r.outcome === "ongezien")).toBeLessThan(0.05);
  });

  it("a beginner who waits gets across in time", () => {
    const runs = many((i) => playRoof(ROOF.beginner, i));
    expect(share(runs, (r) => r.outcome === "ongezien")).toBeGreaterThan(0.7);
    expect(share(runs, (r) => r.outcome === "telaat")).toBeLessThan(0.05);
  });

  it("Kees can be trusted: go when he whispers and you stay in the dark", () => {
    for (const p of [ROOF.beginner, ROOF.gemiddeld, ROOF.goed]) {
      expect(share(many((i) => playRoof(p, i, true)), (r) => r.outcome === "ongezien")).toBeGreaterThan(0.8);
    }
  });
});

describe("Vluchtspoor, for players of different skill", () => {
  it("racing to the shelter without ringing brings nobody, and earns one star", () => {
    for (const r of many((i) => playBike(BIKE.racer, i, "groep"))) {
      expect(r.brought).toBe(0);
      expect(bikeStars(r.outcome!, r.brought)).toBe(1);
    }
  });

  it("a beginner saves about half the street, an average player almost everyone", () => {
    expect(mean(many((i) => playBike(BIKE.beginner, i, "groep")), (r) => r.safe)).toBeGreaterThan(4.5);
    expect(mean(many((i) => playBike(BIKE.gemiddeld, i, "groep")), (r) => r.safe)).toBeGreaterThan(8);
    expect(share(many((i) => playBike(BIKE.goed, i, "groep")), (r) => r.outcome === "allen")).toBeGreaterThan(0.9);
  });

  it("the raid never ends before a rider who keeps going", () => {
    for (const p of [BIKE.beginner, BIKE.goed]) expect(Math.min(...many((i) => playBike(p, i, "groep").left))).toBeGreaterThan(8);
  });
});

describe("De rit, for players of different skill", () => {
  it("never reining in empties the wagon", () => {
    for (const r of many((i) => playRide(RIDE.racer, i))) expect(rideStars(r.fallen)).toBe(1);
  });

  it("a beginner may lose a sack or two, a good driver none", () => {
    const beginner = many((i) => playRide(RIDE.beginner, i));
    expect(share(beginner, (r) => rideStars(r.fallen) >= 2)).toBeGreaterThan(0.85);
    expect(share(beginner, (r) => r.fallen === 0)).toBeLessThan(0.8);
    expect(share(many((i) => playRide(RIDE.goed, i)), (r) => r.fallen === 0)).toBeGreaterThan(0.9);
  });
});
