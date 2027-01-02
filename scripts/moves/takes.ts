import * as THREE from "three";
import { Walker, type Want } from "@/components/rooftop/moves/ground";
import { Courier, type Gap } from "@/components/rooftop/moves/courier";
import type { Pose } from "@/components/rooftop/moves/pose";

export interface Now { x: number; y: number; z: number; yaw: number; pose: Pose; note?: string }
export interface Take { step(dt: number): void; now(): Now; scenery(): THREE.Object3D[] }

export const SLOPE = 0.64;
const ridge = (_x: number, z: number) => 5 - SLOPE * Math.abs(z);

function roof(x0: number, x1: number, top = 5, slope = SLOPE) {
  const s = new THREE.Shape([new THREE.Vector2(-5, top - 5 * slope), new THREE.Vector2(0, top), new THREE.Vector2(5, top - 5 * slope)]);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: "#a4553f", roughness: 0.9 }));
  m.rotation.y = Math.PI / 2;
  m.position.x = x0;
  m.receiveShadow = true;
  const g = new THREE.Group().add(m);
  for (let x = Math.ceil(x0); x < x1; x++) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.01, 0.02), new THREE.MeshBasicMaterial({ color: "#fff" }));
    l.position.set(x, top + 0.005, 0);
    g.add(l);
  }
  return g;
}

/** A walk over one long roof: `want` says what the courier is after at each moment. */
function stroll(z: number, want: (t: number) => Want): () => Take {
  return () => {
    const w = new Walker(0, z, Math.PI / 2, ridge, 0);
    let t = 0;
    return {
      step: (dt) => (w.step(want(t), dt), void (t += dt)),
      now: () => ({ x: w.x, y: w.y, z: w.z, yaw: w.yaw, pose: w.pose(), note: `v ${w.speed.toFixed(1)}` }),
      scenery: () => [roof(-3, 40)],
    };
  };
}

/** Running over two roofs with an alley between them. */
function alley(gap: Gap, want: (t: number, c: Courier) => Want, start = -9, after = 0): () => Take {
  return () => {
    const height = (x: number, z: number) => (x < gap.from ? 5 : x > gap.to ? gap.top : -20) - SLOPE * Math.abs(z);
    const c = new Courier(start, 0, Math.PI / 2, height, 0);
    let t = 0, asked = false;
    return {
      step(dt) {
        if (!asked && t >= after && gap.from - c.walk.x < 4) (c.jump(gap), (asked = true));
        c.step(want(t, c), dt);
        t += dt;
      },
      now: () => ({ ...c.now(), note: `${c.doing} v${c.walk.speed.toFixed(1)}` }),
      scenery: () => [roof(-20, gap.from), roof(gap.to, 30, gap.top)],
    };
  };
}

function slide(): Take {
  const c = new Courier(0, 1.4, Math.PI / 2, ridge, 0);
  let t = 0, done = false;
  return {
    step(dt) {
      if (t > 1.5 && !done) (c.slip(), (done = true));
      c.step({ vx: t < 1.6 || c.t > 0.8 ? 0.9 : 0, vz: 0, low: 1 }, dt);
      t += dt;
    },
    now: () => ({ ...c.now(), note: c.doing }),
    scenery: () => [roof(-3, 40)],
  };
}

export const TAKES: Record<string, () => Take> = {
  run: stroll(0, (t) => ({ vx: t < 0.4 ? 0 : t < 3.2 ? 4.4 : 0, vz: 0, low: t < 0.4 || t > 3.6 ? 1 : 0 })),
  walk: stroll(0, () => ({ vx: 1.4, vz: 0, low: 0 })),
  balance: stroll(0, (t) => ({ vx: t < 0.5 ? 0 : 0.95, vz: 0, low: 0.25 })),
  sneak: stroll(1.6, (t) => ({ vx: t < 1 ? 0 : t < 6 ? 0.95 : 0, vz: 0, low: 1 })),
  jump: alley({ from: 0, to: 2.3, top: 5.3 }, () => ({ vx: 4.4, vz: 0, low: 0 })),
  drop: alley({ from: 0, to: 2, top: 3.9 }, (_, c) => ({ vx: c.walk.x > 2 ? 0 : 4.4, vz: 0, low: c.walk.x > 2 ? 1 : 0 })),
  hang: alley({ from: 0, to: 3.1, top: 5.4, short: true }, (_, c) => ({ vx: c.walk.x > 2.5 ? 0 : 4.2, vz: 0, low: c.walk.x > 2.5 ? 1 : 0 })),
  // a second at the edge, then over from there
  stand: alley({ from: 0, to: 2.2, top: 5.2 }, (t, c) => ({ vx: t > 1 && c.walk.x < 2.2 ? 4.4 : 0, vz: 0, low: t > 1 && c.walk.x < 2.2 ? 0 : 1 }), -1.15, 1),
  hand: alley({ from: 0, to: 3.4, top: 5.4, short: true, hand: 1.9 }, (_, c) => ({ vx: c.walk.x > 2.5 ? 0 : 4.2, vz: 0, low: c.walk.x > 2.5 ? 1 : 0 })),
  slip: slide,
  climbout: stroll(1.8, (t) => ({ vx: 0.9, vz: t < 2 ? -0.7 : 0, low: t < 2.4 ? 1 : 0.3 })),
};
