"""Fiets: old Dutch roadster, 1.8 m long along Y (front toward +Y). Tyres and spokes, mudguards with the
white tail of the blackout years, a chain case, a hooded lamp. Origin on the ground between the wheels.
The cranks with their pedals are a part of their own (`Cranks`, origin on the axle): they go round with the feet."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset

R, AXLE = 0.34, 0.55
reset()
b = Builder("Fiets")


def rod(p, q, t, mat="Metal"):
    """A thin square tube from p to q."""
    d = [v - u for u, v in zip(p, q)]
    n = math.sqrt(sum(v * v for v in d))
    b.box((n, t, t), [(u + v) / 2 for u, v in zip(p, q)], mat, rot=(math.pi / 4 if abs(d[0]) < 0.01 else 0, -math.asin(d[2] / n), math.atan2(d[1], d[0])))


def ring(y, r, tube, mat, a0=0.0, a1=math.tau, n=20, wide=None, m=5):
    """A tyre (round, closed) or a mudguard (a strip `wide` across) around the axle at y."""
    closed = a1 - a0 >= math.tau - 1e-6
    rings = []
    for i in range(n + (0 if closed else 1)):
        a = a0 + (a1 - a0) * i / n
        c, s = math.cos(a), math.sin(a)
        if wide:
            pts = [(x, r + h) for x, h in ((-wide, -0.012), (-wide * 0.6, 0.0), (wide * 0.6, 0.0), (wide, -0.012), (wide * 0.6, -0.008), (-wide * 0.6, -0.008))]
        else:
            pts = [(tube * math.cos(math.tau * k / m), r + tube * math.sin(math.tau * k / m)) for k in range(m)]
        rings.append([(x, y + q * c, R + q * s) for x, q in pts])
    if closed:
        rings.append(rings[0])
        idx = b._index(mat)
        vs = [[b.bm.verts.new(p) for p in rg] for rg in rings[:-1]]
        k = len(vs[0])
        for i in range(len(vs)):
            for j in range(k):
                b.bm.faces.new([vs[i][j], vs[i][(j + 1) % k], vs[(i + 1) % len(vs)][(j + 1) % k], vs[(i + 1) % len(vs)][j]]).material_index = idx
    else:
        b.loft(rings, mat)


for y in (-AXLE, AXLE):
    ring(y, R - 0.022, 0.022, "Boot")
    ring(y, R - 0.052, 0.009, "Lead", n=16, m=3)
    for i in range(6):                                                    # spokes, right across
        a = math.pi * i / 6 + 0.2
        c, s = math.cos(a) * (R - 0.055), math.sin(a) * (R - 0.055)
        rod((0.012 * (-1) ** i, y - c, R - s), (-0.012 * (-1) ** i, y + c, R + s), 0.005, "Lead")
    b.cyl(0.022, 0.022, 0.1, (0, y, R), "Lead", segs=6, rot=(0, math.pi / 2, 0))
# mudguards; the tail of the rear one is painted white
ring(AXLE, R + 0.02, 0, "Metal", math.radians(25), math.radians(200), n=9, wide=0.032)
ring(-AXLE, R + 0.02, 0, "Metal", math.radians(-5), math.radians(140), n=7, wide=0.034)
ring(-AXLE, R + 0.021, 0, "WoodWhite", math.radians(140), math.radians(192), n=4, wide=0.036)

crank, seat, head, neck = (0, -0.2, 0.31), (0, -0.36, 0.84), (0, 0.34, 0.86), (0, 0.38, 0.7)
rod(seat, head, 0.026)
rod(crank, neck, 0.03)
rod(crank, (0, -0.4, 0.97), 0.028)
rod((0, 0.31, 0.98), (0, 0.42, 0.6), 0.032)
for x in (-0.05, 0.05):
    rod((x, 0.42, 0.62), (x, AXLE, R), 0.018)                             # fork
    rod((x, -AXLE, R), (x * 0.6, -0.37, 0.8), 0.016)                      # stays
    rod((x, -AXLE, R), (x * 0.8, -0.2, 0.31), 0.016)
# chain case
b.box((0.035, 0.42, 0.1), (0.062, -0.38, 0.325), "Metal")
b.cyl(0.095, 0.095, 0.036, (0.062, -0.2, 0.315), "Metal", segs=10, rot=(0, math.pi / 2, 0))
# bars that sweep far back, as on every roadster: you sit upright and the grips come to you; a bell, a hooded lamp
rod((0, 0.31, 0.98), (0, 0.3, 1.09), 0.024, "Lead")
for x in (-1, 1):
    rod((0, 0.3, 1.09), (x * 0.2, 0.37, 1.11), 0.02, "Lead")
    rod((x * 0.2, 0.37, 1.11), (x * 0.262, 0.12, 1.1), 0.02, "Lead")
    rod((x * 0.262, 0.14, 1.1), (x * 0.275, 0.0, 1.085), 0.032, "WoodDark")
b.cyl(0.028, 0.02, 0.03, (0.1, 0.36, 1.12), "Lead", segs=7)
b.cyl(0.045, 0.058, 0.09, (0, 0.47, 0.93), "Metal", segs=9, rot=(-math.pi / 2, 0, 0))
b.box((0.12, 0.06, 0.012), (0, 0.54, 0.985), "Metal", rot=(-0.3, 0, 0))
# saddle on springs, carrier with its stays
b.loft([[(-0.09, -0.56, 0.985), (0.09, -0.56, 0.985), (0.09, -0.56, 1.035), (-0.09, -0.56, 1.035)], [(-0.1, -0.47, 0.98), (0.1, -0.47, 0.98), (0.1, -0.47, 1.03), (-0.1, -0.47, 1.03)], [(-0.025, -0.28, 0.985), (0.025, -0.28, 0.985), (0.02, -0.28, 1.02), (-0.02, -0.28, 1.02)]], "WoodDark")
for x in (-0.055, 0.055):
    b.cyl(0.016, 0.016, 0.07, (x, -0.52, 0.95), "Lead", segs=5)
    rod((x * 1.6, -0.45, 0.735), (x * 1.6, -0.9, 0.735), 0.014)
    rod((x * 1.6, -0.86, 0.735), (x * 0.9, -AXLE, R), 0.012)
for i in range(4):
    b.box((0.19, 0.016, 0.01), (0, -0.5 - i * 0.125, 0.742), "Metal")
b.build()

# the pedal on the right (+X) stands at the top
c = Builder("Cranks")
c.cyl(0.013, 0.013, 0.2, (0, 0, 0), "Lead", segs=6, rot=(0, math.pi / 2, 0))
for side in (-1, 1):
    c.box((0.014, 0.026, 0.18), (side * 0.095, 0, side * 0.08), "Lead")
    c.cyl(0.017, 0.017, 0.095, (side * 0.15, 0, side * 0.165), "Boot", segs=6, rot=(0, math.pi / 2, 0))
c.build().location = crank
export("fiets")
preview("fiets", view=(1.0, -0.6, 0.5))
