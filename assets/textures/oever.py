"""The far bank of the Hollandse IJssel behind the lock of Nachtvaart, cut out of one generated photograph
(Higgsfield: a dike with farms, willows and reeds against an even sky; no real place):

  python3 assets/textures/oever.py assets/textures/bron public/img/canal

  oever.webp   the bank with its sky and water taken away (alpha), waterline level at the bottom edge

The game draws it as one flat picture 90 metres off and mirrors it in the river (`canal/River.tsx`, `canal/Water.tsx`)."""
import os
import sys

import numpy as np
import scipy.ndimage as nd
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
LEFT, RIGHT = 452 / 685, 437 / 685      # height of the waterline at the left and right edge of the photo
TOP = 0.26                              # nothing reaches higher than this
EDGE = 60                               # pixels off both ends, where some water still shows
WIDTH = 2048

a = np.asarray(Image.open(os.path.join(SRC, "oever.webp")).convert("RGB")).astype(np.float32) / 255
h, w, _ = a.shape
# level the waterline
line = (LEFT + (RIGHT - LEFT) * np.arange(w) / (w - 1)) * h
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
at = [yy + (line - line.mean())[None, :], xx]
a = np.stack([nd.map_coordinates(a[..., c], at, order=1, mode="nearest") for c in range(3)], -1)
light = a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
# how light the sky is here: it pales toward the horizon
sky = nd.gaussian_filter(nd.maximum_filter(nd.gaussian_filter(light, 1.5), size=(61, 121)), (20, 40)) - 0.045
alpha = np.clip((sky - light) / np.maximum(sky - 0.36, 0.05), 0, 1)
foot = int(round(line.mean())) - 6
solid = nd.binary_fill_holes(np.pad(alpha[:foot] > 0.5, ((0, 1), (0, 0)), constant_values=True))[:-1]
alpha = np.maximum(alpha[:foot], solid * (nd.uniform_filter(solid.astype(np.float32), 5) > 0.9))
# thin twigs take the colour of the nearest solid spot, or the sky would shine through them as a pale edge
near = nd.distance_transform_edt(alpha < 0.9, return_distances=False, return_indices=True)
rgb = a[:foot][near[0], near[1]]
out = np.dstack([rgb, alpha])[int(TOP * h):, EDGE:w - EDGE]
im = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
im = im.resize((WIDTH, round(WIDTH * im.height / im.width)), Image.LANCZOS)
im.save(os.path.join(OUT, "oever.webp"), quality=80, alpha_quality=90, method=6)
print("oever.webp", im.size, os.path.getsize(os.path.join(OUT, "oever.webp")) // 1024, "KB")
