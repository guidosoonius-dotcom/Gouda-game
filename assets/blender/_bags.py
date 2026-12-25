"""Sandbags: slack jute bags that sag over the ones below. Shared by zandzakken and wachtpost."""
import math


def bag(b, rnd, at, yaw=0.0, size=(0.68, 0.38, 0.19), mat="Sand", sides=7):
    """One bag lying on its flat side; `at` is the middle of its underside, its length runs along X."""
    l, w, h = (s * (0.94 + rnd.random() * 0.12) for s in size)
    lean, sag = (rnd.random() - 0.5) * 0.10, (rnd.random() - 0.3) * 0.03
    c, s = math.cos(yaw), math.sin(yaw)
    rings = []
    for x, k, high in ((-0.5, 0.62, 0.16), (-0.42, 0.93, 0.72), (0.02, 1.0, 1.0), (0.41, 0.95, 0.76), (0.5, 0.55, 0.15)):
        ring = []
        for i in range(sides):
            a = (i + 0.5) / sides * math.tau
            # squarish: flat below, round on top
            q = (abs(math.cos(a)) ** 2.6 + abs(math.sin(a)) ** 2.6) ** (-1 / 2.6)
            y = math.cos(a) * q * w / 2 * k * (0.96 + rnd.random() * 0.08)
            z = h * (0.5 + math.sin(a) * q * 0.5 * high) - sag * (1 - (2 * x) ** 2) + lean * y
            px = x * l
            ring.append((at[0] + px * c - y * s, at[1] + px * s + y * c, at[2] + z))
        rings.append(ring)
    b.loft(rings, mat)


def wall(b, rnd, counts, at=(0, 0, 0), size=(0.68, 0.38, 0.19), rows=1, along="x"):
    """Rows of bags on each other, every row half a bag along from the one below."""
    for r, n in enumerate(counts):
        for i in range(n):
            for k in range(rows):
                u = (i - (n - 1) / 2) * size[0] * 0.95 + (rnd.random() - 0.5) * 0.05
                v = (k - (rows - 1) / 2) * size[1] * 0.94 + (rnd.random() - 0.5) * 0.05
                turn = (rnd.random() - 0.5) * 0.18
                x, y = (u, v) if along == "x" else (v, u)
                bag(b, rnd, (at[0] + x, at[1] + y, at[2] + r * size[2] * 0.86), turn + (0 if along == "x" else math.pi / 2), size)
