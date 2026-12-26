"""Everything in the 3D scenes that is a picture rather than a material, made from the generated
originals (Higgsfield) in SOURCES:

  python3 assets/textures/scenery.py SOURCES public/img [flames smoke leaves plants rooms press skies]

flames   64 frames of real-looking fire as one grey sheet (8 x 8), a loop of 2.7 s: the shader colours them by heat
smoke    four puffs of black smoke (2 x 2, alpha)
leaves   four bunches of lime leaves, each a fan of several sprigs that shade one another (2 x 2, alpha)
plants   reeds (4 upright cells), grass tufts (4) and willow shoots (2 + 2 mirrored) in one sheet, alpha
rooms    four rooms and four shops, seen through the windows by day (4 x 2)
press    Hendrik's print shop from above, under the skylight at the end of Over de daken
skies    per game the part of the sky the camera sees, sharp, and a small whole one for reflections"""
import glob
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image
from scipy import ndimage as nd

from horizon import whole

SRC, OUT = sys.argv[1], sys.argv[2]
KIT = f"{OUT}/kit"
size = lambda p: f"{os.path.basename(os.path.dirname(p))}/{os.path.basename(p)} {os.path.getsize(p) // 1024} KB"


def step(a, x, y):
    t = np.clip((a - x) / (y - x), 0, 1)
    return t * t * (3 - 2 * t)


