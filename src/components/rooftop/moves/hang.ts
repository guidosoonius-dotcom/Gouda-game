import { BODY } from "./pose";
import { Track } from "./track";

/**
 * Jumped too short: the hands just catch the edge, the body swings in against the wall, sags to the full length of the
 * arms, and then the climb: the feet find the wall, the elbows come up over the edge, the chest goes over, a foot gets on top.
 * Seen from the edge itself: the wall is right ahead, the roof begins at (0, 0, 0) and goes on ahead.
 */
const A = BODY.ankle.y;
const GRIP = 0.045;
const UP = { l: [0.75, 0.25, -0.5], r: [-0.75, 0.25, -0.5] } as const;
const HIGH = { l: [0.6, 0.75, -0.55], r: [-0.6, 0.75, -0.55] } as const;
type V3 = [number, number, number];
const el = (e: { l: readonly number[]; r: readonly number[] }, s: "l" | "r") => [...e[s]] as V3;
const grip = (x: number, z: number): V3 => [x, GRIP, z];

export const HANG = new Track([
  // the fingers catch, the body still flies
  { t: 0, hips: [0, -0.63, -0.41], turn: [0.35, 0, 0], chest: [0.42, 0, 0], head: [-0.25, 0, 0], footL: [0.11, -1.28, -0.92, 0.8], footR: [-0.12, -1.42, -0.62, 0.5],
    handL: [grip(0.17, 0.06), [0.6, -0.5, -0.4], 1], handR: [grip(-0.16, 0.07), [-0.6, -0.5, -0.4], 1] },
  // into the wall, the knees take the blow
  { t: 0.15, hips: [0.01, -0.82, -0.33], turn: [-0.12, 0, 0.03], chest: [0.16, 0.05, 0.02], head: [0.12, 0, 0], footL: [0.13, -1.2, -0.17, -0.85, 0.6], footR: [-0.14, -1.42, -0.18, -0.7, 0.4] },
  // and sags to the end of the arms
  { t: 0.36, hips: [-0.01, -0.9, -0.24], turn: [0.04, 0, -0.04], chest: [0.1, -0.05, -0.03], head: [0.2, 0.05, 0], footL: [0.12, -1.33, -0.2, -0.6, 0.5], footR: [-0.12, -1.52, -0.17, -0.5, 0.3] },
  // looks up; a foot slips, looks for a hold
  { t: 0.66, hips: [0.02, -0.86, -0.25], turn: [0, 0.04, 0.05], chest: [0.06, 0.03, 0.04], head: [-0.5, 0, 0.04], footL: [0.13, -1.24, -0.16, -0.8, 0.6], footR: [-0.13, -1.56, -0.2, -0.2, 0.2] },
  { t: 0.84, hips: [0.03, -0.8, -0.28], turn: [0.06, 0.05, 0.06], chest: [0.2, 0.06, 0.05], head: [-0.4, 0, 0.03], footR: [-0.14, -1.12, -0.17, -0.85, 0.7] },
  // pulls: the elbows come up, the feet walk up the wall
  { t: 1.06, hips: [-0.02, -0.58, -0.33], turn: [0.25, -0.05, -0.06], chest: [0.5, -0.1, -0.05], head: [-0.25, 0, 0], footL: [0.14, -0.93, -0.17, -0.8, 0.8],
    handL: [grip(0.18, 0.08), el(UP, "l"), 1], handR: [grip(-0.17, 0.09), el(UP, "r"), 1] },
  { t: 1.28, hips: [0.02, -0.36, -0.32], turn: [0.5, 0.06, 0.05], chest: [0.86, 0.12, 0.05], head: [0.05, 0, 0], footR: [-0.14, -0.8, -0.17, -0.7, 0.8],
    handL: [grip(0.19, 0.12), el(HIGH, "l"), 1], handR: [grip(-0.18, 0.12), el(HIGH, "r"), 1] },
  // the chest is over the edge: now pushing down on straight arms
  { t: 1.5, hips: [0.02, -0.1, -0.27], turn: [0.75, 0.08, 0.02], chest: [1.12, 0.15, 0], head: [0.35, 0, 0], footL: [0.16, -0.5, -0.24, -0.2, 0.9], footR: [-0.13, -0.78, -0.3, 0.3, 0.4],
    handL: [grip(0.2, 0.2), el(HIGH, "l"), 1], handR: [grip(-0.19, 0.22), el(HIGH, "r"), 1] },
  // a foot on top
  { t: 1.74, hips: [-0.02, 0.2, -0.2], turn: [0.85, 0.1, -0.06], chest: [1.15, 0.05, -0.05], head: [0.4, 0, 0], footL: [0.13, A + 0.03, 0.0, 0.25, 0.9], footR: [-0.11, -0.55, -0.42, 0.9, 0.2],
    handL: [grip(0.2, 0.34), [0.7, 0.4, -0.5], 1], handR: [grip(-0.19, 0.3), [-0.7, 0.4, -0.5], 1] },
  { t: 2.0, hips: [0.02, 0.38, 0.0], turn: [0.75, 0.02, 0.02], chest: [1.2, 0, 0.02], head: [0.2, 0, 0], footL: [0.06, A, 0.02, 0.06, 0.7], footR: [-0.13, 0.22, -0.16, 0.8, 0.5],
    handL: [[0.19, 0.24, 0.44], [0.7, 0.2, -0.5], 0.1], handR: [grip(-0.16, 0.42), [-0.7, 0.3, -0.5], 0.9] },
  // low on both feet, and a breath
  { t: 2.26, hips: [0, 0.54, 0.12], turn: [0.5, 0, 0], chest: [0.92, 0, 0], head: [0, 0, 0], footL: [0.045, A, 0.02, 0.5, 0.5], footR: [-0.045, A, 0.34, 0.05, 0.4],
    handL: [[0.2, 0.3, 0.46], [0.7, 0, -0.5], 0], handR: [[-0.2, 0.34, 0.5], [-0.7, 0, -0.5], 0] },
]);
/** Where the feet are at the end, and the spot between them that the body goes on from (m past the edge). */
export const ON_TOP = { left: 0.02, right: 0.34, body: 0.2 } as const;
