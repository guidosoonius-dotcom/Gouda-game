"""Zandzakken: a breastwork of sandbags, six bags long and five high, some gone from the top row.
About 4 x 0.4 x 0.85 m, along X. Origin on the ground in the middle."""
import os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from _bags import bag, wall
from _lib import Builder, export, preview, reset

reset()
rnd = random.Random(11)
b = Builder("Zandzakken")
wall(b, rnd, (6, 5, 6, 5))
for x in (-1.25, -0.6, 0.72):
    bag(b, rnd, (x, (rnd.random() - 0.5) * 0.06, 4 * 0.19 * 0.86), (rnd.random() - 0.5) * 0.3)
bag(b, rnd, (1.45, -0.42, 0), 0.7)                                   # one that slid off
b.build(smooth=True)
export("zandzakken")
preview("zandzakken")
