"""Puin: a heap of rubble in the street, about 3 m across, with a broken beam and a window frame in it.
Origin on the ground. See _rubble.py."""
import os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset
from _rubble import beam, mound, scatter

reset()
rnd = random.Random(26)
b = Builder("Puin")
height = mound(b, rnd, 1.45, 1.3, 0.62)
scatter(b, rnd, height, 1.45, 1.3, 62)
beam(b, (-1.35, -0.7, 0.1), (1.15, 0.35, 0.86), 0.17)
beam(b, (-0.2, 1.15, 0.05), (0.75, -0.75, 0.74), 0.12, "WoodDark")
beam(b, (-0.9, 0.75, 0.12), (0.1, 0.45, 0.98), 0.07, "WoodDark")
# half a window frame
beam(b, (0.45, -1.05, 0.1), (0.9, 0.0, 0.62), 0.06, "WoodWhite")
beam(b, (0.9, 0.0, 0.62), (1.3, -0.25, 0.42), 0.06, "WoodWhite")
beam(b, (0.68, -0.52, 0.36), (1.12, -0.74, 0.18), 0.045, "WoodWhite")
b.build()
export("puin")
preview("puin")
