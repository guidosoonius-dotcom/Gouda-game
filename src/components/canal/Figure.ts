"use client";

import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { url, type ModelName } from "./Kit";
import { useMoves, type CrowdClip, type Moves } from "./moves";
import { isWorn, PLAIN, SMOOTH, useWear, WEAR_COLOUR, WEAR_HOLLOW, WEAR_NORMAL, WEAR_PARS, wearUniforms } from "./cloth";

/**
 * The people of the game: skinned, textured figures (see assets/blender/_figure.py) with real motion
 * clips and a few helpers to pose them by hand (sitting, rowing, cycling, crouching).
 *
 * Every frame a scene builds the pose from scratch: `begin()` returns to the rest pose, `clip()` mixes
 * in a sampled motion clip, `blend()` mixes in a hand-made pose. There is no hidden animation state,
 * so a paused game or a hidden figure costs nothing and nothing drifts.
 */
export type FigureName = Extract<ModelName, "koerier" | "soldaat" | "man" | "vrouw">;
/** People from the drone game, dressed for the war years (assets/dronegame/dress.py). */
export const CROWD = ["heer", "ambtenaar", "winterjas", "schipper", "oma", "baret", "hoofddoek", "meisje", "jongen"] as const;
export type CrowdName = (typeof CROWD)[number];
export type AnyoneName = FigureName | CrowdName;
const isCrowd = (name: AnyoneName): name is CrowdName => (CROWD as readonly string[]).includes(name);
export type Clip = CrowdClip;
export type Side = "Left" | "Right";
export type Limb = "Arm" | "Leg";

/** The soldier, the man and the woman share one skeleton; their clips live in `moves.glb`. */
const CLIPS_FROM: Record<FigureName, ModelName> = { koerier: "koerier", soldaat: "moves", man: "moves", vrouw: "moves" };
const CHAIN: Record<Limb, [string, string, string]> = { Arm: ["Arm", "ForeArm", "Hand"], Leg: ["UpLeg", "Leg", "Foot"] };

const P = new THREE.Quaternion();
const S = new THREE.Quaternion();
const Q = new THREE.Quaternion();
const A = new THREE.Vector3();
const B = new THREE.Vector3();
const C = new THREE.Vector3();
const D = new THREE.Vector3();
const E = new THREE.Vector3();

/**
 * A rim of light around the people, from wherever the scene has its moon or fire: it lifts them off a
 * dark background, as a film would light them, without a light source of its own.
 */
