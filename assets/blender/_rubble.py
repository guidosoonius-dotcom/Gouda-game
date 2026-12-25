"""What is left of a wall: a mound of grit (the photo of rubble lies over it) with loose bricks, clods of
masonry that kept together, plaster, laths and charred beams on it. Shared by puin and ruine."""
import math


def mound(b, rnd, rx, ry, h, at=(0, 0), mat="Rubble", segs=13, floor=-0.03):
    """A low uneven heap; returns its height at a point."""
    cx, cy = at
    lobes = [(rnd.random() * math.tau, 0.75 + rnd.random() * 0.45) for _ in range(3)]

    def edge(a):
        return 1 + sum(0.1 * w * math.cos((i + 2) * a + p) for i, (p, w) in enumerate(lobes))

    def height(x, y):
        a = math.atan2((y - cy) / ry, (x - cx) / rx)
        d = math.hypot((x - cx) / rx, (y - cy) / ry) / edge(a)
        return max(0.0, h * (1 - min(d, 1.0) ** 1.5) + 0.05 * math.sin(x * 5.1 + 1) * math.cos(y * 4.3) * (d < 0.9))

    rings = []
    for k, r in enumerate((1.0, 0.72, 0.4)):
        ring = []
        for i in range(segs):
            a = math.tau * (i + 0.5 * (k % 2)) / segs
            x, y = cx + rx * r * edge(a) * math.cos(a), cy + ry * r * edge(a) * math.sin(a)
            ring.append((x, y, floor if k == 0 else height(x, y) + (rnd.random() - 0.5) * 0.09 * h))
        rings.append(ring)
    for k in range(2):
        for i in range(segs):
            j = (i + 1) % segs
            for tri in ((rings[k][i], rings[k][j], rings[k + 1][j if k % 2 else i]), (rings[k][j if not k % 2 else i], rings[k + 1][j], rings[k + 1][i])):
                b.quad(tri, mat, (0, 0, 1))
    top = (cx, cy, height(cx, cy) + 0.02)
    for i in range(segs):
        b.quad((rings[2][i], rings[2][(i + 1) % segs], top), mat, (0, 0, 1))
    return height


def scatter(b, rnd, height, rx, ry, n, at=(0, 0), spread=1.18):
    """Loose stuff on the heap and around its foot."""
    cx, cy = at
    for i in range(n):
        a, d = rnd.random() * math.tau, rnd.random() ** 0.65 * spread
        x, y = cx + rx * d * math.cos(a), cy + ry * d * math.sin(a)
        z = height(x, y)
        flat = 0.25 if d > 1 else 1.0
        tilt = ((rnd.random() - 0.5) * 1.5 * flat, (rnd.random() - 0.5) * 1.5 * flat, rnd.random() * 3.14)
        pick = rnd.random()
        if pick < 0.64:                                                 # a brick, whole or half
            half = rnd.random() < 0.35
            b.box((0.13 if half else 0.25, 0.125, 0.075), (x, y, z + 0.05), rnd.choice(["Brick", "Brick", "BrickDark"]), rot=tilt)
        elif pick < 0.8:                                                # a clod that kept together
            s = 0.3 + rnd.random() * 0.3
            b.box((s, s * 0.8, 0.13), (x, y, z + 0.08), "Brick", rot=tilt)
        elif pick < 0.92:                                               # plaster with nothing behind it
            s = 0.28 + rnd.random() * 0.35
            b.box((s, s * 0.7, 0.035), (x, y, z + 0.06), "Stucco", rot=tilt)
        else:                                                           # a roof tile
            b.box((0.3, 0.22, 0.03), (x, y, z + 0.07), "RoofRed", rot=tilt)


def beam(b, a, c, t, mat="Soot"):
    """A beam from a to c, t thick."""
    d = [q - p for p, q in zip(a, c)]
    n = math.sqrt(sum(v * v for v in d))
    b.box((n, t, t * 1.15), [(p + q) / 2 for p, q in zip(a, c)], mat, rot=(0.12, -math.asin(d[2] / n), math.atan2(d[1], d[0])))
