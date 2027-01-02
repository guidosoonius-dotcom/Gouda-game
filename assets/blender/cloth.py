"""Clothes that look worn: folds, seams and the dark between them, for the people of `_figure.py`.

  python3 assets/blender/cloth.py NAME [SCRATCH.npz]   (about a minute; koerier, soldaat, man or vrouw)

The figures are smooth: a phone has room for three thousand triangles, not for cloth. This lets Blender do what
cloth does by itself: the clothes are made a little too big for the body (GROW) and buckle, held at the shoulders,
at every hem and by a belt. What comes out is measured as a height above the smooth figure, gets the seams a tailor
would put in (`seams`), and goes into one grey picture in the layout of the figure's own texture:
public/img/people/NAME.webp, three squares side by side: how steeply the cloth climbs to the right and downward in
the picture (grey is flat, black to white -STEEP to STEEP metres of height per width of the picture) and the shade
(how much light gets in between the folds, wear and dirt; white is SHADE times as light). `canal/cloth.ts` reads it,
with the same numbers. Nothing here is drawn by hand or generated. Run it again when the figure's GLB changes:
assets/cloth.json remembers which one it was made for (`tests/cloth.test.ts`).
"""
import fcntl
import hashlib
import io
import json
import math
import os
import struct
import sys

import bpy  # first: bmesh and mathutils come with it
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PX, REACH, STEEP, SHADE = 1024, 0.014, 1.6, 1.5
SIZE = 0.85                       # the files are two units high, the people 1.70 m
GROW, BEND, FRAMES = 0.09, 30, 20
RIGID = ("Hand", "Foot", "Toe", "Head", "neck", "head")
# which heights (m above the ground) are cloth, and what ties it
PEOPLE = {
    "koerier": {"cloth": (0.17, 1.42), "ties": [], "hem": 0.834},
    "soldaat": {"cloth": (0.40, 1.42), "ties": [(1.065, 1.135)], "hem": 0.48},
    "man": {"cloth": (0.17, 1.42), "ties": [(0.965, 1.055)], "hem": 0.53},
    "vrouw": {"cloth": (0.38, 1.42), "ties": [(1.05, 1.10)], "hem": 0.38},
}


def load(name):
    d = open(f"{ROOT}/public/models/{name}.glb", "rb").read()
    n = struct.unpack("<I", d[12:16])[0]
    j, b = json.loads(d[20:20 + n]), d[28 + n:]
    kinds = {5120: "i1", 5122: "<i2", 5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
    wide = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}

    def read(i):
        a = j["accessors"][i]
        v, t, w = j["bufferViews"][a["bufferView"]], np.dtype(kinds[a["componentType"]]), wide[a["type"]]
        at, step = v.get("byteOffset", 0) + a.get("byteOffset", 0), v.get("byteStride") or w * t.itemsize
        r = np.ndarray((a["count"], w), t, b, at, (step, t.itemsize)).astype(float)
        return r / np.iinfo(t).max if a.get("normalized") else r

    p = j["meshes"][0]["primitives"][0]
    at = {k: read(i) for k, i in p["attributes"].items()}
    names = [j["nodes"][i]["name"] for i in j["skins"][0]["joints"]]
    weight = np.zeros((len(at["POSITION"]), len(names)))
    for k in range(4):
        np.add.at(weight, (np.arange(len(weight)), at["JOINTS_0"][:, k].astype(int)), at["WEIGHTS_0"][:, k])
    v = j["bufferViews"][j["images"][0]["bufferView"]]
    at0 = v.get("byteOffset", 0)
    picture = np.asarray(Image.open(io.BytesIO(b[at0:at0 + v["byteLength"]])).convert("RGB")) / 255
    return at["POSITION"] * SIZE + [0, 0.85, 0], at["TEXCOORD_0"], read(p["indices"]).reshape(-1, 3).astype(int), names, weight, picture


def smooth(a, x, y):
    t = np.clip((a - x) / (y - x), 0, 1)
    return t * t * (3 - 2 * t)