const rim = { uRim: { value: new THREE.Color(0, 0, 0) }, uRimFrom: { value: new THREE.Vector3(0, 0.4, -1).normalize() } };
export function useRim(color: string, strength: number, from: [number, number, number]) {
  const [x, y, z] = from;
  useEffect(() => {
    rim.uRim.value.set(color).multiplyScalar(strength);
    rim.uRimFrom.value.set(x, y, z).normalize();
    return () => void rim.uRim.value.setRGB(0, 0, 0);
  }, [color, strength, x, y, z]);
}
/** `sheet`: the folds and seams of what they wear (`cloth.ts`). */
export function rimmed<M extends THREE.MeshStandardMaterial>(m: M, sheet = SMOOTH): M {
  if (m.userData.rimmed) return m;
  m.userData.rimmed = true;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, rim, wearUniforms(sheet));
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform vec3 uRim;\nuniform vec3 uRimFrom;\n${WEAR_PARS}`)
      .replace("#include <map_fragment>", `#include <map_fragment>\n${WEAR_COLOUR}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${WEAR_NORMAL}`)
      .replace("#include <aomap_fragment>", `#include <aomap_fragment>\n${WEAR_HOLLOW}`)
      .replace(
        "#include <opaque_fragment>",
        `vec3 toEye = normalize(vViewPosition);
        // in a deep fold (a bent hip) the smoothed normal looks away while the cloth itself faces us: that is no edge
        float flatness = abs(dot(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), toEye));
        float edge = min(1.0 - max(dot(normal, toEye), 0.0), 1.25 - flatness);
        float lit = smoothstep(-0.35, 0.7, dot(normal, normalize((viewMatrix * vec4(uRimFrom, 0.0)).xyz)));
        if (gl_FrontFacing) outgoingLight += uRim * edge * edge * edge * lit * (0.35 + diffuseColor.rgb * 2.0) * mix(min(worn.z, 1.1), 0.3, bare);
        // a coat is one layer of cloth: its inside lies in the dark (lit, it drew a dotted line along every fold)
        else outgoingLight *= 0.06;
        #include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => "rimmed";
  return m;
}

/** What the textured people cover in a second of these clips (m/s), measured at the foot that carries them. */
const PACE = { walk: 0.79, run: 4.7 };

interface Sampler {
  bone: THREE.Bone;
  position: boolean;
  leg: boolean;
  interpolant: THREE.Interpolant;
}

export class Figure {
  readonly root: THREE.Object3D;
  readonly bone: Record<string, THREE.Bone> = {};
  private bones: THREE.Bone[] = [];
  private rest: THREE.Quaternion[] = [];
  private held: THREE.Quaternion[] = [];
  private hips: THREE.Bone;
  private restHips = new THREE.Vector3();
  private heldHips = new THREE.Vector3();
  private samplers: Partial<Record<Clip, { duration: number; tracks: Sampler[] }>> = {};

  private moves?: Moves;
  private size: number;

  constructor(source: THREE.Object3D, clips: THREE.AnimationClip[] | Moves, scale = 1, tint?: string, sheet = PLAIN) {
    this.root = clone(source);
    this.size = scale;
    this.root.scale.multiplyScalar(scale);
    this.root.traverse((o) => {
      const bone = o as THREE.Bone;
      if (bone.isBone) {
        this.bone[bone.name] = bone;
        this.bones.push(bone);
        this.rest.push(bone.quaternion.clone());
        this.held.push(new THREE.Quaternion());
      }
      const mesh = o as THREE.SkinnedMesh;
      if (mesh.isSkinnedMesh) {
        mesh.castShadow = mesh.receiveShadow = true;
        // the bounding sphere is that of the rest pose; a figure lying down would be culled
        mesh.frustumCulled = false;
        if (tint) {
          const own = (mesh.material as THREE.MeshStandardMaterial).clone();
          own.userData = {};
          own.color.set(tint);
          mesh.material = own;
        }
        rimmed(mesh.material as THREE.MeshStandardMaterial, sheet);
      }
    });
    this.hips = this.bone.Hips;
    this.restHips.copy(this.hips.position);
    if (!Array.isArray(clips)) {
      this.moves = clips;
      const order = clips.bones.map((name) => this.bone[name]);
      this.bones = order;
      this.rest = order.map((b) => b.quaternion.clone());
      return;
    }
    for (const clip of clips) {
      const tracks: Sampler[] = [];
      for (const track of clip.tracks) {
        const [name, property] = track.name.split(".");
        const bone = this.bone[name];
        if (!bone || (property !== "quaternion" && !(property === "position" && name === "Hips"))) continue;
        tracks.push({ bone, position: property === "position", leg: /Leg|Foot|Toe/.test(name), interpolant: (track as unknown as { createInterpolant(): THREE.Interpolant }).createInterpolant() });
      }
      this.samplers[clip.name as Clip] = { duration: clip.duration, tracks };
    }
  }

  duration(clip: Clip) {
    return this.moves?.clips.get(clip)?.duration ?? this.samplers[clip]?.duration ?? 1;
  }

  /**
   * How much of a clip to mix in at `speed` (m/s): who goes faster than the clip takes longer steps as well as quicker
   * ones, who goes slower takes shorter ones. (The crowd's own clips fit the speeds they are used at.)
   */
  stretch(clip: "walk" | "run", speed: number) {
    return this.moves ? 1 : THREE.MathUtils.clamp((0.2 + (0.8 * speed) / (PACE[clip] * this.size)) ** 0.78, 0.5, 1.5);
  }

  /** Seconds of a clip that go with `metres` on the ground, with steps stretched as above: the feet do not slide. */
  steps(clip: "walk" | "run", metres: number, stretch = 1) {
    const m = this.moves?.clips.get(clip);
    return metres / Math.max(0.05, m ? (m.stride * this.restHips.y * this.root.scale.y) / m.duration : PACE[clip] * stretch ** 1.28 * this.size);
  }

  /** Back to the rest pose (arms a little away from the body). */
  begin() {
    for (let i = 0; i < this.bones.length; i++) this.bones[i].quaternion.copy(this.rest[i]);
    this.hips.position.copy(this.restHips);
  }

  /** Mixes a motion clip, sampled at `time` seconds (it loops), into the pose. A weight above 1 lengthens the steps. */
  clip(name: Clip, time: number, weight = 1) {
    const m = this.moves?.clips.get(name);
    if (m && weight > 0) return this.moves!.apply(m, time, weight, this.bones, this.hips, this.restHips.y, this.restHips);
    const s = this.samplers[name];
    if (!s || weight <= 0) return;
    const t = ((time % s.duration) + s.duration) % s.duration;
    for (const track of s.tracks) {
      const v = track.interpolant.evaluate(t) as Float32Array;
      const w = track.leg ? weight : Math.min(1, weight);
      if (track.position) this.hips.position.lerp(A.set(v[0], v[1], v[2]), w);
      else track.bone.quaternion.slerp(Q.set(v[0], v[1], v[2], v[3]), w);
    }
  }

  /** Mixes a hand-made pose into the current one. `pose` starts from the rest pose. */
  blend(weight: number, pose: (f: Figure) => void) {
    if (weight <= 0) return;
    const partial = weight < 1;
    if (partial) {
      for (let i = 0; i < this.bones.length; i++) this.held[i].copy(this.bones[i].quaternion);
      this.heldHips.copy(this.hips.position);
    }
    this.begin();
    pose(this);
    if (!partial) return;
    for (let i = 0; i < this.bones.length; i++) this.bones[i].quaternion.copy(Q.copy(this.held[i]).slerp(this.bones[i].quaternion, weight));
    this.hips.position.copy(A.copy(this.heldHips).lerp(this.hips.position, weight));
  }

  /** Raises (or lowers) the hips by `metres` in the world. */
  lift(metres: number) {
    this.hips.position.y += metres / this.root.getWorldScale(A).y;
  }

  /** Puts the hips on a point in the world (a saddle, a thwart); the limbs then reach from there. */
  seat(world: THREE.Vector3) {
    const parent = this.hips.parent!;
    parent.updateWorldMatrix(true, false);
    this.hips.position.copy(parent.worldToLocal(A.copy(world)));
  }

  /** Rotates a bone about an axis given in the world. */
  turn(name: string, axis: THREE.Vector3, angle: number) {
    this.swing(this.bone[name], S.setFromAxisAngle(axis, angle));
  }

  /** A direction in the figure's own frame (x: its left, y: up, z: forward) as a world direction. */
  dir(x: number, y: number, z: number, out = new THREE.Vector3()) {
    return out.set(x, y, z).applyQuaternion(this.root.getWorldQuaternion(P)).normalize();
  }

  /** World position of a bone in the current pose. */
  at(name: string, out = new THREE.Vector3()) {
    return this.bone[name].getWorldPosition(out);
  }

  /** Two-bone reach: puts a hand or a foot on `target` (world), the elbow or knee toward `pole`. */
  reach(limb: Limb, side: Side, target: THREE.Vector3, pole: THREE.Vector3) {
    const [u, l, e] = CHAIN[limb];
    const upper = this.bone[side + u];
    const lower = this.bone[side + l];
    const end = this.bone[side + e];
    upper.getWorldPosition(A);
    const scale = upper.getWorldScale(B).y;
    const la = lower.position.length() * scale;
    const lb = end.position.length() * scale;
    D.subVectors(target, A);
    const dist = Math.min(la + lb - 1e-3, Math.max(Math.abs(la - lb) + 1e-3, D.length()));
    D.normalize();
    const cos = (la * la + dist * dist - lb * lb) / (2 * la * dist);
    B.copy(pole).addScaledVector(D, -pole.dot(D)).normalize();
    // the joint in the middle, then the end point as far along as the limb reaches
    C.copy(D).multiplyScalar(la * cos).addScaledVector(B, la * Math.sqrt(Math.max(0, 1 - cos * cos)));
    E.copy(A).addScaledVector(D, dist);
    this.point(upper, lower, C);
    lower.getWorldPosition(A);
    this.point(lower, end, E.sub(A));
  }

  /** Swings `bone` so that its child lies along `direction` (world). */
  private point(bone: THREE.Bone, child: THREE.Bone, direction: THREE.Vector3) {
    bone.getWorldQuaternion(Q);
    B.copy(child.position).normalize().applyQuaternion(Q);
    this.swing(bone, S.setFromUnitVectors(B, direction.normalize()));
  }

  /** Applies a world-space rotation to a bone: local' = parent⁻¹ · rotation · parent · local. */
  private swing(bone: THREE.Bone, rotation: THREE.Quaternion) {
    bone.parent!.getWorldQuaternion(P);
    bone.quaternion.premultiply(P).premultiply(rotation).premultiply(P.invert());
  }
}

/**
 * One figure for this component: its own skeleton, shared geometry, texture and clips. The people of the
 * drone game share one set of motions (`crowd.bin`). A component keeps the same `name` for its whole
 * life (give it a `key`), so the hooks below always run in the same order.
 */
export function useFigure(name: AnyoneName, scale = 1, tint?: string) {
  const model = useGLTF(url(name));
  const moves = isCrowd(name) ? useMoves() : useGLTF(url(CLIPS_FROM[name])).animations;
  const sheet = isWorn(name) ? useWear(name) : undefined;
  return useMemo(() => new Figure(model.scene, moves, scale, tint, sheet), [model, moves, scale, tint, sheet]);
}
