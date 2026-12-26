import * as THREE from "three";
import type { Figure, Side } from "./Figure";

/** Hand-made poses shared by the minigames. Each starts from the rest pose (see `Figure.blend`). */
const SIDES: Side[] = ["Left", "Right"];
const FEET = [new THREE.Vector3(), new THREE.Vector3()];
const V = new THREE.Vector3();
const W = new THREE.Vector3();
const AXIS = new THREE.Vector3();
export const sign = (side: Side) => (side === "Left" ? 1 : -1);

/** Standing at ease: the arms hang down (the rest pose holds them away from the body). */
export function stand(f: Figure) {
  f.dir(0, 0, 1, AXIS);
  f.turn("LeftArm", AXIS, -0.5);
  f.turn("RightArm", AXIS, 0.5);
  f.turn("LeftForeArm", AXIS, -0.12);
  f.turn("RightForeArm", AXIS, 0.12);
}

/** Squatting: knees up, back bent, hands on the knees, looking up. */
export function crouch(f: Figure) {
  SIDES.forEach((side, i) => f.at(`${side}Foot`, FEET[i]));
  f.lift(-0.46);
  f.dir(1, 0, 0, AXIS);
  f.turn("Spine02", AXIS, 0.5);
  f.turn("Spine", AXIS, 0.25);
  f.turn("Head", AXIS, -0.45);
  SIDES.forEach((side, i) => {
    const out = sign(side);
    f.reach("Leg", side, FEET[i], f.dir(out * 0.35, 0, 1, V));
    f.turn(`${side}Foot`, f.dir(1, 0, 0, AXIS), -0.7);
    f.reach("Arm", side, f.at(`${side}Leg`, W).add(f.dir(0, 1, 0.4, V).multiplyScalar(0.06)), f.dir(out, -0.3, -0.6, V));
  });
}

/** Ducking from a blast: knees bent, back down, arms over the head. */
export function cower(f: Figure) {
  SIDES.forEach((side, i) => f.at(`${side}Foot`, FEET[i]));
  f.lift(-0.3);
  f.dir(1, 0, 0, AXIS);
  f.turn("Spine02", AXIS, 0.55);
  f.turn("Spine", AXIS, 0.35);
  f.turn("neck", AXIS, 0.3);
  SIDES.forEach((side, i) => {
    const out = sign(side);
    f.reach("Leg", side, FEET[i], f.dir(out * 0.3, 0, 1, V));
    // the shins lean forward: turn the feet back, flat on the ground
    f.turn(`${side}Foot`, f.dir(1, 0, 0, AXIS), -0.6);
    f.reach("Arm", side, f.at("Head", W).add(f.dir(out * 0.6, 0.7, 0.3, V).multiplyScalar(0.16)), f.dir(out, 0.2, 0.3, V));
  });
}

/** Flat on the ground (the caller tips the whole figure forward): arms ahead, head raised. */
export function prone(f: Figure) {
  f.dir(1, 0, 0, AXIS);
  f.turn("neck", AXIS, -0.55);
  SIDES.forEach((side) => {
    const out = sign(side);
    const hand = f.at(`${side}Arm`, W).add(f.dir(out * 0.1, 0.42, 0.22, V).multiplyScalar(0.5));
    f.reach("Arm", side, hand, f.dir(out, 0, -0.2, V));
  });
}

/** Flat on the ground in an air raid (the caller tips the figure forward): face down, hands over the head. */
export function duck(f: Figure) {
  f.dir(1, 0, 0, AXIS);
  f.turn("neck", AXIS, -0.12);
  SIDES.forEach((side) => {
    const out = sign(side);
    f.reach("Arm", side, f.at("Head", W).add(f.dir(out * 0.55, 0.5, -0.45, V).multiplyScalar(0.17)), f.dir(out, 0.1, 0.15, V));
    // the instep on the ground, toes back
    f.turn(`${side}Foot`, f.dir(1, 0, 0, AXIS), 1.1);
  });
  // one knee drawn up: people drop where they stand, they do not lie down neatly
  f.reach("Leg", "Left", f.at("LeftFoot", W).add(f.dir(0.1, 0.24, 0, V)), f.dir(1, 0.1, 0, V));
}

/**
 * In mid-air over a gap: the leading leg reaches forward, the other trails behind, the body leans
 * into the jump and the arms go out for balance. `reach` (0-1) is how wide the gap is.
 */
export function leap(f: Figure, reach: number) {
  f.dir(1, 0, 0, AXIS);
  f.turn("Spine02", AXIS, 0.25 + reach * 0.15);
  f.turn("Head", AXIS, -0.2);
  const hips = f.at("Hips", W);
  f.reach("Leg", "Left", V.copy(hips).add(f.dir(0.12, -0.55, 0.32 + reach * 0.18, FEET[0]).multiplyScalar(0.92)), f.dir(0, 0.2, 1, FEET[1]));
  f.reach("Leg", "Right", V.copy(hips).add(f.dir(-0.12, -0.75, -0.42 - reach * 0.12, FEET[0]).multiplyScalar(0.95)), f.dir(0, -0.3, 1, FEET[1]));
  SIDES.forEach((side) => {
    const out = sign(side);
    const hand = f.at(`${side}Arm`, V).add(f.dir(out * 0.55, 0.1 + reach * 0.2, 0.45, FEET[0]).multiplyScalar(0.55));
    f.reach("Arm", side, hand, f.dir(out * 0.3, -1, -0.4, FEET[1]));
  });
}

