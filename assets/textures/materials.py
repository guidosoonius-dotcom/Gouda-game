"""Turns generated photographs of building materials (made with Higgsfield) into the material library
of the kit: per material one seamless colour picture and one height map.

  python3 assets/textures/materials.py SOURCES OUT [name ...]

SOURCES/<name>.webp is the photograph. Per material OUT gets `<name>.webp` (512 px): the colour as a
ratio to its mean (mean 1/3 in linear light), so a model keeps its own colour and the shader multiplies
by three times the picture. The heights of all materials go into one grey sheet, `height.webp`, with a
512 px cell each (order: LAYERS); the game turns them into slopes while loading (`library.ts`). RISE
says how many metres the range from black to white stands for (also in tuning.ts, gfx.library).

Every photo shows a pattern that repeats (courses, tiles, boards, the herringbone). The cut is made so
that a whole number of them fits and starts at the edge: the shader (`surface.ts`) then takes another
brick, tile or board of the picture for every one it draws, so no wall repeats itself."""
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC, OUT = sys.argv[1], sys.argv[2]
T = 1024             # working size
OUTPX = 512          # size in the game: about 2 mm per pixel, finer than a phone shows at 5 m
LAYERS = ["brick", "tiles", "wood", "stone", "cobble", "plaster", "bark", "jute", "rubble"]
# width and height of one picture in metres (also in tuning.ts, gfx.hifi.size)
SIZE = {"brick": (1.10, 1.125), "tiles": (1.23, 1.25), "wood": (0.96, 0.9), "stone": (1.8, 1.8), "cobble": (0.849, 1.037),
        "plaster": (1.6, 1.6), "bark": (0.8, 0.8), "jute": (0.42, 0.42), "rubble": (1.9, 1.9)}


def read(name):
    """The photograph at 2048 px: every measure in this script (a course, a brick, a seam) counts in those."""
    im = Image.open(f"{SRC}/{name}.webp").convert("RGB")
    if im.width != 2048:
        im = im.resize((2048, 2048), Image.LANCZOS)
    return np.asarray(im).astype(np.float32) / 255


lin = lambda a: np.power(np.clip(a, 0, 1), 2.2)
srgb = lambda a: np.power(np.clip(a, 0, 1), 1 / 2.2)
lum = lambda a: a @ np.array([0.3, 0.59, 0.11], np.float32)
wrap = lambda a, s: nd.gaussian_filter(a, s, mode="wrap")


def step(a, x, y):
    t = np.clip((a - x) / (y - x), 0, 1)
    return t * t * (3 - 2 * t)


def seam(a, width):
    """Shorten the picture to `width` and join its ends along the path of least difference."""
    r = a.shape[1] - width
    if r < 6:
        return a[:, :width]
    p, q = a[:, width:width + r], a[:, :r]
    e = nd.gaussian_filter(((p - q) ** 2).sum(2), 1.5)
    c = e.copy()
    for y in range(1, len(c)):
        c[y] += nd.minimum_filter1d(c[y - 1], 3, mode="nearest")
    s = np.zeros(len(c), int)
    s[-1] = np.argmin(c[-1, 4:-4]) + 4
    for y in range(len(c) - 2, -1, -1):
        m = max(0, s[y + 1] - 1)
        s[y] = m + np.argmin(c[y, m:s[y + 1] + 2])
    w = step(np.arange(r)[None, :] - s[:, None], -4.0, 4.0)[..., None]
    out = a[:, :width].copy()
    out[:, :r] = p * (1 - w) + q * w
    return out


def best_cut(a, lo, hi):
    """The width (of a loose material) at which the picture meets itself best."""
    small = np.stack([nd.gaussian_filter(a[..., i], 2) for i in range(3)], 2)[::4]
    W = a.shape[1]
    cost = {}
    for w in range(lo, hi, 4):
        r = W - w
        e = ((small[:, w:w + r] - small[:, :r]) ** 2).sum(2)
        cost[w] = float(np.min(nd.uniform_filter1d(e, 24, axis=1)[:, 12:-12].mean(0)))
    return min(cost, key=cost.get)


