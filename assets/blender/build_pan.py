"""Pan: one clay pantile that came loose, top end toward +Y (up the roof), lying flat. Origin under its middle."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset

reset()
b = Builder("Pan")
n = 11
# the S of a pantile: a roll on one side, a trough on the other
wave = [(-0.14 + 0.28 * i / (n - 1), 0.03 + 0.036 * math.sin(2 * math.pi * i / (n - 1))) for i in range(n)]
ring = lambda y, up: [(x, y, z + up + 0.014) for x, z in wave] + [(x, y, z + up) for x, z in reversed(wave)]
b.loft([ring(-0.2, 0.0), ring(0.2, 0.0)], "RoofRed")
b.box((0.05, 0.03, 0.03), (0, 0.18, 0.012), "RoofRed")
b.build(smooth=False)
export("pan")
preview("pan")
