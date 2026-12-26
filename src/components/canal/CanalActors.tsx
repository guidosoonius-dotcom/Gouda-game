"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { type Figure, useFigure } from "./Figure";
import { spotCaster, useModel } from "./Kit";
import { swing, trail } from "./oars";
import { onRiver, round, sailing, shipped } from "./outro";
import { sit } from "./poses";
import { dropRing, surface } from "./Water";
import { COURSE, type Sim } from "./sim";

export interface Fx {
  /** Ring spawn requests (oar strokes, wake), consumed by the scene. */
  rings: { x: number; z: number; loud: number }[];
  oar: { L: number; R: number };
}

const STROKE = 0.55;

const SEAT = new THREE.Vector3();
const HAND = new THREE.Vector3();
const POLE = new THREE.Vector3();
const TMP = new THREE.Vector3();
const FEET: [THREE.Vector3, THREE.Vector3] = [new THREE.Vector3(), new THREE.Vector3()];
const KNEE = new THREE.Vector3();
/** Height of the thwarts and of the floor boards above the waterline. */
const THWART = 0.36;
const FLOOR = 0.1;

/** Sits a figure on a thwart at `z` in the boat, facing the stern (+1) or the bow (-1). */
function seat(f: Figure, hull: THREE.Object3D, z: number, facing: 1 | -1, lean: number, height = THWART, legs = 0.52) {
  f.begin();
  FEET.forEach((foot, i) => hull.localToWorld(foot.set((i ? -1 : 1) * facing * 0.13, FLOOR + 0.08, z + facing * legs)));
  sit(f, hull.localToWorld(SEAT.set(0, height + 0.08, z)), FEET, lean);
}

/** A place in front of the chest, `forward` metres out, for the hand on this side. */
const inFront = (f: Figure, out: number, forward: number, to: THREE.Vector3) => f.at("Spine", to).add(f.dir(out * 0.5, -0.75, 1, TMP).multiplyScalar(forward + 0.12));

/** Both hands there: on the knees, or pulling along. */
function hands(f: Figure, forward: number) {
  for (const side of ["Left", "Right"] as const) {
    const out = side === "Left" ? 1 : -1;
    f.reach("Arm", side, inFront(f, out, forward, HAND), f.dir(out, -0.8, -0.2, POLE));
  }
}

