"""The ground of De rit, from three generated photographs (Higgsfield), made the way `materials.py` does it:

  python3 assets/textures/ride.py SOURCES public/img/rit

  weg     the sand road, frozen and thawed: the two ruts lie symmetric about the middle of the picture
  berm    winter grass
  keien   setts, 9 across and 12 courses down, so the shader can swap them one by one
  grond   their heights side by side (sheet of 3 x 1)

and `sky_env.webp`, the whole winter sky for reflections. Also `sky.webp`: what the opening shot sees."""
import os
import sys

import numpy as np
from PIL import Image

from materials import OUT, OUTPX, SRC, T, around, band, best_cut, even, lin, lum, ratio, read, resize, roll, seam, srgb, step, wrap

LAYERS = ["weg", "berm", "keien"]
SIZE = {"weg": (3.68, 3.4), "berm": (2.6, 2.6), "keien": (1.62, 1.8)}      # metres; also in tuning.ts, ride.look.ground
STEEP = {"weg": 0.75, "berm": 0.85, "keien": 0.8}
RUTS = (0.234, 0.750)                                                        # where the ruts are, as fractions of the photo


def weg():
    a = read("sand")
    n = a.shape[1]
    a = roll(a, (sum(RUTS) / 2 - 0.5) * n, 0)
    # sideways the photo only has to meet itself out on the verge; along the road the ends are joined
    a = np.moveaxis(seam(np.moveaxis(a, 0, 1), best_cut(np.moveaxis(a, 0, 1), 1700, 1960)), 0, 1)
    a = roll(seam(roll(a, n // 2, 0), n - 60), -(n - 60) // 2, 0)
    a = resize(a, T, T)
    L = lum(a)
    x = np.abs((np.arange(T) + 0.5) / T - 0.5)
    rut = np.exp(-(((x - (RUTS[1] - RUTS[0]) / 2) * 3.68) / 0.17) ** 2)[None, :]
    h = 0.05 * band(L, 1.6, 12) + 0.03 * (wrap(L, 4.0) - wrap(L, 40)) - 0.045 * rut
    return ratio(even(lin(a), 120, 0.7), 1.0), h


def berm():
    a = read("verge")
    w, h = best_cut(a, 1700, 1960), best_cut(np.moveaxis(a, 0, 1), 1700, 1960)
    a = resize(around(a, w, h), T, T)
    L = lum(a)
    return ratio(even(lin(a), 110, 0.75), 1.0), 0.03 * band(L, 1.0, 9) + 0.04 * (wrap(L, 3.0) - wrap(L, 34))


def keien():
    a = resize(read("setts"), T, T)
    L = lum(a)
    y = (T - 0.5 - np.arange(T)) / T * 12                                   # from the bottom up, as the shader counts
    row = np.floor(y).astype(int)
    x = (np.arange(T) + 0.5) / T * 9
    d = np.zeros((T, T), np.float32)
    dy = np.minimum(y % 1, 1 - y % 1) / 12 * T
    for r in range(12):
        xx = (x + (0.5 if r % 2 == 0 else 0)) % 1
        dx = np.minimum(xx, 1 - xx) / 9 * T
        # rounded corners: the distance to both joints together
        k = np.clip(np.stack([np.broadcast_to(dx[None, :], (int((row == r).sum()), T)), np.broadcast_to(dy[row == r][:, None], (int((row == r).sum()), T))]) / 26, 0, 1)
        d[row == r] = np.sqrt(np.clip(1 - ((1 - k) ** 2).sum(0), 0, 1))
    joint = wrap(step(wrap(L, 1.4), 0.34, 0.22), 1.5)
    h = 0.02 * d * (1 - 0.6 * joint) + 0.012 * band(L, 1.0, 7)
    return ratio(even(lin(a), 200, 0.3), 1.0), h


def main():
    os.makedirs(OUT, exist_ok=True)
    sheet = Image.new("L", (3 * OUTPX, OUTPX), 128)
    rise = []
    for i, name in enumerate(LAYERS):
        colour, h = globals()[name]()
        colour, h = resize(colour, OUTPX, OUTPX), resize(h, OUTPX, OUTPX)
        for q in (80, 72, 64):
            Image.fromarray((srgb(colour) * 255 + 0.5).astype("u1")).save(f"{OUT}/{name}.webp", quality=q, method=6)
            if os.path.getsize(f"{OUT}/{name}.webp") < 170 * 1024:
                break
        w, ht = SIZE[name]
        gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * w / OUTPX)
        gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * ht / OUTPX)
        h = h * STEEP[name] / np.percentile(np.hypot(gx, gy), 95)
        lo, hi = np.percentile(h, 0.1), np.percentile(h, 99.9)
        sheet.paste(Image.fromarray((np.clip((h - lo) / (hi - lo), 0, 1) * 255 + 0.5).astype("u1")), (i * OUTPX, 0))
        rise.append(round(float(hi - lo), 4))
        print(name, os.path.getsize(f"{OUT}/{name}.webp") // 1024, "KB")
    sheet.save(f"{OUT}/grond.webp", quality=66, method=6)
    print("grond", os.path.getsize(f"{OUT}/grond.webp") // 1024, "KB; rise:", rise)
    sky = Image.open(f"{SRC}/sky_winter.webp").convert("RGB")
    sky.resize((512, 256), Image.LANCZOS).save(f"{OUT}/sky_env.webp", quality=84, method=6)
    # the opening looks into a veiled winter sun (sky_noon): it hangs at 73% of the width, 42% above the lower edge
    c = Image.open(f"{SRC}/sky_noon.webp").convert("RGB").crop((0, 584, 1752, 1986))
    c.resize((1280, 1024), Image.LANCZOS).save(f"{OUT}/sky.webp", quality=84, method=6)
    print("sky", c.size, os.path.getsize(f"{OUT}/sky.webp") // 1024, "KB")


main()
