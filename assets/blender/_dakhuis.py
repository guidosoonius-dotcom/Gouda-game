"""Houses seen from the roof side, ridge along X (the courier runs along it). 9 m wide, 9 m deep.
The front (-Y, game +Z) faces the camera. Origin on the ground in the middle. The game stretches
them in X and Y for variety. Three kinds:

- `dakhuis`: saddle roof of dark tiles, ridge at 10.2 m, one dormer;
- `dakhuis_steil`: steep red pantiles, ridge at 11.0 m, two small dormers and a hoist beam;
- `dakhuis_plat`: flat lead roof at 9.0 m behind a low parapet, with a hatch and a skylight.
"""
import math
from _lib import Builder, export, preview, reset

W, D = 9.0, 9.0


def windows(b, h):
    for x in (-W * 0.3, 0, W * 0.3):
        b.box((1.0, 0.06, 1.6), (x, -D / 2 - 0.03, h - 1.6), "WoodWhite")
        b.box((0.86, 0.06, 1.46), (x, -D / 2 - 0.06, h - 1.6), "WindowDark")


def ends(b, h, rise=0.0):
    """The end walls (X), seen along the row wherever a house rises above its neighbour: a brick
    gable, iron wall anchors and a small blacked-out attic window instead of a bare box."""
    for s in (-1, 1):
        x = s * W / 2
        if rise > 0:
            tri = [(x, -D / 2 - 0.02, h), (x, D / 2 + 0.02, h), (x, 0, h + rise - 0.05)]
            face = b.poly(tri if s > 0 else list(reversed(tri)), "Brick")
            face.tag = True
            face.normal_update()
            b.box((0.06, 0.6, 0.85), (x + s * 0.03, 0, h + rise * 0.38), "WoodWhite")     # attic window
            b.box((0.07, 0.48, 0.72), (x + s * 0.045, 0, h + rise * 0.38), "WindowDark")
        for z in (h * 0.36, h * 0.72) + ((h + rise * 0.15,) if rise > 0 else ()):
            for y in (-D * 0.28, D * 0.28):
                # S-shaped anchors: a bar and a short cross piece, as on old Dutch brick
                b.box((0.05, 0.08, 0.55), (x + s * 0.03, y, z), "Metal", rot=(0.35, 0, 0))
                b.box((0.05, 0.28, 0.07), (x + s * 0.03, y, z), "Metal")


def dormer(b, x, h, rise, k, size=1.0):
    dy, dz = -D / 2 * (1 - k), h + rise * k
    # boarded cheeks gone grey, a white painted front frame around the window
    b.box((1.5 * size, 1.5, 1.25 * size), (x, dy + 0.3, dz + 0.3 * size), "WoodDark")
    b.box((1.3 * size, 0.05, 1.05 * size), (x, dy - 0.47, dz + 0.3 * size), "WoodWhite")
    b.box((1.1 * size, 0.06, 0.85 * size), (x, dy - 0.5, dz + 0.3 * size), "Glass")
    b.box((1.8 * size, 1.8, 0.1), (x, dy + 0.25, dz + 0.3 + 0.67 * size), "Roof")
    b.box((1.86 * size, 0.06, 0.13), (x, dy - 0.67, dz + 0.3 + 0.66 * size), "WoodWhite")  # fascia
    b.box((1.3 * size, 0.14, 0.05), (x, dy - 0.53, dz + 0.3 * size - 0.53 * size), "Sandstone")  # sill


def ridge_tiles(b, z, tile):
    """Half-round clay ridge tiles, each lapping over the next, bedded in mortar."""
    n = 23
    step = (W + 0.3) / n
    for i in range(n):
        x0 = -(W + 0.3) / 2 + i * step
        rings = []
        for x, r in ((x0 - 0.05, 0.215), (x0 + step, 0.175)):
            rings.append([(x, math.cos(a) * r, z - 0.05 + math.sin(a) * r * 0.95) for a in (math.pi * k / 5 for k in range(6))])
        b.loft(rings, tile, cap_first=True, cap_last=False)
    b.box((W + 0.26, 0.4, 0.08), (0, 0, z - 0.07), "Sandstone")


