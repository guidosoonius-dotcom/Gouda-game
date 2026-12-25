import * as THREE from "three";
import { afterEach, describe, expect, it } from "vitest";
import { ContactSpots, FEET, goesOn, standsAt, walks } from "@/components/canal/contact";
import { place } from "@/components/canal/Kit";

const leave: (() => void)[] = [];
afterEach(() => leave.splice(0).forEach((f) => f()));

/** The spots that lie there now: where, which way, how big, how dark. */
function lay(ground = new ContactSpots()) {
  ground.lay();
  const { aAt, aSize } = ground.mesh.geometry.attributes;
  return Array.from({ length: ground.count }, (_, i) => ({ x: aAt.getX(i), y: aAt.getY(i), z: aAt.getZ(i), yaw: aAt.getW(i), wide: aSize.getX(i), long: aSize.getY(i), dark: aSize.getZ(i) }));
}

describe("wat de grond raakt, maakt hem donkerder", () => {
  it("elk ding zijn eigen plekken, ook op de stoep", () => {
    leave.push(standsAt([place(4, 0.14, -10, { yaw: Math.PI / 2 })], FEET.fiets!));
    const spots = lay();
    expect(spots).toHaveLength(3);
    // a bicycle that stands along the x axis has its wheels half a metre from the middle, along that axis
    expect(spots[0].x).toBeCloseTo(4.52, 5);
    expect(spots[1].x).toBeCloseTo(3.48, 5);
    for (const s of spots) {
      expect(s.z).toBeCloseTo(-10, 5);
      expect(s.y).toBeGreaterThan(0.14);
      expect(s.y).toBeLessThan(0.16);
    }
  });

  it("een zak op een andere zak raakt de grond niet, en wie weg is ook niet", () => {
    leave.push(standsAt([place(0, 0, 0), place(0, 0.25, 0.2)], FEET.zak!));
    const ground = new ContactSpots();
    expect(lay(ground)).toHaveLength(1);
    const cart = new THREE.Group();
    const street = new THREE.Group().add(cart);
    const gone = goesOn(cart, FEET.handkar!);
    expect(lay(ground)).toHaveLength(4);
    street.visible = false;
    expect(lay(ground)).toHaveLength(1);
    street.visible = true;
    gone();
    expect(lay(ground)).toHaveLength(1);
  });

  it("wie staat heeft een plek onder de voeten, wie ligt onder het hele lijf", () => {
    const man = new THREE.Group();
    man.position.set(2, 0, 3);
    leave.push(walks(man));
    const ground = new ContactSpots();
    const [up] = lay(ground);
    expect(Math.hypot(up.x - 2, up.z - 3)).toBeLessThan(0.1);
    expect(up.long).toBeLessThan(1);
    // flat on his face: from the feet the body lies 1.7 m along +z
    man.rotation.x = Math.PI / 2;
    const [flat] = lay(ground);
    expect(flat.z - flat.long / 2).toBeLessThan(3);
    expect(flat.z + flat.long / 2).toBeGreaterThan(4.6);
    expect(flat.x).toBeCloseTo(2, 5);
  });
});