def around(a, w, h):
    return np.moveaxis(seam(np.moveaxis(seam(a, w), 0, 1), h), 0, 1)


def resize(a, w, h):
    f = lambda c: np.asarray(Image.fromarray(c.astype(np.float32)).resize((w, h), Image.LANCZOS))
    # with a margin that wraps, so the edges still meet after the resize
    m = 32
    p = np.pad(a, ((m, m), (m, m)) + ((0, 0),) * (a.ndim - 2), mode="wrap")
    mx, my = round(m * w / a.shape[1]), round(m * h / a.shape[0])
    big = lambda c: np.asarray(Image.fromarray(c.astype(np.float32)).resize((w + 2 * mx, h + 2 * my), Image.LANCZOS))[my:my + h, mx:mx + w]
    return np.stack([big(p[..., i]) for i in range(a.shape[2])], 2) if a.ndim == 3 else big(p)


def even(l, sigma, k):
    """Take out the large blotches: they give the repeat away."""
    g = np.stack([wrap(l[..., i], sigma) for i in range(3)], 2)
    return l * (g.mean((0, 1)) / g) ** k


def ratio(l, colour=1.0, mean=1 / 3):
    l = l / l.mean((0, 1))
    g = l.mean(2, keepdims=True)
    return np.clip((g + (l - g) * colour) * mean, 0, 1)


band = lambda L, a, b: wrap(L, a) - wrap(L, b)


def phase(profile, period, parts):
    """Where the joints of a pattern lie: the shift for which the dark (or marked) lines add up."""
    n = len(profile)
    best = max(np.arange(0, period, 0.5), key=lambda d: sum(profile[int(round(d + k * period)) % n] for k in range(parts)))
    return best


def roll(a, dx, dy):
    return np.roll(np.roll(a, -int(round(dx)), 1), -int(round(dy)), 0)


# --- the materials: each returns the colour (linear ratio) and the height in metres --------------


def brick():
    # cross bond: 5 stretchers wide, 18 courses high; the picture starts in a bed joint
    cw, ch = 354.0, 102.25
    a = around(read("brick"), round(5 * cw), round(18 * ch))
    S = (a.max(2) - a.min(2)) / (a.max(2) + 1e-3)
    L = lum(a)
    mortar = step(wrap(S, 1.5), 0.34, 0.2) * step(wrap(L, 1.5), 0.36, 0.5)
    a = roll(a, 0, phase(wrap(mortar, 1).mean(1), ch, 18))
    a = resize(a, T, T)
    S = (a.max(2) - a.min(2)) / (a.max(2) + 1e-3)
    L = lum(a)
    m = step(wrap(step(wrap(S, 1.0), 0.36, 0.2) * step(wrap(L, 1.0), 0.33, 0.48), 1.6), 0.3, 0.7)
    h = -0.009 * wrap(m, 1.6) + 0.02 * band(L, 0.8, 6) * (1 - 0.5 * m)
    return ratio(even(lin(a), 150, 0.5), 0.9), h