def rgba(im, w, h):
    """Scale a cut-out: average the premultiplied colour, then let it run out under the cut edge."""
    a = np.asarray(im.convert("RGBA")).astype(np.float32) / 255
    a[..., :3] = a[..., :3] ** 2.2 * a[..., 3:]
    ch = [np.asarray(Image.fromarray(a[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)]
    al = np.clip(ch[3], 0, 1)
    c = np.stack(ch[:3], 2) / np.maximum(al, 1e-3)[..., None]
    return np.dstack([np.clip(c, 0, 1), al])


def bleed(p, passes=(1.5, 4, 12, 30)):
    """Give the invisible pixels the colour of their neighbours, so no dark rim appears when scaled."""
    c, a = p[..., :3], p[..., 3]
    out, have = c * a[..., None], a.copy()
    for s in passes:
        w = nd.gaussian_filter(a, s) + 1e-6
        k = np.stack([nd.gaussian_filter(c[..., i] * a, s) / w for i in range(3)], 2)
        gain = np.clip(w * 40, 0, 1) * (1 - have)
        out += k * gain[..., None]
        have += gain
    rest = (c * a[..., None]).sum((0, 1)) / a.sum()
    return np.dstack([out + rest * (1 - have)[..., None], a])


def store(p, path, quality=78, exact=True):
    p = np.dstack([np.clip(p[..., :3], 0, 1) ** (1 / 2.2), np.clip(p[..., 3], 0, 1)]) if p.shape[2] == 4 else np.clip(p, 0, 1) ** (1 / 2.2)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    Image.fromarray((p * 255 + 0.5).astype("u1")).save(path, quality=quality, alpha_quality=70, method=6, exact=exact)
    print(size(path))


def cell(im, i, j, n=2):
    w, h = im.width // n, im.height // n
    return im.crop((i * w, j * h, i * w + w, j * h + h))


def trim(im, pad=0.02):
    """Cut a loose object out of its cell, with a small margin."""
    a = np.asarray(im)[..., 3] > 40
    lab, n = nd.label(nd.binary_dilation(a, iterations=6))
    big = np.argmax(nd.sum(a, lab, range(1, n + 1))) + 1
    # crumbs of the neighbouring cell stay behind
    keep = lab == big if nd.sum(a, lab, big) > 0.9 * a.sum() else a
    ys, xs = np.where(keep & a)
    m = int(pad * im.width)
    box = (max(xs.min() - m, 0), max(ys.min() - m, 0), min(xs.max() + m, im.width), min(ys.max() + m, im.height))
    return im.crop(box)


def flames():
    w, h, n, blend = 128, 224, 64, 14
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["ffmpeg", "-v", "error", "-i", f"{SRC}/fire.mp4", "-vf", "scale=256:-2,format=gray", f"{d}/%03d.png"], check=True)
        fs = sorted(glob.glob(f"{d}/*.png"))
        vid = np.stack([np.asarray(Image.open(f)).astype(np.float32) / 255 for f in fs])
    vid = vid[4:]
    vid = np.clip((vid - 0.02) / 0.9, 0, 1)
    sheet = np.zeros((8 * h, 8 * w), np.float32)
    for i in range(n):
        f = vid[i]
        if i < blend:                                   # the end runs over into the beginning
            k = step(i / blend, 0, 1)
            f = f * k + vid[i + n] * (1 - k)
        f = f[-int(256 * h / w):]
        f = np.asarray(Image.fromarray(f).resize((w, h), Image.LANCZOS))
        x = np.linspace(0, 1, w)[None]
        y = np.linspace(1, 0, h)[:, None]
        # nothing touches the border of its cell
        f = f * step(np.minimum(x, 1 - x), 0.0, 0.14) * step(1 - y, 0.0, 0.08)
        sheet[i // 8 * h:i // 8 * h + h, i % 8 * w:i % 8 * w + w] = f
    p = f"{KIT}/flames.webp"
    Image.fromarray((np.clip(sheet, 0, 1) * 255 + 0.5).astype("u1")).save(p, quality=52, method=6)
    print(size(p))


def smoke():
    im = Image.open(f"{SRC}/smoke.webp")
    N = 256
    out = np.zeros((2 * N, 2 * N, 4), np.float32)
    r = np.hypot(*np.meshgrid(np.linspace(-1, 1, N), np.linspace(-1, 1, N)))
    for k in range(4):
        c = rgba(trim(cell(im, k % 2, k // 2), 0.05), N, N)
        c[..., 3] *= step(r, 1.0, 0.72)
        l = c[..., :3].mean(2)
        l = np.clip(0.5 + (l - np.average(l, weights=c[..., 3] + 1e-4)) * 6, 0.02, 1)    # light and dark of the billows, not their colour
        c[..., :3] = l[..., None]
        out[k // 2 * N:k // 2 * N + N, k % 2 * N:k % 2 * N + N] = bleed(c)
    store(out, f"{KIT}/smoke.webp", 60)


def leaves():
    im = Image.open(f"{SRC}/leaves.webp")
    N, r = 384, np.random.default_rng(11)
    sprigs = [trim(cell(im, k % 2, k // 2)) for k in range(4)]
    out = np.zeros((2 * N, 2 * N, 4), np.float32)
    for k in range(4):
        pic = np.zeros((N, N, 4), np.float32)
        lay = 11
        for q in range(lay):
            s = sprigs[(q + k) % 4]
            f = (0.56 + 0.16 * r.random()) * N / max(s.size)
            t = s.resize((int(s.width * f), int(s.height * f)), Image.LANCZOS)
            if r.random() < 0.5:
                t = t.transpose(Image.FLIP_LEFT_RIGHT)
            t = t.rotate(r.random() * 360, expand=True, resample=Image.BICUBIC)
            c = rgba(t, t.width, t.height)
            a = q * 2.4 + r.random()
            d = (0.27 * N) * np.sqrt((q + 0.5) / lay) if q < lay - 2 else 0.08 * N
            x, y = int(N / 2 + np.cos(a) * d - t.width / 2), int(N / 2 + np.sin(a) * d - t.height / 2)
            x, y = np.clip(x, 2, N - 2 - t.width), np.clip(y, 2, N - 2 - t.height)
            at = np.zeros((N, N), np.float32)
            at[y:y + t.height, x:x + t.width] = c[..., 3]
            col = np.zeros((N, N, 3), np.float32)
            col[y:y + t.height, x:x + t.width] = c[..., :3]
            # what lies in front throws a soft shadow on what is behind it
            sh = 1 - 0.62 * np.clip(nd.gaussian_filter(np.roll(at, (4, 3), (0, 1)), 5), 0, 1)
            pic[..., :3] *= sh[..., None]
            tone = 0.72 + 0.4 * q / lay + 0.16 * (r.random() - 0.5)
            al = np.clip((at - 0.35) * 2.2, 0, 1)[..., None]
            pic[..., :3] = pic[..., :3] * (1 - al) + col * tone * al
            pic[..., 3:] = np.maximum(pic[..., 3:], al)
        out[k // 2 * N:k // 2 * N + N, k % 2 * N:k % 2 * N + N] = bleed(pic)
    store(out, f"{KIT}/leaves.webp", 70)


def plants():
    W = 256
    out = np.zeros((4 * W, 4 * W, 4), np.float32)

    def put(im, x, y, w, h, foot=True):
        """Into its cell: as large as fits, standing on the bottom edge."""
        f = min((w - 6) / im.width, (h - 4) / im.height)
        c = rgba(im, max(int(im.width * f), 1), max(int(im.height * f), 1))
        ox = x + (w - c.shape[1]) // 2
        oy = y + h - c.shape[0] if foot else y + (h - c.shape[0]) // 2
        cellp = np.zeros((h, w, 4), np.float32)
        cellp[oy - y:oy - y + c.shape[0], ox - x:ox - x + c.shape[1]] = c
        out[y:y + h, x:x + w] = bleed(cellp)

    reeds = Image.open(f"{SRC}/reeds.webp")
    for k in range(2):
        put(trim(cell(reeds, k, k), 0), k * 2 * W, 0, 2 * W, 2 * W)
    grass = Image.open(f"{SRC}/grass.webp")
    for k in range(4):
        put(trim(cell(grass, k % 2, k // 2), 0), k * W, 2 * W, W, W)
    twigs = Image.open(f"{SRC}/twigs.webp")
    for k in range(2):
        t = trim(cell(twigs, k, 1), 0)
        put(t, k * 2 * W, 3 * W, W, W)
        put(t.transpose(Image.FLIP_LEFT_RIGHT), (k * 2 + 1) * W, 3 * W, W, W)
    store(out, f"{KIT}/plants.webp", 74)


def rooms():
    N = 384
    out = Image.new("RGB", (4 * N, 2 * N))
    for j, name in enumerate(("rooms", "shops")):
        im = Image.open(f"{SRC}/{name}.webp").convert("RGB")
        for k in range(4):
            c = cell(im, k % 2, k // 2)
            m = int(c.width * 0.012)                    # without the line between the pictures
            out.paste(c.crop((m, m, c.width - m, c.height - m)).resize((N, N), Image.LANCZOS), (k * N, j * N))
    p = f"{KIT}/rooms.webp"
    out.save(p, quality=62, method=6)
    print(size(p))


def press():
    im = Image.open(f"{SRC}/drukkerij.webp").convert("RGB")
    p = f"{OUT}/rooftop/drukkerij.webp"
    im.resize((704, 704), Image.LANCZOS).save(p, quality=76, method=6)
    print(size(p))


# game -> original, the part the camera sees (left, top, right, bottom as fractions), width in pixels
SKIES = {"canal": ("sky_night", (0.30, 0.10, 0.70, 1.0), 1280), "rooftop": ("sky_night", (0.18, 0.0, 0.82, 1.0), 2048), "bike": ("sky_fire", (0.30, 0.0, 0.94, 1.0), 2048)}


def skies():
    for game, (name, (l, t, r, b), w) in SKIES.items():
        im = Image.open(f"{SRC}/{name}.webp").convert("RGB")
        c = im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height)))
        c = c.resize((w, int(w * c.height / c.width)), Image.LANCZOS)
        os.makedirs(f"{OUT}/{game}", exist_ok=True)
        for q in (80, 72, 64, 56):
            c.save(f"{OUT}/{game}/sky.webp", quality=q, method=6)
            if os.path.getsize(f"{OUT}/{game}/sky.webp") < 200 * 1024:
                break
        whole(im).save(f"{OUT}/{game}/sky_env.webp", quality=80, method=6)
        print(size(f"{OUT}/{game}/sky.webp"), c.size, size(f"{OUT}/{game}/sky_env.webp"))


ALL = {"flames": flames, "smoke": smoke, "leaves": leaves, "plants": plants, "rooms": rooms, "press": press, "skies": skies}
for n in sys.argv[3:] or ALL:
    ALL[n]()
