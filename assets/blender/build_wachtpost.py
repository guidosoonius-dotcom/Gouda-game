"""Wachtpost: sentry box behind a low sandbag wall. The opening faces -X. Origin on the ground
in the middle of the box."""
import os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from _bags import wall
from _lib import Builder, export, preview, reset

reset()
rnd = random.Random(3)
b = Builder("Wachtpost")
for y in (-0.52, 0.52):
    b.box((1.1, 0.06, 2.1), (0, y, 1.05), "WoodDark")
b.box((0.06, 1.1, 2.1), (0.52, 0, 1.05), "WoodDark")
b.loft([[(x, -0.7, 2.1), (x, 0.7, 2.1), (x, 0, 2.55)] for x in (-0.7, 0.7)], "Wood")
wall(b, rnd, (5, 4, 5, 4), at=(-1.5, 0, 0), along="y")
b.build(smooth=True)                                                  # the game puts the sharp edges back (looks.ts)
export("wachtpost")
preview("wachtpost", view=(-1.0, -0.8, 0.6))
