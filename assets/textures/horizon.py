"""A whole sky for reflections, from a photograph that was never meant to go all the way round."""
import numpy as np
from PIL import Image


def whole(im, w=512, h=256, part=0.24):
    """Scale it and let the right edge meet the left one: the last `part` of the width runs over into the mirrored
    left edge. Otherwise puddles and wet stones show a hard upright line where the two ends touch. A picture whose
    ends already meet stays as it is."""
    a = np.asarray(im.convert("RGB").resize((w, h), Image.LANCZOS)).astype(np.float32)
    if np.abs(a[:, 0] - a[:, -1]).mean() > 4 * np.abs(np.diff(a, axis=1)).mean():
        n = int(w * part)
        k = np.linspace(0, 1, n)[None, :, None]
        a[:, w - n:] += (a[:, n - 1::-1] - a[:, w - n:]) * (k * k * (3 - 2 * k))
    return Image.fromarray((np.clip(a, 0, 255) + 0.5).astype("u1"))