def tiles():
    # S-shaped pantiles, 6 by 5, cut on their edges: the photo is used as it is
    a = read("tiles")
    n = a.shape[0]
    kw, rh = n / 6, n / 5
    L = lum(a)
    ys, xs = np.mgrid[0:int(rh), 0:int(kw)]
    mean = np.mean([nd.map_coordinates(L, [ys + j * rh, xs + i * kw], order=1, mode="wrap") for i in range(6) for j in range(5)], 0)
    mean = nd.gaussian_filter(mean, 1.5, mode="wrap")
    # the lower edge of the tile, per column of the tile: the dark line under it
    lip = np.array([np.argmin(nd.gaussian_filter1d(mean[:, x], 2, mode="wrap")) for x in range(mean.shape[1])]).astype(np.float32)
    lip = np.where(lip < rh / 2, lip + rh, lip)
    lip = nd.gaussian_filter1d(nd.median_filter(lip, 25, mode="wrap"), 6, mode="wrap")
    print("tiles: lower edge at", [round(float(lip[int(k)]) / rh, 3) for k in np.linspace(0, len(lip) - 1, 9)])
    Y, X = np.mgrid[0:n, 0:n].astype(np.float32)
    x = (X % kw) / kw
    e = lip[np.minimum((X % kw).astype(int), len(lip) - 1)]
    down = ((Y - e) / rh) % 1                        # 0 just below an edge, 1 at the next
    wave = 0.021 * np.cos(2 * np.pi * (x - 0.86)) + 0.006 * np.cos(4 * np.pi * (x - 0.86))
    h = wave + 0.024 * down
    # half of the painted shading goes: the light of the scene does that now
    Mg = nd.map_coordinates(mean, [Y % rh, X % kw], order=1, mode="wrap")
    under = step(down, 0.05, 0.0) + step(down, 0.985, 1.0)
    l = lin(a) * ((mean.mean() / Mg) ** (2.2 * 0.6 * (1 - 0.6 * np.clip(under, 0, 1))))[..., None]
    k, h, L = resize(l, T, T), resize(h, T, T), resize(L, T, T)
    return ratio(even(k, 200, 0.4), 0.92), h + 0.012 * band(L, 1, 6)


def wood():
    # 6 upright boards; only the height needs a seam
    a = read("wood")
    a = np.moveaxis(seam(np.moveaxis(a, 0, 1), 1840), 0, 1)
    a = resize(a, T, T)
    L = lum(a)
    gap = step(wrap(L, 1.0), 0.2, 0.08)
    h = -0.012 * wrap(gap, 1.4) + 0.012 * band(L, 0.7, 5)
    return ratio(even(lin(a), 180, 0.35), 0.9), h


def stone():
    # dressed blocks in running bond, 3 by 6
    a = resize(read("stone"), T, T)
    L = lum(a)
    y = np.arange(T) / T * 6
    row = np.floor(y).astype(int)
    dy = np.minimum(y % 1, 1 - y % 1) / 6 * T
    x = np.arange(T) / T * 3
    d = np.zeros((T, T), np.float32)
    for r in range(6):
        xx = (x + (0.5 if r % 2 else 0)) % 1
        dx = np.minimum(xx, 1 - xx) / 3 * T
        d[row == r] = np.minimum(dx[None, :], dy[row == r][:, None])
    h = 0.012 * step(d, 1.0, 7.0) + 0.004 * step(d, 20, 14) + 0.02 * band(L, 0.9, 7)
    return ratio(even(lin(a), 150, 0.55), 0.8), h


