"""Boerderij: a farm of the polder round Gouda. One long low house of brick on a tarred foot under a big
thatched roof with clipped ends, the living end with tall windows and shutters, barn doors at the back; beside
it a hay barrack, its thatched cap riding on five poles. The living end faces -Y. About 24 x 22 m."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset

reset()
rnd = random.Random(8)
b = Builder("Boerderij")
W, L, H = 4.5, 10.0, 2.7                       # half width, half length, height of the walls
EAVE, RIDGE, CLIP = 2.25, 8.6, 5.9             # heights of the roof: eaves, ridge, foot of the clipped ends
OX, OY, BACK = 5.05, 10.45, 2.4                # overhang, and how far the ridge stands back
cx = OX * (RIDGE - CLIP) / (RIDGE - EAVE)

for sx in (-1, 1):
    b.quad([(sx * W, -L, 0.55), (sx * W, L, 0.55), (sx * W, L, H), (sx * W, -L, H)], "Brick", (sx, 0, 0))
    b.quad([(sx * (W + 0.03), -L, 0), (sx * (W + 0.03), L, 0), (sx * (W + 0.03), L, 0.55), (sx * (W + 0.03), -L, 0.55)], "Soot", (sx, 0, 0))
    # the thatch, and its thick edge along the eaves
    b.quad([(sx * OX, -OY, EAVE), (sx * OX, OY, EAVE), (sx * cx, OY, CLIP), (0, OY - BACK, RIDGE), (0, -OY + BACK, RIDGE), (sx * cx, -OY, CLIP)], "Thatch", (sx, 0, 1))
    b.quad([(sx * OX, -OY, EAVE), (sx * OX, OY, EAVE), (sx * (OX - 0.18), OY, EAVE - 0.32), (sx * (OX - 0.18), -OY, EAVE - 0.32)], "Thatch", (sx, 0, -1))
for sy in (-1, 1):
    y, oy = sy * L, sy * OY
    wall = lambda z: OX * (RIDGE - z) / (RIDGE - EAVE) - 0.3
    b.quad([(-W, y, 0.55), (W, y, 0.55), (W, y, H), (wall(CLIP), y, CLIP), (-wall(CLIP), y, CLIP), (-W, y, H)], "Brick", (0, sy, 0))
    b.quad([(-W - 0.03, y + sy * 0.03, 0), (W + 0.03, y + sy * 0.03, 0), (W + 0.03, y + sy * 0.03, 0.55), (-W - 0.03, y + sy * 0.03, 0.55)], "Soot", (0, sy, 0))
    b.quad([(-cx, oy, CLIP), (cx, oy, CLIP), (0, oy - sy * BACK, RIDGE)], "Thatch", (0, sy, 1))
    b.quad([(-cx, oy, CLIP), (cx, oy, CLIP), (cx * 0.94, oy, CLIP - 0.35), (-cx * 0.94, oy, CLIP - 0.35)], "Thatch", (0, sy, 0))
    for sx in (-1, 1):
        b.quad([(sx * OX, oy, EAVE), (sx * cx, oy, CLIP), (sx * (cx - 0.24), oy, CLIP - 0.35), (sx * (OX - 0.18), oy, EAVE - 0.32)], "Thatch", (0, sy, 0))
b.box((0.5, 2 * (OY - BACK) + 0.5, 0.3), (0, 0, RIDGE), "RoofRed")           # ridge tiles
b.box((0.95, 0.95, 2.0), (0, -4.2, RIDGE + 0.45), "Brick")
b.box((1.1, 1.1, 0.16), (0, -4.2, RIDGE + 1.45), "StonePale")


def window(at, n, w, h, shutters=True):
    """A sash window on a wall that faces n (one of the axes)."""
    x, y, z = at
    along = (0, 1) if n[0] else (1, 0)
    put = lambda s, off, u, mat, dz=0.0: b.box((0.07 if n[0] else s[0], s[0] if n[0] else 0.07, s[1]), (x + n[0] * off + along[0] * u, y + n[1] * off + along[1] * u, z + dz), mat)
    put((w, h), 0.0, 0, "WoodWhite")
    for sz, k in ((h * 0.44, 0.24), (h * 0.44, -0.24)):
        put((w * 0.80, sz), 0.02, 0, "WindowDark", h * k)
    put((w * 0.05, h * 0.9), 0.03, 0, "WoodWhite")
    if shutters:
        for s in (-1, 1):
            put((w * 0.48, h), 0.03, s * w * 0.76, "Shutter")


for x in (-2.7, 0.0, 2.7):
    window((x, -L, 1.75), (0, -1), 1.0, 1.75, shutters=x != 0.0)
window((0, -L, 4.55), (0, -1), 0.9, 1.1)
for sx in (-1, 1):
    window((sx * W, -7.6, 1.65), (sx, 0), 0.95, 1.55)
    b.box((0.09, 1.05, 2.1), (sx * W, -4.6, 1.05), "Shutter")                # side door
    for y in (-0.5, 2.2, 4.9):
        b.box((0.08, 0.9, 0.5), (sx * W, y, 1.8), "WoodWhite")
        b.box((0.1, 0.72, 0.34), (sx * W, y, 1.8), "WindowDark")
for sx in (-1, 1):
    b.box((1.45, 0.1, 2.5), (sx * 0.76, L, 1.25), "Shutter")                 # barn doors

# the hay barrack
hx, hy, R = 10.6, 3.5, 3.5
poles = [(hx + R * math.cos(a), hy + R * math.sin(a)) for a in (math.tau * (i + 0.25) / 5 for i in range(5))]
for x, y in poles:
    b.cyl(0.13, 0.10, 8.6, (x, y, 4.3), "WoodDark", segs=6)
eaves = [(hx + (x - hx) * 1.13, hy + (y - hy) * 1.13, 5.2) for x, y in poles]
for i in range(5):
    a, c = eaves[i], eaves[(i + 1) % 5]
    out = ((a[0] + c[0]) / 2 - hx, (a[1] + c[1]) / 2 - hy, 2.0)
    b.quad([a, c, (hx, hy, 7.3)], "Thatch", out)
    b.quad([a, c, (c[0], c[1], 4.9), (a[0], a[1], 4.9)], "Thatch", (out[0], out[1], 0))
rings = []
for z, k in ((0, 0.86), (0.8, 0.9), (2.1, 0.88), (2.9, 0.72), (3.3, 0.35)):
    rings.append([(hx + R * k * (1 + 0.05 * (rnd.random() - 0.5)) * math.cos(i * math.tau / 10), hy + R * k * (1 + 0.05 * (rnd.random() - 0.5)) * math.sin(i * math.tau / 10), z + 0.15 * (rnd.random() - 0.5) * (z > 0)) for i in range(10)])
b.loft(rings, "Hay")
b.build()
export("boerderij")
preview("boerderij", view=(1.0, -1.3, 0.45))
