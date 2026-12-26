"""Dresses the people of the drone game for 1940-1945 and packs them, with its boats and birds, for this
game: `python3 -I assets/dronegame/dress.py UNPACKED public/models [name ...]` (see `unpack.mjs`; needs
numpy and Pillow; writes `<name>.glb`, and the shared motions as `crowd.bin`).

The meshes, skeletons and textures were generated with Higgsfield for the drone game (original
characters, no real people). Here every triangle is first drawn into the texture, so each pixel knows
where on the body it sits; then coats become dark wool, trousers under a woman's coat become
stockings on slimmer legs, sneakers become brown leather. Output: 16-bit positions, 8-bit normals and
weights, a small WebP texture; three.js reads all of it without a decoder."""
import io
import json
import os
import struct
import sys

import numpy as np
from PIL import Image, ImageFilter

RAW, OUT = sys.argv[1], sys.argv[2]
BONES = ["Hips", "Spine02", "Spine01", "Spine", "neck", "Head", "LeftShoulder", "LeftArm", "LeftForeArm", "LeftHand", "RightShoulder", "RightArm",
         "RightForeArm", "RightHand", "LeftUpLeg", "LeftLeg", "LeftFoot", "LeftToeBase", "RightUpLeg", "RightLeg", "RightFoot", "RightToeBase"]
LEG = {14, 15, 18, 19}
FOOT = {16, 17, 20, 21}
HEAD = {4, 5}
HAND = {9, 13}


