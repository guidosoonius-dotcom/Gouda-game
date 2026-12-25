"""Zak: one jute sack of grain lying on its side: full and slack, sewn shut at one end with two ears,
the other end gathered in folds and tied off. About 0.9 x 0.5 x 0.32 m. Length along X (game: across
the cart). Origin on the ground under its middle."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset

reset()
rnd = random.Random(5)
b = Builder("Zak")
N = 16
rings = []
# x, half width, height above the middle and below it, height of the middle, depth of the folds
PROFILE = [(-0.45, 0.235, 0.012, 0.012, 0.10, 0.0), (-0.41, 0.235, 0.075, 0.06, 0.11, 0.0), (-0.33, 0.245, 0.15, 0.115, 0.125, 0.1), (-0.2, 0.255, 0.185, 0.125, 0.13, 0.0),
           (-0.04, 0.25, 0.19, 0.125, 0.13, 0.25), (0.12, 0.25, 0.18, 0.125, 0.13, 0.0), (0.24, 0.225, 0.155, 0.12, 0.13, 0.35), (0.33, 0.165, 0.115, 0.095, 0.13, 0.7),
           (0.385, 0.075, 0.062, 0.06, 0.13, 0.8), (0.405, 0.042, 0.04, 0.04, 0.13, 0.3), (0.43, 0.05, 0.04, 0.036, 0.126, 0.6), (0.455, 0.06, 0.036, 0.03, 0.112, 0.7)]
for x, w, up, down, mid, fold in PROFILE:
    ring = []
    for k in range(N):
        a = k / N * math.tau
        c, s = math.cos(a), math.sin(a)
        # a rounded box rather than an ellipse, flat where it lies
        q = (abs(c) ** 2.7 + abs(s) ** 2.7) ** (-1 / 2.7)
        crease = 1 - 0.09 * fold * (0.5 + 0.5 * math.cos(k * math.pi + x * 9)) + (rnd.random() - 0.5) * 0.035
        z = mid + s * q * (up if s > 0 else down) * crease
        ring.append((x + 0.006 * fold * math.cos(k * math.pi), c * q * w * crease, max(z, 0.004)))
    rings.append(ring)
b.loft(rings, "Jute")
b.cyl(0.05, 0.05, 0.022, (0.405, 0, 0.13), "JuteDark", segs=8, rot=(0, math.pi / 2, 0))
b.build(smooth=True)
export("zak")
preview("zak", view=(0.6, -1.0, 0.7))