def buckle(name):
    """The figure as a fine mesh: (place, normal, place once the clothes have folded, loose or held, weights, faces, texture place per corner)."""
    P, uv, I, names, weight, picture = load(name)
    who = PEOPLE[name]
    _, first, same = np.unique(np.round(P * 20000).astype(int), axis=0, return_index=True, return_inverse=True)
    F = same.ravel()[I]
    ok = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    me = bpy.data.meshes.new("cloth")
    me.from_pydata(P[first].tolist(), [], F[ok].tolist())
    me.uv_layers.new(name="uv").data.foreach_set("uv", uv[I[ok].ravel()].ravel())
    ob = bpy.data.objects.new("cloth", me)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    for i, bone in enumerate(names):
        g = ob.vertex_groups.new(name=bone)
        for v in np.nonzero(weight[first, i] > 0)[0]:
            g.add([int(v)], float(weight[first][v, i]), "REPLACE")
    sub = ob.modifiers.new("fine", "SUBSURF")
    sub.levels, sub.uv_smooth, sub.boundary_smooth = 2, "NONE", "PRESERVE_CORNERS"
    bpy.ops.object.modifier_apply(modifier="fine")
    me = ob.data
    n = len(me.vertices)
    get = lambda data, key, w: (lambda a: (data.foreach_get(key, a), a.reshape(-1, w))[1])(np.empty(len(data) * w))
    R, N = get(me.vertices, "co", 3), get(me.vertex_normals, "vector", 3)
    loops, UV = get(me.loops, "vertex_index", 1).astype(int).ravel(), get(me.uv_layers[0].data, "uv", 2)
    w = np.zeros((n, len(names)))
    for v in me.vertices:
        for g in v.groups:
            w[v.index, g.group] = g.weight
    w /= np.maximum(w.sum(1, keepdims=True), 1e-9)
    spot = np.zeros((n, 2))
    spot[loops] = UV
    c = picture[np.clip((spot[:, 1] * len(picture)).astype(int), 0, len(picture) - 1), np.clip((spot[:, 0] * len(picture)).astype(int), 0, len(picture) - 1)]
    y = R[:, 1]
    stiff = w[:, [i for i, b in enumerate(names) if b.startswith(RIGID) or "Hand" in b or "Foot" in b or "Toe" in b]].sum(1)
    loose = (stiff < 0.4) & (y > who["cloth"][0]) & (y < who["cloth"][1]) & (c[:, 0] < c[:, 2] * 1.9 if name == "koerier" else True)
    for lo, hi in who["ties"]:
        loose &= ~((y > lo) & (y < hi) & (w[:, [i for i, b in enumerate(names) if "Arm" in b]].sum(1) < 0.4))
    bm = bmesh.new()
    bm.from_mesh(me)
    loose[[v.index for v in bm.verts if v.is_boundary]] = False
    # the folds die away toward whatever holds them
    near = np.where(loose, 1.0, 0.0)
    edges = np.array([[e.verts[0].index, e.verts[1].index] for e in bm.edges])
    for _ in range(4):
        low = near.copy()
        np.minimum.at(low, edges[:, 0], near[edges[:, 1]] + 0.25)
        np.minimum.at(low, edges[:, 1], near[edges[:, 0]] + 0.25)
        near = low
    Q = [list(p.vertices) for p in me.polygons]
    ob.vertex_groups.clear()
    ob.vertex_groups.new(name="held").add(np.nonzero(~loose | (y > 1.385))[0].tolist(), 1.0, "REPLACE")
    inner = bpy.data.meshes.new("body")
    inner.from_pydata((R - N * 0.007).tolist(), [], Q)
    body = bpy.data.objects.new("body", inner)
    bpy.context.scene.collection.objects.link(body)
    body.modifiers.new("c", "COLLISION")
    body.collision.thickness_outer, body.collision.thickness_inner = 0.003, 0.02
    cloth = ob.modifiers.new("c", "CLOTH")
    s = cloth.settings
    s.quality, s.mass, s.shear_stiffness, s.bending_stiffness, s.air_damping = 6, 0.25, 8, BEND, 2
    s.tension_stiffness = s.compression_stiffness = 18
    s.tension_damping = s.compression_damping = 6
    s.vertex_group_mass, s.shrink_min, s.shrink_max, s.effector_weights.gravity = "held", -GROW, -GROW, 0.25
    cloth.collision_settings.distance_min = 0.002
    scene = bpy.context.scene
    scene.gravity = (0, -9.8, 0)
    for f in range(1, FRAMES + 1):
        scene.frame_set(f)
    out = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    D = get(out.vertices, "co", 3)
    return {"R": R, "N": N, "D": D, "loose": near, "w": w, "F": np.array(Q), "UV": UV.reshape(-1, 4, 2), "names": np.array(names)}


