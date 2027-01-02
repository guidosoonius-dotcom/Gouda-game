import { out, type Side } from "./pose";
import { ease, lerp } from "./spring";

/** A body on a slope: where it is, which way it looks, how fast it goes and how low it is (0 to 1). */
interface Leaner {
  x: number;
  z: number;
  yaw: number;
  low: number;
  /** The ridge (z), and how much they walk on it (0 to 1). */
  readonly line: number;
  narrow: number;
  readonly speed: number;
}

/** On a slope the hand on the high side leans on the tiles; it moves on when the body has passed it, like a foot. */
export class Rail {
  x = 0;
  z = 0;
  /** How far the hand is on its way to the next spot, and how much it leans there (0 to 1). */
  u = 1;
  on = 0;
  side: Side = 0;
  private from = { x: 0, z: 0 };

  /** The hand holds on to this spot already. */
  grab(x: number, z: number, side: Side) {
    Object.assign(this, { x, z, side, u: 1, on: 1 });
  }

  /** `left`: how steeply the roof rises to the left. */
  step(g: Leaner, left: number, dt: number) {
    const need = ease(0.22, 0.5, Math.abs(left)) * ease(0.35, 0.8, g.low) * ease(2.4, 1.6, g.speed) * ease(0.5, 0.1, g.narrow);
    this.on += (need - this.on) * (1 - Math.exp(-7 * dt));
    if (need > 0 && this.on < 0.05) this.side = left > 0 ? 0 : 1;
    const o = out(this.side);
    const [s, c] = [Math.sin(g.yaw), Math.cos(g.yaw)];
    const reach = 0.24 + g.speed * 0.12;
    const aside = 0.56;
    const tx = g.x + c * o * aside + s * reach;
    let tz = g.z - s * o * aside + c * reach;
    // near the ridge the hand takes the ridge itself, not the tiles on the far side
    if ((tz - g.line) * (g.z - g.line) < 0) tz = g.line;
    const behind = (this.x - g.x) * s + (this.z - g.z) * c;
    const off = Math.hypot(this.x - tx, this.z - tz);
    if (this.u >= 1 && (behind < 0.06 || off > 0.55)) {
      this.u = 0;
      this.from = { x: this.x, z: this.z };
    }
    if (this.u >= 1) return;
    this.u = Math.min(1, this.u + dt / 0.3);
    const k = ease(0, 1, this.u);
    this.x = lerp(this.from.x, tx, k);
    this.z = lerp(this.from.z, tz, k);
  }
}
