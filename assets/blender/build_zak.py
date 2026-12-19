"""Zak: one jute sack of grain lying on its side, tied at one end. About 0.8 x 0.45 x 0.3 m.
Length along X (game: across the cart). Origin on the ground under its middle."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset

reset()
b = Builder("Zak")
# a soft pillow: lofted rings, fuller in the middle, flattened where it lies
rings = []
for x, w, h in ((-0.4, 0.13, 0.08), (-0.34, 0.2, 0.2), (-0.15, 0.23, 0.27), (0.12, 0.23, 0.28), (0.3, 0.2, 0.22), (0.38, 0.14, 0.12)):
    ring = []
    for k in range(8):
        import math
        a = k / 8 * math.tau
        ring.append((x, math.cos(a) * w, h / 2 + math.sin(a) * h / 2 * (0.85 if math.sin(a) < 0 else 1)))
    rings.append(ring)
b.loft(rings, "Jute")
b.cyl(0.05, 0.035, 0.1, (0.43, 0, 0.06), "JuteDark", segs=6, rot=(0, 1.5708, 0))
b.box((0.03, 0.09, 0.09), (0.395, 0, 0.06), "JuteDark")
b.build(bevel=0.012)
export("zak")
preview("zak", view=(0.6, -1.0, 0.7))
