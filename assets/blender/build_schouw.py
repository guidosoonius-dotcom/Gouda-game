"""Schouw: flat-bottomed Dutch rowboat with two separately animated oars and `Zeil`, a man under a tarpaulin.
4.2 m long, 1.4 m beam, bow toward +Y (game -Z), origin at the waterline amidships."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset

LENGTH_AFT, LENGTH_FWD = 2.0, 2.2
GUNWALE, BOTTOM, FLOOR = 0.38, -0.12, 0.02
HALF = [(-LENGTH_AFT, 0.52), (-1.2, 0.66), (0.2, 0.70), (1.2, 0.56), (1.85, 0.24), (LENGTH_FWD, 0.0)]


def ring(z, sx=1.0, sy=1.0):
    right = [(x * sx, y * sy, z) for y, x in HALF]
    left = [(-x * sx, y * sy, z) for y, x in reversed(HALF[:-1])]
    return right + left


def tarpaulin():
    """A man on the floor behind the rower, under a tarpaulin: his head, his shoulders and his knees push it up.
    Its origin is on the floor boards, so that the game can let it slide down."""
    b = Builder("Zeil")
    nx, ny, y0 = 18, 18, 0.3
    #         x      y      top   radius: head, both shoulders, back, both knees
    humps = [(0.02, -0.07, 0.80, 0.125), (-0.17, -0.12, 0.60, 0.13), (0.18, -0.12, 0.59, 0.13), (0.0, -0.2, 0.62, 0.17), (-0.12, 0.17, 0.50, 0.1), (0.14, 0.14, 0.46, 0.1)]
    xs = [(i / nx * 2 - 1) * 0.5 for i in range(nx + 1)]
    ys = [(j / ny * 2 - 1) * 0.42 for j in range(ny + 1)]
    rim = lambda i, j: i in (0, nx) or j in (0, ny)
    # what lies under it
    solid = [[0.02 for _ in xs] for _ in ys]
    for j, y in enumerate(ys):
        for i, x in enumerate(xs):
            for hx, hy, top, r in humps:
                d = math.hypot(x - hx, y - hy) / r
                if d < 1:
                    solid[j][i] = max(solid[j][i], top - r + r * math.sqrt(1 - d * d))
    # the cloth sinks until it rests on that, its edge on the boards
    z = [[0.02 if rim(i, j) else max(0.45, solid[j][i]) for i in range(nx + 1)] for j in range(ny + 1)]
    for _ in range(160):
        z = [[z[j][i] if rim(i, j) else max(solid[j][i], (z[j - 1][i] + z[j + 1][i] + z[j][i - 1] + z[j][i + 1]) / 4 - 0.0016) for i in range(nx + 1)] for j in range(ny + 1)]
    rows = []
    for j, y in enumerate(ys):
        row = []
        for i, x in enumerate(xs):
            # folds run down from the head, deepest where the cloth hangs free
            a, r = math.atan2(y + 0.07, x - 0.02), math.hypot(x, y)
            free = min(1, max(0, z[j][i] - solid[j][i]) * 8)
            fold = (0.02 * math.sin(a * 8 + 1.0) + 0.012 * math.sin(a * 15 + 4 * r)) * free * (0 if rim(i, j) else 1)
            row.append(b.bm.verts.new((x, y, z[j][i] + fold)))
        rows.append(row)
    idx = b._index("JuteDark")
    for a0, a1 in zip(rows, rows[1:]):
        for i in range(nx):
            b.bm.faces.new([a0[i], a0[i + 1], a1[i + 1], a1[i]]).material_index = idx
    obj = b.build(smooth=True)
    obj.location = (0, y0, FLOOR + 0.02)


def oar(name, side):
    """Oar with its origin at the oarlock; the shaft runs outboard along local X."""
    b = Builder(name)
    b.cyl(0.03, 0.03, 2.4, (side * 0.75, 0, -0.1), "Wood", segs=6, rot=(0, 1.5708 + side * 0.14, 0))
    b.box((0.55, 0.16, 0.035), (side * 1.9, 0, -0.27), "Wood", rot=(0, side * 0.14, 0))
    obj = b.build(bevel=0.012)
    obj.location = (side * 0.7, -0.15, GUNWALE + 0.04)
    return obj


reset()
hull = Builder("Hull")
hull.loft([ring(BOTTOM, 0.72, 0.97), ring(GUNWALE)], "Wood", cap_last=False)
hull.loft([ring(GUNWALE), ring(GUNWALE, 0.9, 0.975), ring(FLOOR, 0.66, 0.94)], "WoodDark", cap_first=False)
hull.box((1.34, 0.06, 0.05), (0, -0.15, GUNWALE - 0.02), "Wood")
for y in (-1.35, -0.4, 0.95):
    hull.box((1.18, 0.24, 0.04), (0, y, 0.26), "Wood")
hull.build(bevel=0.015)

tarpaulin()
oar("OarL", -1)
oar("OarR", 1)

export("schouw")
preview("schouw", view=(1.0, -1.0, 0.9))