def measure(m):
    """Per point of the mesh: how high the cloth now lies above the smooth figure (m), and how much light gets to it."""
    R, N, F = m["R"], m["N"], m["F"].tolist()
    folded = BVHTree.FromPolygons(m["D"].tolist(), F)
    edges = np.unique(np.sort(np.vstack([m["F"][:, [i, (i + 1) % 4]] for i in range(4)]), axis=1), axis=0)
    count = np.bincount(edges.ravel(), minlength=len(R)).astype(float)

    def calm(a, times):
        for _ in range(times):
            s = np.bincount(edges[:, 0], a[edges[:, 1]], len(R)) + np.bincount(edges[:, 1], a[edges[:, 0]], len(R))
            a = 0.3 * a + 0.7 * s / np.maximum(count, 1)
        return a

    high = np.zeros(len(R))
    for i in np.nonzero(m["loose"] > 0)[0]:
        p, n = Vector(R[i]), Vector(N[i])
        hits = [(folded.ray_cast(p - n * 0.0005 * s, n * s, 0.08)[3], s) for s in (1, -1)]
        hits = [far * s for far, s in hits if far is not None]
        high[i] = min(hits, key=abs) if hits else float((m["D"][i] - R[i]) @ N[i])
    # what sags as a whole is no fold: only the difference with the surroundings counts
    high = (high - calm(high, 90)) * m["loose"]
    high = calm(0.8 * REACH * np.tanh(high / (0.8 * REACH)), 1)
    worn = BVHTree.FromPolygons((R + N * high[:, None]).tolist(), F)
    open_ = np.ones(len(R))
    ring = [(math.cos(i * 2.39996) * s, math.sin(i * 2.39996) * s, c) for i in range(20) for c in [1 - (i + 0.5) / 20] for s in [math.sqrt(1 - c * c)]]
    for i in range(len(R)):
        n = Vector(N[i])
        q = Vector(R[i]) + n * (high[i] + 0.003)
        t = n.orthogonal().normalized()
        b = n.cross(t)
        far = [worn.ray_cast(q, t * ca + b * cb + n * cn, 0.06)[3] for ca, cb, cn in ring]
        open_[i] = 1 - sum(1 - f / 0.06 for f in far if f is not None) / len(ring)
    return high, calm(open_, 2)


def spread(m, high, open_, px):
    """Every point of the picture that lies on the figure: place, normal, height, light and weights there."""
    tri = np.vstack([m["F"][:, [0, 1, 2]], m["F"][:, [0, 2, 3]]])
    uv = np.vstack([m["UV"][:, [0, 1, 2]], m["UV"][:, [0, 2, 3]]]) * px - 0.5
    data = np.hstack([m["R"], m["N"], high[:, None], open_[:, None], m["w"]])
    out, hit = np.zeros((px, px, data.shape[1]), np.float32), np.zeros((px, px), bool)
    for t, c in zip(tri, uv):
        x0, y0 = np.maximum(np.floor(c.min(0) - 0.3).astype(int), 0)
        x1, y1 = np.minimum(np.ceil(c.max(0) + 0.3).astype(int), px - 1)
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        d = (c[1, 0] - c[0, 0]) * (c[2, 1] - c[0, 1]) - (c[2, 0] - c[0, 0]) * (c[1, 1] - c[0, 1])
        if abs(d) < 1e-9 or not gx.size:
            continue
        a = ((c[1, 0] - gx) * (c[2, 1] - gy) - (c[2, 0] - gx) * (c[1, 1] - gy)) / d
        b = ((c[2, 0] - gx) * (c[0, 1] - gy) - (c[0, 0] - gx) * (c[2, 1] - gy)) / d
        ok = (a > -0.15) & (b > -0.15) & (1 - a - b > -0.15)
        if ok.any():
            w = np.stack([a[ok], b[ok], 1 - a[ok] - b[ok]], 1)
            out[gy[ok], gx[ok]] = w @ data[t]
            hit[gy[ok], gx[ok]] = True
    return out, hit