/** Hesitating at an edge: leaning back, arms wheeling (`t` in seconds drives the wheel). */
export function teeter(f: Figure, t: number) {
  f.dir(1, 0, 0, AXIS);
  f.turn("Spine02", AXIS, -0.18);
  f.turn("Head", AXIS, 0.25);
  SIDES.forEach((side, i) => {
    const out = sign(side);
    const a = t * 8 + i * 1.3;
    const hand = f.at(`${side}Arm`, V).add(f.dir(out * 0.75, 0.25 + Math.sin(a) * 0.35, Math.cos(a) * 0.35, W).multiplyScalar(0.55));
    f.reach("Arm", side, hand, f.dir(0, -1, -0.3, W));
  });
}

/** Hanging over an edge, forearms on the roof ahead, legs dangling: pulling yourself up. */
export function hang(f: Figure) {
  f.dir(1, 0, 0, AXIS);
  f.turn("Spine02", AXIS, 0.35);
  f.turn("Head", AXIS, -0.45);
  SIDES.forEach((side, i) => {
    const out = sign(side);
    f.reach("Arm", side, f.at(`${side}Arm`, V).add(f.dir(out * 0.2, 0.35, 1, W).multiplyScalar(0.55)), f.dir(out, -0.6, -0.2, W));
    f.at(`${side}Foot`, FEET[i]);
    f.reach("Leg", side, FEET[i].add(f.dir(0, 0.1, -0.12, W)), f.dir(0, 0, 1, W));
  });
}

/**
 * Sitting: hips on `seat`, feet on `feet` (both in the world), back bent forward by `lean` radians.
 * Call inside a pose; put the hands somewhere with `Figure.reach` afterwards.
 */
export function sit(f: Figure, seat: THREE.Vector3, feet: [THREE.Vector3, THREE.Vector3], lean: number) {
  f.seat(seat);
  f.dir(1, 0, 0, AXIS);
  f.turn("Spine02", AXIS, lean * 0.6);
  f.turn("Spine", AXIS, lean * 0.4);
  f.turn("Head", AXIS, -lean * 0.5);
  SIDES.forEach((side, i) => f.reach("Leg", side, feet[i], f.dir(sign(side) * 0.25, 0.6, 1, V)));
}

const HERE = new THREE.Vector3();
const FACE = new THREE.Vector3();
/** A place before somebody, in metres: to their left, up from the ground under them, and forward. */
export function before(f: Figure, x: number, y: number, z: number, out = V) {
  f.root.getWorldPosition(HERE);
  out.copy(HERE).addScaledVector(f.dir(1, 0, 0, FACE), x);
  return out.addScaledVector(f.dir(0, 0, 1, FACE), z).setY(HERE.y + y);
}

/** Turns a hand over about the line of its forearm (radians): after a reach the palm looks up. */
export function wrist(f: Figure, side: Side, angle: number) {
  f.turn(`${side}Hand`, f.at(`${side}Hand`, HERE).sub(f.at(`${side}ForeArm`, FACE)).normalize(), angle);
}

/** On their knees in the rubble, pulling it away with both hands in turn; `hard` 1: at work, 0: holding still. */
export function dig(f: Figure, t: number, hard: number) {
  f.lift(-0.5);
  f.dir(1, 0, 0, AXIS);
  f.turn("Spine02", AXIS, 0.55 + 0.07 * hard * Math.sin(t * 5.2));
  f.turn("Spine", AXIS, 0.35);
  f.turn("Head", AXIS, -0.45);
  // one knee on the ground, the other foot flat
  f.reach("Leg", "Left", before(f, 0.13, 0.1, 0.16, W), f.dir(0.3, 0.5, 1, AXIS));
  f.reach("Leg", "Right", before(f, -0.14, 0.12, -0.42, W), f.dir(-0.1, -0.6, 1, AXIS));
  f.turn("RightFoot", f.dir(1, 0, 0, AXIS), 0.5);
  SIDES.forEach((side, i) => {
    const a = t * 5.2 + i * Math.PI;
    const pull = hard * Math.cos(a);
    f.reach("Arm", side, before(f, sign(side) * 0.15, 0.2 + 0.17 * hard * Math.max(0, Math.sin(a)), 0.62 + 0.15 * pull, W), f.dir(sign(side), -0.2, -0.7, AXIS));
  });
}

/** Both arms in the air: stop! */
export function halt(f: Figure, t: number) {
  SIDES.forEach((side) => {
    const out = sign(side);
    f.reach("Arm", side, before(f, out * (0.3 + 0.16 * Math.sin(t * 9)), 1.95, 0.18, W), f.dir(out, 0.2, -0.3, AXIS));
  });
}

/** One arm high, waving people on, the other pointing the way (`way`: to their left or their right). */
export function beckon(f: Figure, t: number, way: Side) {
  const out = sign(way);
  const swing = Math.sin(t * 5.5);
  const far: Side = way === "Left" ? "Right" : "Left";
  f.reach("Arm", far, before(f, -out * (0.42 + 0.14 * swing), 1.82 + 0.08 * Math.cos(t * 5.5), 0.22, W), f.dir(-out, 0, -0.4, AXIS));
  f.reach("Arm", way, before(f, out * 0.72, 1.32, 0.12, W), f.dir(out * 0.2, -1, -0.3, AXIS));
}
