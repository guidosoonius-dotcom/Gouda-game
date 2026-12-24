"""Knotwilg: a pollard willow in winter, as they line every ditch around Gouda. A short, thick, split
trunk with a knobbly head and a fan of bare rods. About 4.6 m tall. Origin at the foot of the trunk."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset
from mathutils import Vector  # after _lib, which imports bpy first

reset()
rnd = random.Random(12)
b = Builder("Knotwilg")


def ring(z, r, lean, segs=11, rough=0.16):
    return [(math.cos(i * math.tau / segs) * r * (1 + rough * (rnd.random() - 0.5) * 2) + lean, math.sin(i * math.tau / segs) * r * (1 + rough * (rnd.random() - 0.5) * 2), z) for i in range(segs)]


# the trunk leans a little and swells into the head where it is cut back every few winters
b.loft([ring(0, 0.52, 0), ring(0.25, 0.38, 0.01), ring(0.9, 0.33, 0.05), ring(1.5, 0.36, 0.1), ring(1.9, 0.52, 0.13, rough=0.24), ring(2.25, 0.56, 0.14, rough=0.28), ring(2.5, 0.34, 0.14, rough=0.2)], "Bark")
HEAD = Vector((0.14, 0, 2.2))
for i in range(38):
    a = i * 2.39996 + rnd.random() * 0.5
    up = 0.35 + 0.65 * math.sqrt((i + 0.5) / 38)          # from sideways to straight up
    d = Vector((math.cos(a) * math.sqrt(max(0, 1 - up * up)) * 1.05, math.sin(a) * math.sqrt(max(0, 1 - up * up)) * 1.05, up)).normalized()
    foot = HEAD + Vector((d.x * 0.42, d.y * 0.42, d.z * 0.22))
    length = 1.5 + rnd.random() * 1.0
    # each rod bends up toward the light: two thin three-sided pieces
    mid = foot + d * length * 0.5
    d2 = (d + Vector((0, 0, 0.55))).normalized()
    for p, q, dd, r0, r1 in ((foot, mid, d, 0.034, 0.022), (mid, mid + d2 * length * 0.6, d2, 0.022, 0.006)):
        b.cyl(r0, r1, (q - p).length, p + (q - p) / 2, "Bark", segs=3, rot=Vector((0, 0, 1)).rotation_difference(dd).to_euler())
b.build(smooth=True)
export("knotwilg")
preview("knotwilg")