def groove(d, wide, deep):
    """A seam `d` metres away: a dip with the cloth standing up a little on both sides of it."""
    return deep * (-np.exp(-(d / wide) ** 2) + 0.45 * np.exp(-((np.abs(d) - 2.2 * wide) / (1.3 * wide)) ** 2))


def seams(name, R, N, w, names, px):
    """What a tailor adds, in metres above the cloth, and where it is dark (0 to 1)."""
    x, y, z = R[..., 0], R[..., 1], R[..., 2]
    part = lambda *k: w[..., [i for i, b in enumerate(names) if any(q in b for q in k)]].sum(-1)
    arm, leg, rigid = part("Arm"), part("UpLeg", "Leg"), part("Hand", "Foot", "Toe", "Head", "neck")
    h = np.zeros_like(x)
    who = PEOPLE[name]
    hem = who["hem"]
    coat = (y > hem) & (y < 1.40) & (rigid < 0.3)
    body = coat & (arm < 0.5)
    back = body & (N[..., 2] < -0.25)
    stitch = lambda d, along: np.where(np.abs(d) < 0.0016, -0.0006 * (np.sin(along * 1100) > -0.3), 0)
    # the middle of the back, the shoulders across it, and the row of stitches above the hem
    h += np.where(back, groove(x, 0.0022, 0.0016), 0)
    h += np.where(body & (np.abs(N[..., 2]) > 0.2) & (N[..., 2] < 0), groove(y - 1.262, 0.002, 0.0014), 0)
    h += np.where(body, groove(y - hem - 0.028, 0.0018, 0.001) + stitch(y - hem - 0.02, x + z), 0)
    # where the sleeve is set in: the line along which arm and body pull equally hard
    gy, gx = np.gradient(arm)
    span = np.maximum(np.hypot(gx, gy), 0.004)
    sleeve = (arm - 0.5) / span * (2.0 * SIZE * 1.15 / px)
    h += np.where(coat & (np.abs(arm - 0.5) < 0.45) & (y > 1.1), groove(sleeve, 0.0024, 0.0018), 0)
    if name == "koerier":
        # half a belt across the small of the back, on two buttons
        d = np.abs(y - 1.055) - 0.02
        belt = back & (np.abs(x) < 0.105)
        edge = np.maximum(d, np.abs(x) - 0.1)
        h += np.where(belt, 0.0034 * (1 - smooth(edge, -0.003, 0.002)) + groove(edge, 0.0022, 0.0012), 0)
        for s in (-1, 1):
            r = np.hypot(x - s * 0.084, y - 1.055)
            h += np.where(back, 0.004 * (1 - smooth(r, 0.008, 0.0105)) - 0.0016 * (1 - smooth(r, 0.003, 0.006)), 0)
    # trousers: a seam down the outside of each leg
    leg_ok = (y < hem) & (y > 0.16) & (leg > 0.5)
    knee = {"koerier": -0.01}.get(name, 0.07)
    h += np.where(leg_ok & (np.abs(N[..., 0]) > 0.5) & (np.sign(N[..., 0]) == np.sign(x)), groove(z - knee, 0.002, 0.0014), 0)
    if name in ("koerier",):
        # eight panels and a button on the cap
        top = R[(part("Head", "head") > 0.5) & (y > 1.60)]
        cx, cz = (top[:, 0].min() + top[:, 0].max()) / 2, (top[:, 2].min() + top[:, 2].max()) / 2
        cap = (y > 1.585) & (part("Head", "head") > 0.5)
        r, a = np.hypot(x - cx, z - cz), np.arctan2(z - cz, x - cx)
        panel = np.abs(((a / (np.pi / 4)) % 1) - 0.5) * (np.pi / 4) * r
        h += np.where(cap & (N[..., 1] > -0.1) & (r > 0.008), groove(panel, 0.0022, 0.0016), 0)
        h += np.where(cap & (N[..., 1] > 0.3), 0.005 * (1 - smooth(r, 0.007, 0.0105)), 0)
    boots = (y < 0.15) & (part("Foot", "Toe") > 0.4)
    h += np.where(boots, groove(y - 0.028, 0.002, 0.002) + 0.0012 * np.sin(y * 420 + 6 * np.sin(z * 30)) * smooth(y, 0.05, 0.09), 0)
    return h