/** The rowboat and its crew, and the ripples they leave. */
export function CanalActors({ sim, fx }: { sim: React.RefObject<Sim>; fx: React.RefObject<Fx> }) {
  const boat = useRef<THREE.Group>(null);
  const schouw = useModel("schouw");
  const part = useMemo(
    () => ({
      L: schouw.getObjectByName("OarL")!,
      R: schouw.getObjectByName("OarR")!,
      zeil: schouw.getObjectByName("Zeil")!,
    }),
    [schouw],
  );
  // The crew: the courier at the oars (back to the bow), Marie in the bow on the lookout, and Jaap, when he
  // comes along, on the stern thwart. The man who has to leave town lies between them, under the tarpaulin.
  const rower = useFigure("koerier");
  const marie = useFigure("vrouw", 0.96, "#b3aca4");
  const jaap = useFigure("koerier", 0.93, "#d9c9b4");
  const guest = useFigure("man", 0.94, "#b9a994");
  const wake = useRef(0);
  const duck = useRef(0);
  const ship = useRef(0);
  const tucked = useRef({ L: 0, R: 0 });
  const bare = useRef(0);

  useFrame((_, delta) => {
    const s = sim.current;
    const dt = Math.min(delta, 0.05);
    const t = s.t;

    // Between the gates the oars trail alongside; out on the river the tarpaulin comes off.
    ship.current += ((shipped(s) ? 1 : 0) - ship.current) * (1 - Math.exp(-5 * dt));
    const free = onRiver(s);
    bare.current = free ? bare.current + (1 - bare.current) * (1 - Math.exp(-2.2 * dt)) : sailing(s) ? bare.current : 0;

    // Oars: catch at the bow, pull through the water, lift and swing back.
    let lean = 0;
    let heel = 0;
    for (const side of ["L", "R"] as const) {
      const sign = side === "L" ? -1 : 1;
      const p = (t - fx.current.oar[side]) / STROKE;
      const sweep = p < 1 ? 0.55 * Math.cos(p * Math.PI) : p < 1.8 ? -0.55 * (1 - (p - 1) / 0.8) : 0;
      // along the quay or a moored boat there is no room for a whole stroke
      const back = sailing(s) || round(s) ? 0 : trail(s, sign);
      tucked.current[side] = Math.max(ship.current, THREE.MathUtils.smoothstep(back, 1.1, 1.4));
      part[side].rotation.set(0, sign * THREE.MathUtils.lerp(swing(sweep, back), -1.42, ship.current), sign * (p < 1 ? -0.1 : 0.16));
      if (p < 1.8) lean = sweep * 0.55;
      if (p < 1) heel += sign * Math.sin(p * Math.PI) * 0.045;
    }
    // The rower throws his back into it; both duck when they hide or the light finds them.
    const hiding = s.hidden || s.underBridge || s.lit || s.status === "caught" ? 1 : 0;
    duck.current += (hiding - duck.current) * (1 - Math.exp(-6 * dt));
    const hull = boat.current;
    if (hull) {
      hull.position.set(s.x, Math.sin(t * 1.7) * 0.03, s.z);
      hull.rotation.set(Math.sin(t * 1.3) * 0.02 - s.v * 0.006, -s.heading, -s.yawRate * 0.12 + heel);
      hull.updateMatrixWorld(true);
      const low = duck.current;
      // the rower throws his back into it and holds the oars; all duck when the light is near
      seat(rower, hull, 0.4, 1, 0.12 + lean * 0.9 + low * 0.5);
      for (const side of ["Left", "Right"] as const) {
        const oar = side === "Left" ? part.R : part.L;
        const out = side === "Left" ? 1 : -1;
        inFront(rower, out, 0.2, KNEE);
        rower.reach("Arm", side, oar.localToWorld(HAND.set(-out * 0.36, 0.07, 0)).lerp(KNEE, tucked.current[side === "Left" ? "R" : "L"]), rower.dir(out, -0.9, -0.2, POLE));
      }
      seat(marie, hull, -0.95, -1, 0.22 + low * 0.75 + Math.sin(t * 0.9) * 0.02);
      hands(marie, 0.2);
      // she looks over her shoulder at the light, now and then
      marie.turn("Head", marie.dir(0, 1, 0, TMP), Math.max(0, Math.sin(t * 0.31)) ** 6 * 1.1 * (1 - low));
      const off = bare.current;
      part.zeil.scale.y = 1 - 0.62 * off;
      part.zeil.position.y = 0.04 + Math.sin(t * 1.1) * 0.006 * (1 - off);
      guest.root.visible = off > 0.02;
      if (guest.root.visible) {
        seat(guest, hull, 0.02, -1, 0.75 - 0.6 * off, 0.12);
        hands(guest, 0.22);
        guest.turn("Head", guest.dir(0, 1, 0, TMP), Math.sin(t * 0.4) * 0.5 * off);
      }
      jaap.root.visible = s.crew === 3;
      if (jaap.root.visible) {
        // (his feet against the stern board, not through it)
        seat(jaap, hull, 1.32, 1, 0.12 + lean * 0.75 + low * 0.5, THWART, 0.32);
        hands(jaap, 0.34 - lean * 0.3);
      }
    }

    // The water answers: a wake behind the hull, rings where the oars go in (drawn by `Water`).
    surface.uWake.value.set(s.heading, s.v);
    wake.current += dt;
    if (s.v > 0.9 && wake.current > 0.5) {
      wake.current = 0;
      dropRing(s.x - Math.sin(s.heading) * 1.9, s.z + Math.cos(s.heading) * 1.9, 0.05 + s.v * 0.03);
    }
    for (const req of fx.current.rings.splice(0)) dropRing(req.x, req.z, Math.min(1, req.loud));
  });

  return (
    <group ref={(g) => (spotCaster(g), void (boat.current = g))} userData={{ noMirror: true }}>
      <primitive object={schouw} />
      <primitive object={rower.root} />
      <primitive object={marie.root} rotation-y={Math.PI} />
      <primitive object={guest.root} rotation-y={Math.PI} />
      <primitive object={jaap.root} />
    </group>
  );
}
