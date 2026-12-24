"""Boom_kaal: the same quay-side lime tree as `boom`, in winter: no leaves, but the fine twigs that
make a bare crown read as a soft round cloud from a distance. About 7.5 m. Origin at the foot."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset
from mathutils import Vector  # after _lib, which imports bpy first

reset()
rnd = random.Random(7)
b = Builder("BoomKaal")


def limb(start, direction, length, r0, r1, segs):
    d = Vector(direction).normalized()
    b.cyl(r0, r1, length, Vector(start) + d * (length / 2), "Bark", segs=segs, rot=Vector((0, 0, 1)).rotation_difference(d).to_euler())
    return Vector(start) + d * length


def grow(start, direction, length, radius, depth):
    """A branch that forks: each fork thinner, shorter, and turned up a little toward the light."""
    tip = limb(start, direction, length, radius, radius * 0.62, 6 if depth > 2 else 4 if depth > 1 else 3)
    if depth == 0:
        return
    d = Vector(direction).normalized()
    side = d.cross(Vector((0.3, 0.2, 1))).normalized()
    other = d.cross(side)
    n = 3 if depth > 1 else 4
    for i in range(n):
        a = i * math.tau / n + rnd.random() * 1.2
        out = d * 0.95 + (side * math.cos(a) + other * math.sin(a)) * (0.55 + 0.25 * rnd.random()) + Vector((0, 0, 0.18))
        at = Vector(start) + (tip - Vector(start)) * (1.0 if i else 0.72)
        grow(at, out, length * (0.62 + 0.2 * rnd.random()), radius * 0.56, depth - 1)


top = limb((0, 0, 0), (0.04, 0.02, 1), 2.7, 0.25, 0.18, 9)
b.cyl(0.36, 0.25, 0.35, (0, 0, 0.17), "Bark", segs=9)
for i in range(4):
    a = i * math.tau / 4 + 0.5 + rnd.random() * 0.4
    grow(top, Vector((math.cos(a) * 0.7, math.sin(a) * 0.7, 1)), 1.75 + rnd.random() * 0.4, 0.12, 3)
grow(top, (0.08, -0.05, 1), 2.0, 0.12, 3)
b.build(smooth=True)
export("boom_kaal")
preview("boom_kaal")
