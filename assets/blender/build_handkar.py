"""Handkar: wooden handcart with two big wheels. Handles toward -Y. The bundles on it are a node of their
own (`Lading`), so the cart can also go empty. Origin on the ground below the axle."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset

reset()
b = Builder("Handkar")
b.box((1.2, 1.9, 0.12), (0, 0.2, 0.62), "Wood")
for x in (-0.6, 0.6):
    b.box((0.08, 1.9, 0.3), (x, 0.2, 0.75), "WoodDark")
b.box((1.2, 0.08, 0.3), (0, 1.12, 0.75), "WoodDark")
for s in (-1, 1):
    b.box((0.05, 1.5, 0.05), (s * 0.45, -1.2, 0.8), "Wood", rot=(0.1, 0, 0))
b.build(bevel=0.02)

w = Builder("Wielen")
R, SEGS = 0.55, 18


def wheel(x):
    """An iron tyre round a wooden rim, eight spokes and a hub: you look through it."""
    at = lambda dx, r, a: (x + dx, 0.2 + r * math.cos(a), R + r * math.sin(a))
    for i in range(SEGS):
        a, c = math.tau * i / SEGS, math.tau * (i + 1) / SEGS
        out = (0, math.cos((a + c) / 2), math.sin((a + c) / 2))
        w.quad([at(-0.035, R, a), at(-0.035, R, c), at(0.035, R, c), at(0.035, R, a)], "Metal", out)
        w.quad([at(-0.03, 0.47, a), at(-0.03, 0.47, c), at(0.03, 0.47, c), at(0.03, 0.47, a)], "WoodDark", [-v for v in out])
        for dx, side in ((-1, -1), (1, 1)):
            w.quad([at(dx * 0.03, 0.47, a), at(dx * 0.03, 0.47, c), at(dx * 0.033, 0.532, c), at(dx * 0.033, 0.532, a)], "WoodDark", (side, 0, 0))
            w.quad([at(dx * 0.033, 0.532, a), at(dx * 0.033, 0.532, c), at(dx * 0.035, R, c), at(dx * 0.035, R, a)], "Metal", (side, 0, 0))
    for k in range(8):
        a = (k + 0.5) * math.tau / 8
        across = lambda dx, r, off: (x + dx, 0.2 + r * math.cos(a) - off * math.sin(a), R + r * math.sin(a) + off * math.cos(a))
        w.loft([[across(sx * 0.02, r, sy * wide) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for r, wide in ((0.05, 0.024), (0.48, 0.018))], "Wood", cap_first=False, cap_last=False)
    w.cyl(0.085, 0.085, 0.16, (x, 0.2, R), "WoodDark", segs=10, rot=(0, math.pi / 2, 0))
    w.cyl(0.04, 0.04, 0.2, (x, 0.2, R), "Metal", segs=8, rot=(0, math.pi / 2, 0))


for s in (-1, 1):
    wheel(s * 0.72)
w.box((1.44, 0.07, 0.07), (0, 0.2, R), "Metal")
w.build()
load = Builder("Lading")
load.box((0.9, 0.5, 0.35), (-0.1, 0.1, 0.95), "CoatBrown")
load.box((0.55, 0.5, 0.3), (0.3, 0.5, 1.0), "Scarf", rot=(0, 0, 0.3))
load.box((0.6, 0.4, 0.4), (-0.2, 0.7, 1.1), "Wood")
load.build(bevel=0.02)
export("handkar")
preview("handkar")
