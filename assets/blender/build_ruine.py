"""Ruine: a house hit by a bomb, cut open. Facade on x = 0 facing -X like the gevels, 5.6 m wide: ragged
party walls that still show the plaster and the wallpaper of two floors, a hearth hanging halfway up, a
floor that came down on one side, and the front of the house as a heap on the pavement. Origin on the ground."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset
from _rubble import beam, mound, scatter

W, D, T = 5.6, 8.0, 0.4
reset()
rnd = random.Random(44)
b = Builder("Ruine")


def ragged(p0, p1, h0, h1, mat, steps=9, t=T):
    """A wall from p0 to p1 whose top is broken off in steps, from about h0 high to about h1."""
    n = math.dist(p0, p1)
    ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    for i in range(steps):
        k = (i + 0.5) / steps
        h = max(0.5, h0 + (h1 - h0) * k + (rnd.random() - 0.5) * 1.1)
        b.box((n / steps + 0.004, t, h), (p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k, h / 2), mat, rot=(0, 0, ang))
        yield k, h


# the party walls: lower toward the street, where the blast came from
for side, (front, back) in ((-1, (5.2, 9.4)), (1, (2.6, 7.6))):
    y = side * (W / 2 - T / 2)
    tops = list(ragged((0.2, y), (D, y), front, back, "BrickDark"))
    inner = y - side * (T / 2 + 0.015)
    for k, h in tops:                                                   # plaster and paper, a floor at a time
        x = 0.2 + (D - 0.2) * k
        for z0, z1, mat in ((0.0, 2.75, "Stucco"), (3.05, 5.7, "Paper"), (6.0, 8.6, "Stucco")):
            top = min(z1, h - 0.25 - rnd.random() * 0.5)
            if top > z0 + 0.4:
                b.box(((D - 0.2) / 9 + 0.004, 0.03, top - z0), (x, inner, (z0 + top) / 2), mat)
    # ends of the beams that carried the floors
    for z in (2.9, 5.85):
        for i in range(6):
            x = 0.9 + i * 1.25
            if min(tops, key=lambda t: abs(0.2 + (D - 0.2) * t[0] - x))[1] > z + 0.4:
                b.box((0.16, 0.35 + rnd.random() * 0.5, 0.2), (x, y - side * 0.45, z), "Soot")
list(ragged((D, -W / 2), (D, W / 2), 8.6, 6.4, "BrickDark", steps=7))
# the hearth and the flue of the first floor
b.box((0.9, 0.35, 1.15), (5.6, -W / 2 + T + 0.18, 3.65), "Stone")
b.box((0.6, 0.37, 0.75), (5.6, -W / 2 + T + 0.19, 3.45), "Soot")
b.box((0.7, 0.3, 3.4), (5.6, -W / 2 + T + 0.15, 5.9), "Brick")
# stumps of the front
for y, h in ((-2.35, 3.4), (-1.55, 1.9), (-0.75, 0.9), (0.6, 0.6), (1.45, 1.5), (2.3, 2.7)):
    b.box((T, 0.82, h), (0.2, y, h / 2), "Brick")
# the first floor came down on one side
b.box((5.2, W - 1.2, 0.2), (4.9, 0.3, 2.0), "Wood", rot=(-0.42, 0.1, 0))
for i in range(5):
    beam(b, (2.4 + i * 1.1, -2.2, 3.0 - i * 0.05), (2.2 + i * 1.15, 2.2, 0.9 + rnd.random() * 0.4), 0.17)
beam(b, (-1.5, -1.6, 0.2), (2.6, -0.4, 3.3), 0.18)
beam(b, (-1.0, 1.9, 0.25), (1.9, 0.5, 2.5), 0.15, "WoodDark")
# the front of the house lies on the pavement
heap = mound(b, rnd, 2.3, 3.1, 1.25, at=(0.5, 0.2), segs=15)
scatter(b, rnd, heap, 2.3, 3.1, 66, at=(0.4, 0.2), spread=1.12)
b.build()
export("ruine")
preview("ruine", view=(-1.0, -0.8, 0.6))
