"""Molen: the body of a stage mill by the town moat, as a stump without sails or cap (De Korenbloem
was partly pulled down in 1926; whether it still turned in 1945 is not known, so no sails are shown).
An octagonal brick base with a wooden upper body, a flat lid, a wooden stage round it and a low
brick mill house on the -X side with a loading door. About 16 m high. Origin on the ground in the
middle of the body; the loading door faces -Y (game: +Z, toward the road)."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset

reset()
b = Builder("Molen")


def octa(r, z):
    return [(math.cos((k + 0.5) / 8 * math.tau) * r, math.sin((k + 0.5) / 8 * math.tau) * r, z) for k in range(8)]


# brick base up to the stage, then the tarred wooden body tapering to a flat lid
b.loft([octa(5.2, 0), octa(4.8, 6.2)], "Brick")
b.loft([octa(4.8, 6.2), octa(3.4, 14.6)], "WoodDark")
b.loft([octa(3.6, 14.6), octa(3.5, 15.2)], "Roof")
# the stage: a ring of planks on posts at 6 m
for k in range(16):
    a = k / 16 * math.tau
    b.box((2.6, 0.9, 0.12), (math.cos(a) * 6.3, math.sin(a) * 6.3, 6.2), "Wood", rot=(0, 0, a + math.pi / 2))
    if k % 2 == 0:
        b.box((0.18, 0.18, 6.2), (math.cos(a) * 6.6, math.sin(a) * 6.6, 3.1), "WoodDark")
# doors and small windows
b.box((1.6, 0.3, 2.6), (0, -5.05, 1.3), "WoodDark")
for z in (8.5, 11.8):
    b.box((0.7, 0.3, 0.9), (0, -4.3 + (z - 8.5) * 0.15, z), "WindowDark")
# the mill house against the base, with a gabled roof and a loading door to the road
b.box((6.5, 6.0, 4.2), (-7.6, 0, 2.1), "Brick")
b.loft([[(-10.9, y, 4.2), (-4.3, y, 4.2), (-7.6, y, 6.6)] for y in (-3.1, 3.1)], "Roof")
b.box((1.8, 0.3, 2.8), (-7.6, -3.05, 1.4), "Wood")
b.box((1.2, 0.3, 1.0), (-9.6, -3.05, 2.6), "WindowDark")
b.build()
export("molen")
preview("molen", view=(-0.6, -1.2, 0.45))