def roof_bits(b, h, rise, slope):
    """What pokes through a roof: a cast-iron tilting light and two vent pipes."""
    def on(x, k):
        return (x, -(D / 2 + 0.3) * (1 - k), h + rise * k)
    x, y, z = on(-W * 0.12, 0.62)
    b.box((0.62, 0.8, 0.12), (x, y, z + 0.06), "WoodDark", rot=(slope, 0, 0))
    b.box((0.5, 0.66, 0.05), (x, y - 0.03, z + 0.12), "Glass", rot=(slope, 0, 0))
    b.box((0.04, 0.66, 0.04), (x, y - 0.03, z + 0.15), "WoodDark", rot=(slope, 0, 0))
    for px, k in ((W * 0.34, 0.8), (-W * 0.4, 0.3)):
        x, y, z = on(px, k)
        b.cyl(0.07, 0.07, 0.5, (x, y, z + 0.2), "BrickDark", segs=7)
        b.cyl(0.13, 0.03, 0.12, (x, y, z + 0.5), "BrickDark", segs=7)


def saddle(name, h, rise, tile, dormers, hoist=False):
    reset()
    b = Builder(name)
    b.box((W, D, h), (0, 0, h / 2), "Brick")
    # open ends: the brick gables (ends) close the roof, the tiles overhang them a little
    b.loft([[(x, -D / 2 - 0.3, h), (x, D / 2 + 0.3, h), (x, 0, h + rise)] for x in (-W / 2 - 0.12, W / 2 + 0.12)], tile, cap_first=False, cap_last=False)
    ends(b, h, rise)
    ridge_tiles(b, h + rise, tile)  # the route: its round top catches the moon
    # the gutter: a white wooden trough with a zinc lining, so from above it is dark, not a white bar
    b.box((W + 0.3, 0.26, 0.16), (0, -D / 2 - 0.4, h - 0.06), "WoodWhite")
    b.box((W + 0.28, 0.2, 0.02), (0, -D / 2 - 0.4, h + 0.022), "Metal")
    slope = math.atan2(rise, D / 2 + 0.3)
    # barge boards along the gable ends
    length = math.hypot(rise, D / 2 + 0.3)
    for s in (-1, 1):
        for side in (-1, 1):
            b.box((0.06, length, 0.2), (s * (W / 2 + 0.13), side * (D / 2 + 0.3) / 2, h + rise / 2 - 0.06), "WoodDark", rot=(-side * slope, 0, 0))
    roof_bits(b, h, rise, slope)
    for x, k, size in dormers:
        dormer(b, x, h, rise, k, size)
    if hoist:
        # a hoist beam sticking out of the attic, as on every warehouse in town
        b.box((0.16, 1.1, 0.16), (-W * 0.3, -D / 2 - 0.2, h + rise * 0.3), "WoodDark")
    windows(b, h)
    b.build()
    export(name)
    preview(name, view=(0.9, -1.1, 0.7))


def flat(name, h):
    reset()
    b = Builder(name)
    b.box((W, D, h), (0, 0, h / 2), "Brick")
    b.box((W - 0.4, D - 0.4, 0.06), (0, 0, h + 0.03), "Lead")
    for y in (-D / 2 + 0.15, D / 2 - 0.15):
        b.box((W, 0.3, 0.5), (0, y, h + 0.25), "Brick")
        b.box((W + 0.06, 0.36, 0.08), (0, y, h + 0.54), "Sandstone")
    # the ends are open, with a low roll of lead: that is where you step and jump across
    for s in (-1, 1):
        b.box((0.16, D - 0.6, 0.1), (s * (W / 2 - 0.08), 0, h + 0.03), "Lead")
    b.box((1.2, 1.0, 0.7), (W * 0.28, D * 0.2, h + 0.35), "WoodDark")
    b.box((1.3, 1.1, 0.08), (W * 0.28, D * 0.2, h + 0.74), "Lead")
    # skylight: a dark wooden curb, a sloping glass pane with two glazing bars
    sx, sy = -W * 0.25, -D * 0.12
    b.box((1.4, 1.0, 0.3), (sx, sy, h + 0.15), "WoodDark")
    b.box((1.24, 0.86, 0.04), (sx, sy, h + 0.36), "Glass", rot=(0.18, 0, 0))
    for dx in (-0.3, 0.3):
        b.box((0.05, 0.88, 0.05), (sx + dx, sy, h + 0.39), "WoodDark", rot=(0.18, 0, 0))
    ends(b, h)
    windows(b, h)
    b.build()
    export(name)
    preview(name, view=(0.9, -1.1, 0.7))