def noise(px, cells, seed):
    """Soft blotches, `cells` across; the picture has no neighbours worth a seamless one."""
    r = np.random.default_rng(seed).random((cells + 3, cells + 3))
    return np.clip(nd.zoom(r, px / cells, order=3)[:px, :px], 0, 1)


def sheet(name, m):
    """The grey picture: both slopes and the shade."""
    data, whole = spread(m, *measure(m), PX)
    R, N = data[..., 0:3], data[..., 3:6]
    N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-6)
    line = np.where(whole, seams(name, R, N, data[..., 8:], m["names"], PX), 0)
    h = nd.gaussian_filter(fill(data[..., 6], whole), 1.6) + line
    light = np.clip(nd.gaussian_filter(fill(data[..., 7], whole), 1.2), 0, 1) ** 1.5
    # the tops of the folds are rubbed pale, dirt stays low; grease and rain in blotches
    top = np.clip(h / 0.006, -1, 1)
    shade = light * (1 + 0.16 * np.maximum(top, 0) + 0.3 * np.minimum(top, 0)) * (1 + 200 * np.clip(line, -0.002, 0))
    shade *= 0.86 + 0.28 * noise(PX, 13, 3) + 0.12 * (noise(PX, 60, 5) - 0.5)
    shade *= 1 - 0.35 * smooth(-R[..., 1], -0.45, 0.0) * noise(PX, 21, 9)
    down, right = np.gradient(h * PX)
    inside = nd.binary_erosion(whole)
    three = [fill(0.5 + right / (2 * STEEP), inside), fill(0.5 + down / (2 * STEEP), inside), fill(shade / SHADE, whole)]
    return np.clip(np.hstack(three) * 255 + 0.5, 0, 255).astype(np.uint8)


def fill(a, known):
    """Beyond the edge of an island the picture goes on, so that nothing leaks in when it is seen from afar."""
    if known.all():
        return a
    i = nd.distance_transform_edt(~known, return_distances=False, return_indices=True)
    return a[tuple(i)]


if __name__ == "__main__":
    name, keep = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None
    if keep and os.path.exists(keep):
        m = dict(np.load(keep))
    else:
        m = buckle(name)
        if keep:
            np.savez(keep, **m)
    out = f"{ROOT}/public/img/people/{name}.webp"
    os.makedirs(os.path.dirname(out), exist_ok=True)
    Image.fromarray(sheet(name, m)).convert("RGB").save(out, quality=82, method=6)
    # several may run at once
    with open(f"{ROOT}/assets/cloth.json", "a+") as f:
        fcntl.flock(f, fcntl.LOCK_EX)
        f.seek(0)
        made = json.loads(f.read() or "{}")
        made[name] = hashlib.sha256(open(f"{ROOT}/public/models/{name}.glb", "rb").read()).hexdigest()
        f.seek(0)
        f.truncate()
        f.write(json.dumps(dict(sorted(made.items())), indent=2) + "\n")
    print(name, len(m["R"]), "points,", os.path.getsize(out) // 1024, "KB")