class Model:
    def __init__(self, name, lod):
        file = next(f for f in os.listdir(RAW) if f.startswith(f"{name}_{lod}@") and f.endswith(".glb"))
        _, atlas, *layer = file[:-4].split("@")
        b = open(os.path.join(RAW, file), "rb").read()
        n = struct.unpack("<I", b[12:16])[0]
        self.json = j = json.loads(b[20:20 + n])
        bin_ = b[28 + n:]
        kinds = {5126: "f4", 5123: "u2", 5121: "u1"}
        width = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}

        def get(i):
            a = j["accessors"][i]
            v = j["bufferViews"][a["bufferView"]]
            return np.frombuffer(bin_, kinds[a["componentType"]], a["count"] * width[a["type"]], v["byteOffset"]).reshape(a["count"], -1).copy()

        p = j["meshes"][0]["primitives"][0]
        at = p["attributes"]
        self.pos, self.nor, self.uv, self.ix = get(at["POSITION"]), get(at["NORMAL"]), get(at["TEXCOORD_0"]), get(p["indices"]).reshape(-1, 3)
        self.skin = None
        if "skins" in j:
            self.skin = (get(at["JOINTS_0"]), get(at["WEIGHTS_0"]), get(j["skins"][0]["inverseBindMatrices"]))
        im = Image.open(os.path.join(RAW, atlas + ".webp")).convert("RGB")
        self.mask = None
        if layer:
            i = int(layer[0])
            layers = 24 if atlas == "mensen" else 15
            box = lambda c, s=512: ((c % 4) * 512, (c // 4) * 512, (c % 4) * 512 + s, (c // 4) * 512 + s)
            x, y, _, _ = box(layers + i // 4)
            x, y = x + (i % 2) * 256, y + ((i % 4) // 2) * 256
            self.mask = np.asarray(im.crop((x, y, x + 256, y + 256)).convert("L").resize((512, 512), Image.BILINEAR)).astype(np.float32) / 255
            im = im.crop(box(i))
            if lod in (1, 2):
                # the lighter versions have a picture of 256 px of their own, four to a layer
                u, v = (np.floor(self.uv.mean(0) * 2)).astype(int)
                at = (u * 256, v * 256, u * 256 + 256, v * 256 + 256)
                im, self.mask = im.crop(at), self.mask[at[1]:at[3], at[0]:at[2]]
                self.uv = np.clip(self.uv * 2 - [u, v], 0, 1)
        self.tex = np.asarray(im).astype(np.float32) / 255

    def bones(self):
        j, w, _ = self.skin
        return j[np.arange(len(j)), w.argmax(1)]

    def paint(self):
        """Draws the triangles into the texture: per pixel the place on the body, and which bone it hangs on."""
        h, w = self.tex.shape[:2]
        place = np.full((h, w, 3), np.nan, np.float32)
        bone = np.full((h, w), -1, np.int16)
        who = self.bones()
        px = self.uv * [w, h] - 0.5
        for t in self.ix:
            a, b, c = px[t]
            x0, y0 = np.floor(np.minimum(np.minimum(a, b), c) - 1.5).astype(int)
            x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c) + 1.5).astype(int)
            x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, w - 1), min(y1, h - 1)
            if x1 < x0 or y1 < y0:
                continue
            yy, xx = np.mgrid[y0:y1 + 1, x0:x1 + 1]
            d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(d) < 1e-9:
                continue
            l0 = ((b[1] - c[1]) * (xx - c[0]) + (c[0] - b[0]) * (yy - c[1])) / d
            l1 = ((c[1] - a[1]) * (xx - c[0]) + (a[0] - c[0]) * (yy - c[1])) / d
            l2 = 1 - l0 - l1
            # a pixel or so beyond the edge too, so no seam of the old colour is left
            grow = 1.5 / max(np.sqrt(abs(d)), 1)
            m = (l0 > -grow) & (l1 > -grow) & (l2 > -grow)
            inside = (l0 >= 0) & (l1 >= 0) & (l2 >= 0)
            m &= inside | np.isnan(place[yy, xx, 0])
            p = l0[..., None] * self.pos[t[0]] + l1[..., None] * self.pos[t[1]] + l2[..., None] * self.pos[t[2]]
            place[yy[m], xx[m]] = p[m]
            bone[yy[m], xx[m]] = who[t[np.stack([l0, l1, l2]).argmax(0)]][m]
        self.place, self.bone = place, bone
        self.y = np.nan_to_num(place[..., 1], nan=-9)

    def on(self, bones):
        return np.isin(self.bone, list(bones))

    def dye(self, m, colour, keep=0.75, gain=1.0):
        """Another colour for the pixels in `m` (0 to 1), the folds and the shading stay."""
        m = np.clip(np.asarray(m, np.float32), 0, 1)
        lin = np.power(self.tex, 2.2)
        l = lin @ np.array([0.2126, 0.7152, 0.0722], np.float32)
        mean = (l * m).sum() / max(m.sum(), 1e-6)
        shade = np.power(np.clip(l / max(mean, 1e-4), 0.05, 6), keep) * gain
        new = np.power(np.array([int(colour[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32), 2.2)
        lin = lin + (np.clip(new * shade[..., None], 0, 1) - lin) * m[..., None]
        self.tex = np.power(np.clip(lin, 0, 1), 1 / 2.2)

    def hsv(self):
        return np.asarray(Image.fromarray((self.tex * 255 + 0.5).astype("u1")).convert("HSV")).astype(np.float32) / 255

    def hue(self, at, wide=0.09, sat=0.25):
        """How much a pixel has the hue `at` (0 to 1), and is colourful enough."""
        h = self.hsv()
        d = np.abs((h[..., 0] - at + 0.5) % 1 - 0.5)
        m = np.clip((wide - d) / 0.03, 0, 1) * np.clip((h[..., 1] - sat) / 0.04, 0, 1)
        return soft(m, 1.0)

    def grey(self, bright=0.4):
        """How much a pixel is light and colourless."""
        h = self.hsv()
        return soft((h[..., 1] < 0.14) & (h[..., 2] > bright), 1.0)

    def slim(self, hem, by):
        """Legs in stockings under a coat: thinner than in trousers, down from the hem to the ankle."""
        rest = -self.skin[2][:, 12:15]
        who = self.bones()
        for up, low, foot in ((14, 15, 16), (18, 19, 20)):
            for i in np.nonzero(np.isin(who, (up, low, foot)))[0]:
                p = self.pos[i]
                if p[1] > hem or p[1] < rest[foot][1] - 0.01:
                    continue
                a, b = (rest[up], rest[low]) if p[1] > rest[low][1] else (rest[low], rest[foot])
                t = np.clip((a[1] - p[1]) / (a[1] - b[1]), 0, 1)
                axis = a + (b - a) * t
                k = 1 - by * min(1, (hem - p[1]) / 0.06)
                self.pos[i, 0] = axis[0] + (p[0] - axis[0]) * k
                self.pos[i, 2] = axis[2] + (p[2] - axis[2]) * k

    def write(self, file, size=512, quality=74, extra=None):
        h, w = self.tex.shape[:2]
        im = Image.fromarray((np.clip(self.tex, 0, 1) * 255 + 0.5).astype("u1"))
        if size != w:
            im = im.resize((size, size), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=quality, method=6)
        parts, views, acc = [], [], []
        at = 0

        def add(a, kind, count, comp, norm=False, stride=None, target=None, lo=None):
            nonlocal at
            raw = a if isinstance(a, bytes) else a.tobytes()
            v = {"buffer": 0, "byteOffset": at, "byteLength": len(raw)}
            if stride:
                v["byteStride"] = stride
            if target:
                v["target"] = target
            views.append(v)
            raw += b"\0" * (-len(raw) % 4)
            parts.append(raw)
            at += len(raw)
            if kind:
                d = {"bufferView": len(views) - 1, "componentType": comp, "count": count, "type": kind}
                if norm:
                    d["normalized"] = True
                if lo is not None:
                    d["min"], d["max"] = lo
                acc.append(d)
            return (len(acc) if kind else len(views)) - 1

        n = len(self.pos)
        c = (self.pos.min(0) + self.pos.max(0)) / 2
        s = float((self.pos.max(0) - c).max())
        q = np.zeros((n, 4), "<i2")
        q[:, :3] = np.round((self.pos - c) / s * 32767)
        nn = np.zeros((n, 4), "i1")
        nn[:, :3] = np.round(self.nor * 127)
        attr = {"POSITION": add(q, "VEC3", n, 5122, True, 8, 34962, (q[:, :3].min(0).tolist(), q[:, :3].max(0).tolist())), "NORMAL": add(nn, "VEC3", n, 5120, True, 4, 34962),
                "TEXCOORD_0": add(np.round(np.clip(self.uv, 0, 1) * 65535).astype("<u2"), "VEC2", n, 5123, True, 4, 34962)}
        nodes = [{"name": "Body", "mesh": 0}]
        doc = {}
        if self.skin:
            j, wt, ibm = self.skin
            wq = np.round(wt * 255).astype(int)
            wq[:, 0] += 255 - wq.sum(1)
            attr["JOINTS_0"] = add(j.astype("u1"), "VEC4", n, 5121, False, 4, 34962)
            attr["WEIGHTS_0"] = add(wq.astype("u1"), "VEC4", n, 5121, True, 4, 34962)
            # the scale and offset of the positions go into the bind matrices
            m = np.zeros((22, 16), "<f4")
            for i, b in enumerate(ibm):
                m[i] = [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, c[0] + b[12], c[1] + b[13], c[2] + b[14], 1]
            doc["skins"] = [{"joints": list(range(1, 23)), "inverseBindMatrices": add(m, "MAT4", 22, 5126), "skeleton": 1}]
            nodes[0]["skin"] = 0
            nodes += [{k: ([round(x, 5) for x in v] if k == "translation" else v) for k, v in d.items()} for d in self.json["nodes"][1:]]
        else:
            nodes[0] |= {"translation": c.tolist(), "scale": [s] * 3}
        ix = add(self.ix.astype("<u2").reshape(-1), "SCALAR", self.ix.size, 5123, target=34963)
        img = add(buf.getvalue(), None, 0, 0)
        doc |= {"asset": {"version": "2.0"}, "extensionsUsed": ["EXT_texture_webp", "KHR_mesh_quantization"], "extensionsRequired": ["EXT_texture_webp", "KHR_mesh_quantization"], "scene": 0,
                "scenes": [{"nodes": [0, 1] if self.skin else [0]}], "nodes": nodes, "meshes": [{"primitives": [{"attributes": attr, "indices": ix, "material": 0}]}],
                "materials": [{"name": "Body", "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": 0, "roughnessFactor": 0.9}}],
                "textures": [{"extensions": {"EXT_texture_webp": {"source": 0}}, "sampler": 0}], "samplers": [{"magFilter": 9729, "minFilter": 9987}],
                "images": [{"mimeType": "image/webp", "bufferView": img}], "accessors": acc, "bufferViews": views, "buffers": [{"byteLength": at}]}
        save(file, doc, b"".join(parts))
        print(f"{os.path.basename(file)} {os.path.getsize(file) / 1024:.0f} KB, {len(self.ix)} triangles, texture {len(buf.getvalue()) // 1024} KB")


def soft(m, r):
    return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype("u1")).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255


def save(file, doc, blob):
    text = json.dumps(doc, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    open(file, "wb").write(struct.pack("<4sII", b"glTF", 2, 28 + len(text) + len(blob)) + struct.pack("<I4s", len(text), b"JSON") + text + struct.pack("<I4s", len(blob), b"BIN\0") + blob)


# --- the wardrobe: per person what becomes what -------------------------------------------------------

def woman(m, coat, stockings, shoes, hem, slim=0.3):
    """A coat down to `hem`, stockings below it, low leather shoes."""
    low = (m.y < hem) & (m.mask < 0.5)
    # two parts of their own: what was a boot or a sock takes the same colour as the leg above it
    for part in (m.on(LEG) & (m.y > 0.36), (m.on(LEG) & (m.y <= 0.36)) | (m.on(FOOT) & (m.y >= 0.105))):
        m.dye(soft(part & low, 0.8), stockings, 0.3)
    m.dye(soft(m.on(FOOT) & (m.y < 0.105), 0.8), shoes, 0.35)
    if coat:
        m.dye(m.mask * (m.y > hem - 0.05), coat, 0.85)
    m.slim(hem, slim)


TORSO = {0, 1, 2, 3, 4, 6, 10}


def grijs(m):
    m.dye(m.on(TORSO) * (m.mask < 0.5) * m.grey(), "#857c69", 0.8)
    # it was so black that no fold could be seen from close by
    m.dye(m.mask, "#565046", 0.8)


def pak(m):
    m.dye(m.mask, "#4b4338", 0.85)
    m.dye(soft(m.on(LEG) & (m.mask < 0.5), 0.8), "#3f382f", 0.85)


def jas(m):
    m.dye(m.hue(0.1, 0.045, 0.5) * m.on(TORSO | {5}), "#75695a", 0.8)
    m.dye(m.mask, "#3b4148", 0.85)


def kaasboer(m):
    m.dye(m.hue(0.6, 0.09, 0.3), "#4d5a66", 0.85)
    m.dye(m.hue(0.965, 0.05, 0.45) * m.on(TORSO), "#7a3a2c", 0.8)
    m.dye(m.on(FOOT) * m.hue(0.12, 0.06, 0.3), "#a5834f", 0.8)


def oma(m):
    woman(m, "#51453d", "#7d6a58", "#33261d", 0.56)


def wol(m):
    red = m.hue(0.965, 0.05, 0.4)
    m.dye(red * m.on(HEAD) * (m.y > 1.5), "#2f3a33", 0.8)
    m.dye(red * m.on({8, 9, 12, 13}), "#3a332e", 0.7)
    m.dye(red * m.on(TORSO) * (m.y < 1.5), "#6b4a3c", 0.7)
    woman(m, "#6d5a44", "#6b5a4b", "#2a211b", 0.52)


def hoofddoek(m):
    green = m.hue(0.35, 0.16, 0.05)
    scarf = green * m.on(HEAD | {3, 6, 10}) * (m.hsv()[..., 2] > 0.42)
    m.dye(m.on(TORSO) * (1 - scarf) * m.grey(0.42) + m.on(TORSO) * m.hue(0.08, 0.05, 0.12) * (m.y < 1.25), "#6a5d50", 0.8)
    m.dye(green * (1 - scarf) * (m.y > 0.5), "#3d423c", 0.85)
    m.dye(scarf, "#8a7862", 0.9)
    m.mask = m.mask * 0
    woman(m, None, "#7a6858", "#3a2a1f", 0.6, 0.48)


def meisje(m):
    coat = m.mask
    woman(m, None, "#5d5146", "#3f2c1e", 0.42, 0.1)
    m.dye(coat, "#33405a", 0.85)


def jongen(m):
    m.dye(m.mask, "#5a4c3c", 0.85)
    m.dye(m.hue(0.52, 0.09, 0.15) * m.on(HEAD), "#4c4a47", 0.9)
    m.dye(soft(m.on(LEG) & (m.mask < 0.5), 0.8), "#45413d", 0.8)
    m.dye(soft(m.on(FOOT) & (m.y < 0.11), 0.8), "#4a3324", 0.3)


PEOPLE = {"heer": ("grijs", grijs), "ambtenaar": ("pak", pak), "winterjas": ("jas", jas), "schipper": ("kaasboer", kaasboer), "oma": ("oma", oma), "baret": ("wol", wol),
          "hoofddoek": ("hijab", hoofddoek), "meisje": ("meisje", meisje), "jongen": ("jongen", jongen)}


def person(name, lod=0, quality=74):
    src, dress = PEOPLE[name]
    m = Model(src, lod)
    m.paint()
    dress(m)
    m.write(os.path.join(OUT, f"{name}.glb"), m.tex.shape[0], quality)


# --- boats and birds: only their own piece of the shared picture ------------------------------------------

def thing(name, lod, size, quality, dress=None):
    m = Model(name, lod)
    h, w = m.tex.shape[:2]
    lo, hi = m.uv.min(0), m.uv.max(0)
    x0, y0, x1, y1 = int(lo[0] * w), int(lo[1] * h), int(np.ceil(hi[0] * w)), int(np.ceil(hi[1] * h))
    m.tex = m.tex[y0:y1, x0:x1]
    m.uv = (m.uv * [w, h] - [x0, y0]) / [x1 - x0, y1 - y0]
    if dress:
        dress(m)
    im = Image.fromarray((np.clip(m.tex, 0, 1) * 255 + 0.5).astype("u1")).resize((size, size), Image.LANCZOS)
    m.tex = np.asarray(im).astype(np.float32) / 255
    m.write(os.path.join(OUT, f"{name}.glb"), size, quality)


def tarred(m):
    """The hull of the rowing boat was a colour to be filled in: dark tar with a green look over it."""
    m.dye(m.hue(0.83, 0.12, 0.2), "#28332e", 0.6)


def weathered(m):
    """The barge has had years of rain and coal dust: deeper, duller paint, the red and the green still there."""
    m.tex = np.power(m.tex, 1.55)
    l = (m.tex @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    m.tex = np.clip(l + (m.tex - l) * 1.1, 0, 1) * [1.0, 0.95, 0.84]


THINGS = {"tjalk": (1, 512, 78, weathered), "sloep": (1, 256, 76, tarred), "zwaan": (1, 256, 76), "eend": (1, 128, 78), "eendin": (1, 128, 78)}

# --- the motions ------------------------------------------------------------------------------------------

# our name, the drone game's name, and how many of its frames to keep (1 = all, 2 = every second one)
MOVES = [("walk", "wandel", 1), ("stroll", "slenter", 2), ("run", "ren", 1), ("cycle", "fiets", 1), ("push", "duw", 1), ("pull", "trek", 1), ("talk", "praat", 2),
         ("look", "kijk", 2), ("bag", "tas", 2), ("steer", "stuurt", 1), ("sit", "zit", 2)]
PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20]


def moves():
    """`crowd.bin`: a line of JSON, then 16-bit numbers: per frame 22 rotations (each bone in its parent) and
    where the hips are, as a part of the height of the hips, so a child takes the steps of a child."""
    clips = {k["naam"]: k for k in json.load(open(os.path.join(RAW, "clips-mensen.json")))}
    head, data, at = [], [], 0
    for ours, theirs, step in MOVES:
        k = clips[theirs]
        q = np.array(k["q"], np.float64).reshape(k["n"], 22, 4)[::step]
        q /= np.linalg.norm(q, axis=2, keepdims=True)
        local = q.copy()
        for b, p in enumerate(PARENT):
            if p < 0:
                continue
            x, y, z, w = np.moveaxis(q[:, p] * [-1, -1, -1, 1], -1, 0)
            X, Y, Z, W = np.moveaxis(q[:, b], -1, 0)
            local[:, b] = np.stack([w * X + x * W + y * Z - z * Y, w * Y - x * Z + y * W + z * X, w * Z + x * Y - y * X + z * W, w * W - x * X - y * Y - z * Z], -1)
        h = np.array(k["h"], np.float64).reshape(k["n"], 3)[::step] / k["heup"]
        n = len(q)
        rows = np.concatenate([np.round(local.reshape(n, 88) * 32767), np.round(np.clip(h, -3.9, 3.9) * 8192)], 1).astype("<i2")
        head.append({"name": ours, "frames": n, "duration": k["duur"], "stride": round(k["gang"] / k["heup"], 4), "at": at})
        data.append(rows.tobytes())
        at += n
    text = json.dumps({"bones": BONES, "clips": head}, separators=(",", ":")).encode()
    text += b" " * (-(len(text) + 4) % 4)
    file = os.path.join(OUT, "crowd.bin")
    open(file, "wb").write(struct.pack("<I", len(text)) + text + b"".join(data))
    print(f"crowd.bin {os.path.getsize(file) / 1024:.0f} KB, {at} frames")


# Children come close to the camera and keep the detailed version. In De rit two others are seen from close by: theirs
# has fewer triangles in the coat (`NEAR` in unpack.mjs). The rest is part of a crowd.
LOD = {"meisje": 0, "jongen": 0, "heer": "near", "baret": "near"}

for name in sys.argv[3:] or [*PEOPLE, *THINGS, "moves"]:
    if name == "moves":
        moves()
    elif name in PEOPLE:
        person(name, LOD.get(name, 1))
    else:
        thing(name, *THINGS[name])