def cobble():
    # clinkers in herringbone, the bricks three times as long as wide: the pattern repeats every
    # 512 px across and 170.5 px down. Cut to 3 by 11 repeats, starting at the corner of a brick.
    px, py = 511.8, 170.6
    a = around(read("cobble"), round(3 * px), round(11 * py))
    H, W = a.shape[:2]
    joint = step(wrap(lum(a), 2.0), 0.3, 0.2)
    small = np.asarray(Image.fromarray(joint).resize((W // 4, H // 4), Image.BOX))
    Y, X = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32) * 4 + 2
    best = (-9, 0, 0)
    for dy in np.arange(0, py, 5):
        for dx in np.arange(0, px, 5):
            e = brick_edge((X - dx) / px, (Y - dy) / py)
            on, off = e < 0.1, e > 0.25
            best = max(best, (float(small[on].mean() - small[off].mean()), dx, dy))
    print("cobble: joints on the drawn pattern", round(best[0], 3), "at", best[1:])
    a = resize(roll(a, best[1], best[2]), T, T)
    Y, X = np.mgrid[0:T, 0:T].astype(np.float32) + 0.5
    e = wrap(brick_edge(X / T * 3, Y / T * 11), 1.5)
    L = lum(a)
    dark = wrap(step(wrap(L, 1.5), 0.32, 0.18), 1.5)
    h = 0.010 * np.sqrt(step(e, 0.0, 0.3)) * (1 - 0.7 * dark) + 0.012 * band(L, 1.2, 7)
    return ratio(even(lin(a), 200, 0.35), 0.95), h


def brick_edge(u, v):
    """Distance to the edge of the brick in a herringbone (in brick widths). u, v count repeats of the
    pattern; turned 45 degrees every brick lies along an axis, one wide and three long (surface.ts)."""
    x, y = v + 3 * u, v - 3 * u
    i, j = np.floor(x), np.floor(y)
    fx, fy = x - i, y - j
    k = (i - j) % 6
    lying = k < 3
    across = np.where(lying, np.minimum(fy, 1 - fy), np.minimum(fx, 1 - fx))
    along = np.where(lying, k + fx, 5 - k + fy)
    return np.minimum(across, np.minimum(along, 3 - along))


def loose(name, colour, sigma, k, grain, depth, broad=0.0):
    a = read(name)
    w, h = best_cut(a, 1640, 1960), best_cut(np.moveaxis(a, 0, 1), 1640, 1960)
    a = resize(around(a, w, h), T, T)
    L = lum(a)
    z = depth * band(L, *grain)
    if broad:
        z = z + broad * (wrap(L, 3.0) - wrap(L, 40))
    return ratio(even(lin(a), sigma, k), colour), z


MAKE = {
    "brick": brick, "tiles": tiles, "wood": wood, "stone": stone, "cobble": cobble,
    "plaster": lambda: loose("plaster", 0.8, 120, 0.75, (1.5, 14), 0.02),
    "bark": lambda: loose("bark", 0.9, 110, 0.6, (2.5, 10), 0.03, 0.05),
    "jute": lambda: loose("jute", 0.9, 90, 0.75, (1.6, 10), 0.004),
    "rubble": lambda: loose("rubble", 1.0, 170, 0.6, (2.5, 10), 0.04, 0.05),
}
# how steep the relief is where it is steep (95 of 100 pixels are flatter): the photo says where the
# hollows are, this says how deep they look
STEEP = {"brick": 0.75, "tiles": 0.95, "wood": 0.6, "stone": 0.55, "cobble": 0.8, "plaster": 0.22, "bark": 1.0, "jute": 0.7, "rubble": 1.1}


def main():
    tmp = f"{OUT}/.height"
    os.makedirs(tmp, exist_ok=True)
    for name in sys.argv[3:] or LAYERS:
        colour, h = MAKE[name]()
        colour = resize(colour, OUTPX, OUTPX)
        Image.fromarray((srgb(colour) * 255 + 0.5).astype("u1")).save(f"{OUT}/{name}.webp", quality=74, method=6)
        w, ht = SIZE[name]
        h = resize(h, OUTPX, OUTPX)
        gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * w / OUTPX)
        gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * ht / OUTPX)
        h = h * STEEP[name] / np.percentile(np.hypot(gx, gy), 95)
        lo, hi = np.percentile(h, 0.1), np.percentile(h, 99.9)
        Image.fromarray((np.clip((h - lo) / (hi - lo), 0, 1) * 255 + 0.5).astype("u1")).save(f"{tmp}/{name}.png")
        open(f"{tmp}/{name}.txt", "w").write(f"{hi - lo:.4f}")
        print(name, os.path.getsize(f"{OUT}/{name}.webp") // 1024, "KB, mean", colour.mean((0, 1)).round(3), "rise", round(float(hi - lo), 4), "m")
    if all(os.path.exists(f"{tmp}/{n}.png") for n in LAYERS):
        sheet = Image.new("L", (3 * OUTPX, 3 * OUTPX), 128)
        for i, n in enumerate(LAYERS):
            sheet.paste(Image.open(f"{tmp}/{n}.png"), (i % 3 * OUTPX, i // 3 * OUTPX))
        sheet.save(f"{OUT}/height.webp", quality=60, method=6)
        print("height.webp", os.path.getsize(f"{OUT}/height.webp") // 1024, "KB; rise:", [float(open(f"{tmp}/{n}.txt").read()) for n in LAYERS])


if __name__ == "__main__":
    main()
