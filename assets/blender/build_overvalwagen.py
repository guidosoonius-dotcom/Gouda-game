"""Overvalwagen: the covered lorry of the raid. Nose toward -Y (so +Z in the game), origin on the ground. Headlights taped
down to a slit and white paint on the bumper and mudguards, as the blackout asked; no marks or numbers on it."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset

reset()
b = Builder("Overvalwagen")
body, dark = "Uniform", "Metal"
b.box((1.1, 4.7, 0.16), (0, 0.1, 0.62), dark)                                  # frame
for y in (-1.6, 1.45):
    for s in (-1, 1):
        b.cyl(0.42, 0.42, 0.25, (s * 0.84, y, 0.42), "Boot", segs=14, rot=(0, math.pi / 2, 0))
        b.cyl(0.19, 0.19, 0.27, (s * 0.84, y, 0.42), dark, segs=10, rot=(0, math.pi / 2, 0))
# the nose: narrower toward the radiator
ring = lambda y, w, lo, hi: [(-w, y, lo), (w, y, lo), (w, y, hi - 0.16), (w - 0.16, y, hi), (-w + 0.16, y, hi), (-w, y, hi - 0.16)]
b.loft([ring(-2.3, 0.4, 0.68, 1.34), ring(-1.15, 0.62, 0.68, 1.5)], body)
b.box((0.62, 0.05, 0.56), (0, -2.32, 0.98), "Boot")                            # radiator
for i in range(5):
    b.box((0.035, 0.03, 0.54), (-0.24 + i * 0.12, -2.35, 0.98), dark)
for s in (-1, 1):                                                              # mudguards, painted white at the front edge
    b.box((0.36, 0.95, 0.06), (s * 0.8, -1.6, 0.94), body)
    b.box((0.36, 0.06, 0.34), (s * 0.8, -2.08, 0.79), body, rot=(0.35, 0, 0))
    b.box((0.37, 0.03, 0.09), (s * 0.8, -2.12, 0.92), "WoodWhite")
    b.box((0.34, 0.5, 0.05), (s * 0.84, -0.85, 0.6), dark)                     # step
    b.cyl(0.14, 0.14, 0.16, (s * 0.56, -2.3, 1.12), dark, segs=12, rot=(math.pi / 2, 0, 0))
    b.box((0.17, 0.02, 0.035), (s * 0.56, -2.39, 1.12), "Lamp")                # all the light they may show
b.box((1.75, 0.09, 0.15), (0, -2.46, 0.6), dark)
for s in (-1, 1):
    b.box((0.3, 0.02, 0.15), (s * 0.7, -2.51, 0.6), "WoodWhite")
# the cab
b.box((1.62, 1.05, 0.95), (0, -0.62, 1.12), body)
b.loft([[(-0.8, -1.12, 1.58), (0.8, -1.12, 1.58), (0.8, -0.1, 1.58), (-0.8, -0.1, 1.58)],
        [(-0.74, -0.98, 2.12), (0.74, -0.98, 2.12), (0.74, -0.1, 2.12), (-0.74, -0.1, 2.12)]], body)
for s in (-1, 1):
    b.box((0.62, 0.03, 0.36), (s * 0.35, -1.075, 1.84), "WindowDark", rot=(-0.25, 0, 0))
    b.box((0.03, 0.6, 0.34), (s * 0.785, -0.55, 1.83), "WindowDark", rot=(0, s * -0.1, 0))
b.box((1.56, 1.0, 0.07), (0, -0.53, 2.14), body)
# the load bed, and canvas over hoops
b.box((1.86, 2.75, 0.5), (0, 1.3, 1.0), body)
for y in (0.35, 1.3, 2.25):
    b.box((1.9, 0.07, 0.52), (0, y, 1.0), dark)
arch = [(0.9 * math.cos(a), 1.72 + 0.74 * math.sin(a)) for a in (math.pi * i / 8 for i in range(9))]
hoop = lambda y, k: [(-0.9 * k, y, 1.25)] + [(-x * k, y, 1.72 + (z - 1.72) * k) for x, z in arch] + [(0.9 * k, y, 1.25)]
b.loft([hoop(0.0, 0.99), hoop(0.45, 0.965), hoop(0.9, 1.0), hoop(1.35, 0.965), hoop(1.8, 1.0), hoop(2.25, 0.965), hoop(2.66, 1.0)], "Paper", cap_last=False)
b.poly([(-0.86, 2.6, 1.25), (0.86, 2.6, 1.25), (0.86, 2.6, 2.1), (0, 2.6, 2.44), (-0.86, 2.6, 2.1)], "Soot")
b.build(bevel=0)
export("overvalwagen")
preview("overvalwagen")
