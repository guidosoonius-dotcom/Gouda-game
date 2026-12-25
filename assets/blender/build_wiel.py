"""Wiel: a wagon wheel of radius 1 on an axle along X, scaled in the game. Twelve spokes, felloes that show
their joints, an iron tyre and a turned hub with two bands."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset

reset()
b = Builder("Wiel")
SEGS = 36


def ring(r_out, r_in, half, mat, start=0.0, sweep=math.tau, segs=SEGS, inner=True):
    """A flat ring (or a piece of one) round the X axis."""
    for i in range(segs):
        a, c = start + sweep * i / segs, start + sweep * (i + 1) / segs
        p = lambda x, r, t: (x, r * math.cos(t), r * math.sin(t))
        mid = (math.cos((a + c) / 2), math.sin((a + c) / 2))
        b.quad([p(-half, r_out, a), p(-half, r_out, c), p(half, r_out, c), p(half, r_out, a)], mat, (0, *mid))
        if inner:
            b.quad([p(-half, r_in, a), p(-half, r_in, c), p(half, r_in, c), p(half, r_in, a)], mat, (0, -mid[0], -mid[1]))
        for x in (-half, half):
            b.quad([p(x, r_in, a), p(x, r_in, c), p(x, r_out, c), p(x, r_out, a)], mat, (x, 0, 0))


ring(1.0, 0.95, 0.088, "Metal", inner=False)
for k in range(6):                                                   # six felloes with a joint between them
    ring(0.95, 0.80, 0.075, "Wood", start=k * math.tau / 6 + 0.002, sweep=math.tau / 6 - 0.004, segs=6)
for k in range(12):
    a = (k + 0.5) * math.tau / 12
    ca, sa = math.cos(a), math.sin(a)
    rings = []
    for r, w, d, x in ((0.15, 0.045, 0.06, 0.05), (0.45, 0.034, 0.042, 0.02), (0.82, 0.036, 0.04, 0.0)):   # a little dished
        rings.append([(x + sx * d, r * ca - sy * w * sa, r * sa + sy * w * ca) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    b.loft(rings, "Wood", cap_first=False, cap_last=False)
hub = [(-0.24, 0.10), (-0.24, 0.15), (-0.10, 0.19), (0.10, 0.19), (0.26, 0.15), (0.26, 0.10)]
b.loft([[(x, r * math.cos(i * math.tau / 14), r * math.sin(i * math.tau / 14)) for i in range(14)] for x, r in hub], "Wood")
for x, r in ((-0.21, 0.165), (0.21, 0.172)):
    b.loft([[(x + o, (r if o in (-0.025, 0.025) else r) * math.cos(i * math.tau / 14), r * math.sin(i * math.tau / 14)) for i in range(14)] for o in (-0.025, 0.025)], "Metal")
b.cyl(0.075, 0.075, 0.06, (0.28, 0, 0), "Metal", segs=10, rot=(0, math.pi / 2, 0))
b.build(smooth=True)
export("wiel")
preview("wiel", view=(1.0, -0.6, 0.35))
