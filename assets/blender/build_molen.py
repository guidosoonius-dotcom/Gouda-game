"""Molen: the body of a stage mill by the town moat, as a stump without sails or cap (De Korenbloem
was partly pulled down in 1926; whether it still turned in 1945 is not known, so no sails are shown).
An octagonal brick base on a tarred foot, a boarded upper body under a low lid, a stage on struts with a
railing round it, and against the -X side a low brick mill house: loading doors under a hoist beam in its
gable. About 16 m high, 15 m wide over the stage. Origin on the ground in the middle of the body; the doors
face -Y (game: +Z; `RideWorld` turns them toward the road)."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, bmesh, export, preview, reset

reset()
b = Builder("Molen")
FLAT = math.cos(math.pi / 8)                   # from the corner of an octagon to the middle of its side
FOOT, WAIST, TOP = (5.2, 0.0), (4.8, 6.2), (3.4, 14.6)     # radius and height of the body


def octa(r, z):
    return [(math.cos((k + 0.5) / 8 * math.tau) * r, math.sin((k + 0.5) / 8 * math.tau) * r, z) for k in range(8)]


def radius(z):
    (r0, z0), (r1, z1) = (FOOT, WAIST) if z < WAIST[1] else (WAIST, TOP)
    return r0 + (r1 - r0) * (z - z0) / (z1 - z0)


def on_side(k, z, size, mat, out=0.0, u=0.0, dz=0.0):
    """A board or pane flat against side k of the body (0: +X, 4: -X, 6: -Y), leaning with it. size: width, depth, height."""
    a = k * math.pi / 4
    (r0, z0), (r1, z1) = (FOOT, WAIST) if z < WAIST[1] else (WAIST, TOP)
    lean = math.atan2((r0 - r1) * FLAT, z1 - z0)
    d = radius(z) * FLAT + out * math.cos(lean) - dz * math.sin(lean)
    x, y = math.cos(a) * d - math.sin(a) * u, math.sin(a) * d + math.cos(a) * u
    b.box(size, (x, y, z + dz * math.cos(lean) + out * math.sin(lean)), mat, rot=(lean, 0, a - math.pi / 2))


def side_window(k, z, w, h, shutters=False):
    on_side(k, z, (w, 0.10, h), "WoodWhite")
    for dz in (h * 0.23, -h * 0.23):
        on_side(k, z, (w * 0.78, 0.10, h * 0.40), "WindowDark", 0.02, 0, dz)
    on_side(k, z, (w * 0.06, 0.10, h * 0.9), "WoodWhite", 0.03)
    on_side(k, z, (w * 1.2, 0.20, 0.07), "StonePale", 0.03, 0, -h / 2 - 0.03)
    if shutters:
        for s in (-1, 1):
            on_side(k, z, (w * 0.46, 0.08, h), "Shutter", 0.02, s * w * 0.75)


# the body: tarred foot, brick, a course of stone, boards with a batten over every corner, a low lid
b.loft([octa(5.30, 0), octa(5.26, 0.6)], "Soot", cap_first=False)
b.loft([octa(5.2, 0.6), octa(WAIST[0], WAIST[1])], "Brick", cap_first=False, cap_last=False)
b.loft([octa(4.92, 5.72), octa(4.92, 5.94)], "StonePale")
b.loft([octa(*WAIST), octa(*TOP)], "WoodTar", cap_first=False, cap_last=False)
for k in range(8):
    a = (k + 0.5) / 8 * math.tau
    lean = math.atan2(WAIST[0] - TOP[0], TOP[1] - WAIST[1])
    r, h = (WAIST[0] + TOP[0]) / 2 + 0.01, math.hypot(WAIST[0] - TOP[0], TOP[1] - WAIST[1])
    b.box((0.26, 0.09, h), (math.cos(a) * r, math.sin(a) * r, (WAIST[1] + TOP[1]) / 2), "WoodDark", rot=(lean, 0, a - math.pi / 2))
b.loft([octa(3.86, 14.45), octa(3.90, 14.68)], "WoodWhite")
b.loft([octa(3.96, 14.68), octa(0.5, 16.1)], "Lead")

# the stage: struts out of the brick, joists, a deck, and a railing round it
OUT = 7.1
for k in range(16):
    a = k / 16 * math.tau
    c, s = math.cos(a), math.sin(a)
    wall = 4.95 * (FLAT if k % 2 == 0 else 1.0)
    lo, hi = (wall - 0.1, 3.3), (OUT - 0.55, 5.92)
    length, tilt = math.hypot(hi[0] - lo[0], hi[1] - lo[1]), math.atan2(hi[0] - lo[0], hi[1] - lo[1])
    m = (lo[0] + hi[0]) / 2
    b.box((0.15, 0.17, length), (c * m, s * m, (lo[1] + hi[1]) / 2), "WoodDark", rot=(-tilt, 0, a - math.pi / 2))
    b.box((0.15, OUT - 4.4, 0.18), (c * (OUT + 4.4) / 2, s * (OUT + 4.4) / 2, 6.0), "WoodDark", rot=(0, 0, a - math.pi / 2))
    b.box((0.09, 0.09, 1.12), (c * (OUT - 0.08), s * (OUT - 0.08), 6.72), "WoodWhite", rot=(0, 0, a - math.pi / 2))
    e = (k + 0.5) / 16 * math.tau
    c, s, f = math.cos(e), math.sin(e), math.cos(math.pi / 16)
    span = 2 * OUT * math.sin(math.pi / 16)
    b.box((span, 0.12, 0.2), (c * OUT * f, s * OUT * f, 6.06), "WoodDark", rot=(0, 0, e - math.pi / 2))
    for z, t in ((7.27, 0.1), (6.78, 0.07)):
        b.box((span, 0.06, t), (c * (OUT - 0.08) * f, s * (OUT - 0.08) * f, z), "WoodWhite", rot=(0, 0, e - math.pi / 2))
    # two rings of deck, each side its own part, so the grain runs round the mill
    for r in (5.2, 6.4):
        b.box((2 * (r + 0.58) * math.tan(math.pi / 16), 1.18, 0.07), (c * r * f, s * r * f, 6.13), "Wood", rot=(0, 0, e - math.pi / 2))

# doors and windows
for k in (4, 6):                               # out onto the stage
    on_side(k, 7.22, (1.16, 0.12, 2.1), "WoodWhite")
    on_side(k, 7.18, (0.94, 0.12, 1.96), "Shutter", 0.03)
side_window(5, 8.3, 0.95, 1.25)
side_window(5, 11.7, 0.85, 1.1)
side_window(6, 11.0, 0.85, 1.1)
side_window(4, 11.0, 0.85, 1.1)
side_window(5, 2.1, 1.0, 1.5, shutters=True)
on_side(6, 1.5, (2.24, 0.14, 3.0), "WoodWhite")
for s in (-1, 1):
    on_side(6, 1.42, (0.97, 0.12, 2.76), "Shutter", 0.04, s * 0.5)
    for dz in (-0.95, 0.85):
        on_side(6, 1.42, (0.78, 0.12, 0.09), "Metal", 0.06, s * 0.56, dz)
on_side(6, 3.14, (2.6, 0.2, 0.26), "StonePale", 0.02)
b.box((2.5, 0.7, 0.14), (0, -5.05, 0.07), "Stone")

# the mill house: gable with loading doors to the road, a hoist beam over the hatch above them
X0, X1, Y0, Y1, EAVE, RIDGE = -11.3, -4.5, -3.5, 3.1, 3.3, 6.5
XM = (X0 + X1) / 2
b.quad([(X0, Y0, 0.5), (X0, Y1, 0.5), (X0, Y1, EAVE), (X0, Y0, EAVE)], "Brick", (-1, 0, 0))
b.quad([(X1, Y0, 0.5), (X1, Y1, 0.5), (X1, Y1, EAVE), (X1, Y0, EAVE)], "Brick", (1, 0, 0))
for y, n in ((Y0, -1), (Y1, 1)):
    b.quad([(X0, y, 0.5), (X1, y, 0.5), (X1, y, EAVE), (XM, y, RIDGE), (X0, y, EAVE)], "Brick", (0, n, 0))
    b.quad([(X0 - 0.04, y + n * 0.04, 0), (X1 + 0.04, y + n * 0.04, 0), (X1 + 0.04, y + n * 0.04, 0.5), (X0 - 0.04, y + n * 0.04, 0.5)], "Soot", (0, n, 0))
for x, n in ((X0, -1), (X1, 1)):
    b.quad([(x + n * 0.04, Y0 - 0.04, 0), (x + n * 0.04, Y1 + 0.04, 0), (x + n * 0.04, Y1 + 0.04, 0.5), (x + n * 0.04, Y0 - 0.04, 0.5)], "Soot", (n, 0, 0))
slope = math.atan2(RIDGE - EAVE, X1 - XM)
run = math.hypot(X1 - XM, RIDGE - EAVE) + 0.35
for s in (-1, 1):
    # tiles, a white board along the gable, a gutter
    at = (XM + s * math.cos(slope) * run / 2, (Y0 + Y1) / 2, RIDGE + 0.07 - math.sin(slope) * run / 2)
    b.box((run, Y1 - Y0 + 0.3, 0.12), at, "RoofRed", rot=(0, s * slope, 0))
    b.box((run, 0.07, 0.24), (at[0], Y0 - 0.17, at[2] - 0.02), "WoodWhite", rot=(0, s * slope, 0))
    b.box((0.14, Y1 - Y0 + 0.3, 0.12), (XM + s * (math.cos(slope) * run + 0.05), at[1], RIDGE - math.sin(slope) * run - 0.02), "Lead")
b.box((0.34, Y1 - Y0 + 0.32, 0.16), (XM, (Y0 + Y1) / 2, RIDGE + 0.12), "RoofRed")
b.box((0.8, 0.8, 1.7), (XM + 0.2, Y1 - 1.0, RIDGE + 0.35), "Brick")
b.box((0.95, 0.95, 0.14), (XM + 0.2, Y1 - 1.0, RIDGE + 1.2), "StonePale")


def wall(x, y, n, z, w, h, d, mat, u=0.0, off=0.0):
    """A board flat against a wall of the house that faces n (-X or -Y)."""
    if n[0]:
        b.box((d, w, h), (x + n[0] * off, y + u, z), mat)
    else:
        b.box((w, d, h), (x + u, y + n[1] * off, z), mat)


def window(x, y, n, z, w, h, shutters=True):
    wall(x, y, n, z, w, h, 0.1, "WoodWhite")
    for dz in (h * 0.23, -h * 0.23):
        wall(x, y, n, z + dz, w * 0.8, h * 0.41, 0.1, "WindowDark", off=0.02)
    wall(x, y, n, z, w * 0.06, h * 0.9, 0.1, "WoodWhite", off=0.03)
    wall(x, y, n, z - h / 2 - 0.04, w * 1.15, 0.08, 0.22, "StonePale", off=0.04)
    if shutters:
        for s in (-1, 1):
            wall(x, y, n, z, w * 0.46, h, 0.08, "Shutter", u=s * w * 0.74, off=0.03)


ROAD, FIELD = (0, -1), (-1, 0)
wall(XM, Y0, ROAD, 1.4, 2.3, 2.8, 0.12, "WoodWhite")
for s in (-1, 1):
    wall(XM, Y0, ROAD, 1.34, 1.0, 2.62, 0.12, "Shutter", u=s * 0.52, off=0.03)
    for dz in (0.4, 2.2):
        wall(XM, Y0, ROAD, dz, 0.8, 0.08, 0.12, "Metal", u=s * 0.58, off=0.05)
wall(XM, Y0, ROAD, 4.0, 1.2, 1.34, 0.1, "WoodWhite")
wall(XM, Y0, ROAD, 4.0, 1.0, 1.18, 0.1, "Soot", off=0.02)          # the hatch stands open: dark inside
wall(XM, Y0, ROAD, 4.0, 0.5, 1.18, 0.05, "Shutter", u=-0.84, off=0.09)
wall(XM, Y0, ROAD, 4.0, 0.5, 1.18, 0.05, "Shutter", u=0.84, off=0.09)
b.box((0.16, 1.7, 0.2), (XM, Y0 - 0.65, 5.12), "WoodDark")         # the hoist beam and its wheel
b.cyl(0.13, 0.13, 0.08, (XM, Y0 - 1.3, 4.94), "Metal", segs=8, rot=(0, math.pi / 2, 0))
for x in (X0 + 0.95, X1 - 0.95):
    window(x, Y0, ROAD, 1.75, 0.9, 1.5, shutters=False)
for y in (-1.9, 1.5):
    window(X0, y, FIELD, 1.75, 1.0, 1.5)


def buried(p):
    """Inside the body or inside the mill house, where nobody ever sees it."""
    x, y, z = p
    k = 0.004
    if 0.6 < z < TOP[1] and all(x * math.cos(i * math.pi / 4) + y * math.sin(i * math.pi / 4) < radius(z) * FLAT - k for i in range(8)):
        return True
    return X0 + k < x < X1 - k and Y0 + k < y < Y1 - k and z < RIDGE - abs(x - XM) * math.tan(slope) - k


hidden = [f for f in b.bm.faces if all(buried(v.co) for v in f.verts)]
bmesh.ops.delete(b.bm, geom=hidden, context="FACES")
b.build()
export("molen")
preview("molen", view=(-1.25, -0.55, 0.22))
