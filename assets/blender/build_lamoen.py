"""Lamoen: what one horse needs to draw the wagon of De rit (`wagen.glb`), and where the driver sits.
Two nodes in the wagon's own frame (here: x across, up, forward; the front axle is at 0): `Lamoen`, the pair of
shafts on the front axle with cross bars, swingletree and traces, turns with the axle and rides on the horse's back;
`Bok`, the seat across the box and the footboard on its irons, belongs to the bed. HORSE has to be `HORSE_Z` in
`components/ride/team.ts`."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, Vector, export, preview, reset

HORSE = 2.5
# where the shafts pass: out of the bar on the axle, wide of the hind legs, up to the shoulder
SHAFT = [(0.48, 0.56, 0.20), (0.488, 0.63, 0.60), (0.505, 0.80, 1.05), (0.527, 1.00, 1.50),
         (0.535, 1.14, 1.95), (0.528, 1.215, 2.395), (0.508, 1.27, 2.75), (0.487, 1.315, 3.02)]


def at(p):
    """Wagon frame (across, up, forward) to Blender; the exporter makes forward +Z of it."""
    return (p[0], -p[2], p[1])


def curve(points, steps):
    """A smooth line through the points (Catmull-Rom)."""
    p = [Vector(q) for q in points]
    p = [p[0] * 2 - p[1], *p, p[-1] * 2 - p[-2]]
    out = []
    for i in range(1, len(p) - 2):
        for k in range(steps):
            t = k / steps
            out.append(0.5 * (2 * p[i] + (p[i + 1] - p[i - 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t * t
                              + (3 * p[i] - p[i - 1] - 3 * p[i + 1] + p[i + 2]) * t ** 3))
    return [*out, p[-2]]


def sweep(b, points, size, mat, segs=8, turn=0.5):
    """A rod or a strap along a line; `size(k)` gives half its width and half its height at 0..1 of the way."""
    rings = []
    for i, p in enumerate(points):
        along = (Vector(points[min(i + 1, len(points) - 1)]) - Vector(points[max(i - 1, 0)])).normalized()
        side = Vector((0, 1, 0)).cross(along)
        side = side.normalized() if side.length > 1e-3 else Vector((1, 0, 0))
        up = along.cross(side)
        w, h = size(i / (len(points) - 1))
        rings.append([at(Vector(p) + side * math.cos(math.tau * (k + turn) / segs) * w + up * math.sin(math.tau * (k + turn) / segs) * h) for k in range(segs)])
    b.loft(rings, mat)


def box(b, size, p, mat, tip=0.0):
    """A box in the wagon frame, tipped `tip` radians: its front edge up."""
    b.box((size[0], size[2], size[1]), at(p), mat, rot=(-tip, 0, 0))


def strap(b, points, high, mat="Boot"):
    r = math.sqrt(0.5)
    sweep(b, points, lambda k: (0.009 / r, high / 2 / r), mat, segs=4)


reset()
b = Builder("Lamoen")
box(b, (1.12, 0.1, 0.1), (0, 0.56, 0.2), "WoodDark")
for s in (-1, 1):
    box(b, (0.06, 0.014, 0.24), (s * 0.26, 0.617, 0.13), "Metal")            # hinged to the axle
    way = curve([(s * x, y, z) for x, y, z in SHAFT], 2)
    sweep(b, way, lambda k: ((0.045 - 0.014 * k), (0.047 - 0.015 * k)), "WoodDark")
    n = len(way)
    sweep(b, way[-2:], lambda k: (0.037 - 0.002 * k, 0.038 - 0.002 * k), "Metal")
    # the loop of the back band round the shaft, and the staple the breeching pulls back on
    i = min(range(n), key=lambda k: abs(way[k].z - (HORSE - 0.105)))
    along = (way[i + 1] - way[i - 1]).normalized() * 0.03
    sweep(b, [way[i] - along, way[i] + along], lambda k: (0.05, 0.052), "Boot")
    strap(b, [(s * 0.449, 1.2, HORSE - 0.78), (s * 0.485, 1.17, HORSE - 0.66), (s * 0.535, 1.145, HORSE - 0.52)], 0.036)
    # traces: from the flank past the hind leg to the swingletree
    strap(b, [(s * 0.449, 1.185, HORSE - 0.74), (s * 0.458, 1.05, HORSE - 0.93), (s * 0.44, 0.83, HORSE - 1.22), (s * 0.41, 0.625, HORSE - 1.5)], 0.042)
    sweep(b, [(s * 0.375, 0.62, 0.985), (s * 0.43, 0.62, 0.985)], lambda k: (0.03, 0.03), "Metal")
box(b, (0.95, 0.075, 0.07), (0, 0.688, 0.78), "WoodDark")
box(b, (0.05, 0.05, 0.24), (0, 0.645, 0.88), "Metal")
sweep(b, [(x, 0.62, 0.985) for x in (-0.42, -0.2, 0, 0.2, 0.42)], lambda k: (0.038 - 0.028 * abs(k - 0.5),) * 2, "Wood")
b.build(smooth=True)

b = Builder("Bok")
box(b, (1.56, 0.036, 0.3), (0, 1.846, 0.18), "Wood")
box(b, (0.62, 0.03, 0.34), (0, 1.878, 0.19), "Jute")                           # an empty sack to sit on
box(b, (0.6, 0.11, 0.022), (0, 1.835, 0.352), "Jute", tip=0.12)
box(b, (1.3, 0.03, 0.25), (0, 1.462, 0.9), "Wood", tip=0.44)
box(b, (1.3, 0.045, 0.03), (0, 1.52, 1.012), "WoodDark", tip=0.44)
for s in (-0.52, 0.52):
    for p, q in (((s, 1.40, 0.45), (s, 1.40, 0.8)), ((s, 1.08, 0.455), (s, 1.49, 1.0))):
        sweep(b, [p, q], lambda k: (0.024, 0.009), "Metal", segs=4)
b.build(smooth=True)
export("lamoen")
preview("lamoen", view=(1.0, -0.9, 0.55))
