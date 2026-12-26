"""Characters. Unlike the rest of the kit these are not modelled by hand: each starts from a
character sheet (docs/characters/*.webp), was lifted to a textured mesh with Higgsfield (SAM 3D)
and, for the courier and the soldier, rigged by Higgsfield (Meshy) with one motion clip. The
generated originals live in assets/characters/. This script makes them fit for a phone:

- takes out what is hidden under the clothes (`hollow`), then welds and decimates the mesh, keeps the
  skin weights and the texture, and makes the legs thinner where a long coat hides them (`tuck`);
- gives the man and the woman the soldier's skeleton (weights copied from his mesh, they wear
  the same kind of long coat), so the three share their clips;
- rewrites the motion clips as rotations only, with the forward travel taken out of the hips,
  and retargets the courier's run onto the soldier's skeleton.

All figures face -Y (game +Z), stand on the origin and are in metres. No one is modelled after a
real person.
"""
import heapq
import math
import os
import sys

import bpy  # noqa: I001

import bmesh  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Quaternion, Vector  # noqa: E402
from mathutils.bvhtree import BVHTree  # noqa: E402

from _lib import MODELS, ROOT, preview, triangles  # noqa: E402

SRC = os.path.join(ROOT, "assets", "characters")
FPS = 30


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = FPS


def load(file):
    """Imports a generated GLB; returns (armature or None, mesh). Scale is applied: metres."""
    before = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, file))
    new = [o for o in bpy.context.scene.objects if o not in before]
    for o in new:
        if o.type == "MESH" and o.name.startswith("Icosphere"):  # the rigger's placeholder
            bpy.data.objects.remove(o)
    new = [o for o in bpy.context.scene.objects if o not in before]
    arm = next((o for o in new if o.type == "ARMATURE"), None)
    mesh = next(o for o in new if o.type == "MESH")
    return arm, mesh


def activate(*objs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[-1]


def capture(arm):
    """The armature's current action as skeleton-independent data: per frame, per bone, the
    world rotation away from the rest pose, plus the hips' travel in metres (forward removed)."""
    scene = bpy.context.scene
    action = arm.animation_data.action
    first, last = (int(round(v)) for v in action.frame_range)
    rest = {b.name: (arm.matrix_world @ b.matrix_local).to_quaternion() for b in arm.data.bones}
    hips_rest = arm.matrix_world @ arm.data.bones["Hips"].head_local
    frames = []
    for f in range(first, last + 1):
        scene.frame_set(f)
        bpy.context.view_layer.update()
        delta = {pb.name: (arm.matrix_world @ pb.matrix).to_quaternion() @ rest[pb.name].inverted() for pb in arm.pose.bones}
        travel = (arm.matrix_world @ arm.pose.bones["Hips"].head) - hips_rest
        frames.append((delta, Vector((travel.x, 0.0, travel.z))))
    scene.frame_set(first)
    return {"frames": frames, "hip_height": hips_rest.z}


def bake(arm, motion, name):
    """Writes captured motion onto `arm` as a new action called `name`, parked on an NLA track."""
    arm.animation_data_create()
    arm.animation_data.action = None
    for pb in arm.pose.bones:
        pb.rotation_mode = "QUATERNION"
        pb.rotation_quaternion = Quaternion()
        pb.location = Vector()
        pb.scale = Vector((1, 1, 1))
    bones = arm.data.bones
    rest = {b.name: b.matrix_local.to_quaternion() for b in bones}
    order = [b for b in bones if b.parent is None]
    for b in order:
        order.extend(b.children)
    ratio = bones["Hips"].head_local.z / motion["hip_height"]
    for i, (delta, travel) in enumerate(motion["frames"]):
        world = {}
        for b in order:
            world[b.name] = delta.get(b.name, Quaternion()) @ rest[b.name]
            pb = arm.pose.bones[b.name]
            if b.parent:
                local_rest = rest[b.parent.name].inverted() @ rest[b.name]
                pb.rotation_quaternion = local_rest.inverted() @ (world[b.parent.name].inverted() @ world[b.name])
            else:
                pb.rotation_quaternion = rest[b.name].inverted() @ world[b.name]
                pb.location = rest[b.name].inverted() @ (travel * ratio)
                pb.keyframe_insert("location", frame=i + 1)
            pb.keyframe_insert("rotation_quaternion", frame=i + 1)
    action = arm.animation_data.action
    action.name = name
    track = arm.animation_data.nla_tracks.new()
    track.name = name
    track.strips.new(name, 1, action)
    arm.animation_data.action = None
    for pb in arm.pose.bones:
        pb.rotation_quaternion = Quaternion()
        pb.location = Vector()


def forget_motion(arm):
    """Drops the generated action so only what `bake` wrote is exported."""
    if arm.animation_data:
        arm.animation_data.action = None
        for t in list(arm.animation_data.nla_tracks):
            arm.animation_data.nla_tracks.remove(t)
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)
    # the last evaluated frame would otherwise stay behind as the pose (in the rigger's centimetres)
    for pb in arm.pose.bones:
        pb.rotation_mode = "QUATERNION"
        pb.rotation_quaternion = Quaternion()
        pb.location = Vector()
        pb.scale = Vector((1, 1, 1))


def apply_scale(arm, mesh):
    activate(mesh, arm)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)


def hollow(bm, high, rim=0.07):
    """The generator also made up what no picture showed: a body and trousers under a long coat, and a black lining
    just behind the cloth. In a walk they come through the coat, and they were nearly half of the soldier. Takes out
    every lining (dark, with the outside of the same cloth right behind it) and every face that sees no daylight from
    any side, but of those it keeps a strip behind each edge: `rim` is its width as a part of the height."""
    bm.faces.ensure_lookup_table()
    tree = BVHTree.FromBMesh(bm)
    golden = math.pi * (3 - math.sqrt(5))
    rays = []
    for i in range(90):
        z = 1 - 2 * (i + 0.5) / 90
        rays.append(Vector((math.sqrt(1 - z * z) * math.cos(golden * i), math.sqrt(1 - z * z) * math.sin(golden * i), z)))
    light = []
    for f in bm.faces:
        f.normal_update()
        at, out = f.calc_center_median() + f.normal * high * 0.0008, [d for d in rays if d.dot(f.normal) > 0.08]
        light.append(sum(tree.ray_cast(at, d)[0] is None for d in out) / max(1, len(out)))

    def lining(f):
        if light[f.index] > 0.45:
            return False
        _, normal, i, _ = tree.ray_cast(f.calc_center_median() - f.normal * high * 0.0008, -f.normal, high * 0.02)
        return i is not None and bm.faces[i].normal.dot(f.normal) < -0.3 and light[i] > light[f.index] + 0.12

    reach = [0.0 if lining(f) else rim * high if light[f.index] < 0.03 else None for f in bm.faces]
    far = {f: 0.0 for f in bm.faces if reach[f.index] is None}
    # from the edge of what is seen inward, along the surface
    todo = [(0.0, f.index) for f in far]
    heapq.heapify(todo)
    while todo:
        d, i = heapq.heappop(todo)
        f = bm.faces[i]
        if d > far[f]:
            continue
        for e in f.edges:
            for g in e.link_faces:
                further = d + (g.calc_center_median() - f.calc_center_median()).length
                if further < min(reach[g.index] or 0.0, far.get(g, 1e9)):
                    far[g] = further
                    heapq.heappush(todo, (further, g.index))
    inside = {f for f in bm.faces if f not in far}
    # and the scraps this leaves: small pieces that hang on nothing any more
    seen = set()
    for f in bm.faces:
        if f in seen or f in inside:
            continue
        piece, todo = {f}, [f]
        while todo:
            for e in todo.pop().edges:
                for g in e.link_faces:
                    if g not in piece and g not in inside:
                        piece.add(g)
                        todo.append(g)
        seen |= piece
        cut = any(g in inside for h in piece for e in h.edges for g in e.link_faces)
        if cut and len(piece) < 0.02 * len(bm.faces):
            inside |= piece
    print(f"HOLLOW {len(inside)} of {len(bm.faces)} faces", file=sys.stderr)
    bmesh.ops.delete(bm, geom=list(inside), context="FACES")


def mend(mesh, most=9, wide=0.045):
    """Closes the small holes that are left behind an ear or in a seam: the inside of a figure is dark in the game, so each
    of them was a black spot. A hole has at most `most` edges and is at most `wide` of the height across; the openings of
    clothes are bigger. A patch takes one spot of the texture, that of the middle one of its neighbours: spread out over
    several pieces of the texture it would show all that lies between them."""
    bm = bmesh.new()
    bm.from_mesh(mesh.data)
    uv = bm.loops.layers.uv.active
    zs = [v.co.z for v in bm.verts]
    high = max(zs) - min(zs)
    tree = mesh.data.materials[0].node_tree
    image = next(link.from_node.image for link in tree.links if link.to_socket.name == "Base Color" and link.from_node.type == "TEX_IMAGE")
    (w, h), depth = image.size, image.channels
    pixels = np.empty(w * h * depth, dtype=np.float32)
    image.pixels.foreach_get(pixels)

    def shade(at):
        i = (int(at.y % 1 * h) % h * w + int(at.x % 1 * w) % w) * depth
        return float(pixels[i:i + 3].sum())

    rim = {}
    for e in bm.edges:
        if e.is_boundary:
            for v in e.verts:
                rim.setdefault(v, []).append(e)
    seen, count = set(), 0
    for start in list(rim):
        if start in seen:
            continue
        ring, edges, todo = {start}, set(), [start]
        while todo:
            for e in rim[todo.pop()]:
                edges.add(e)
                for v in e.verts:
                    if v not in ring:
                        ring.add(v)
                        todo.append(v)
        seen |= ring
        size = max(max(v.co[k] for v in ring) - min(v.co[k] for v in ring) for k in range(3))
        if any(len(rim[v]) != 2 for v in ring) or len(edges) > most or size > wide * high:
            continue
        # the spots of the texture beside the hole, a little way into each neighbour
        beside = []
        for e in edges:
            f = e.link_faces[0]
            mid = sum((loop[uv].uv for loop in f.loops), Vector((0, 0))) / len(f.loops)
            beside.append(mid)
        beside.sort(key=shade)
        spot = beside[len(beside) // 2].copy()
        side = {e: next(loop.vert for loop in e.link_faces[0].loops if loop.edge == e) for e in edges}
        like = next(iter(edges)).link_faces[0].material_index
        faces = bmesh.ops.holes_fill(bm, edges=list(edges), sides=most)["faces"]
        for f in faces:
            # it has to run the other way along an edge than the face it meets there
            e = next(e for e in f.edges if e in side)
            if next(loop.vert for loop in f.loops if loop.edge == e) == side[e]:
                f.normal_flip()
        for f in bmesh.ops.triangulate(bm, faces=faces)["faces"] if faces else []:
            f.smooth, f.material_index = True, like
            for loop in f.loops:
                loop[uv].uv = spot
            count += 1
    bm.to_mesh(mesh.data)
    bm.free()
    mesh.data.update()
    print(f"MEND {count} triangles", file=sys.stderr)


def simplify(mesh, target):
    """Welds the split vertices, empties the clothes, decimates to about `target` triangles and closes the small holes."""
    bm = bmesh.new()
    bm.from_mesh(mesh.data)
    zs = [v.co.z for v in bm.verts]
    high = max(zs) - min(zs)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0004)
    hollow(bm, high)
    bm.to_mesh(mesh.data)
    bm.free()
    count = sum(len(p.vertices) - 2 for p in mesh.data.polygons)
    if count > target:
        mod = mesh.modifiers.new("Decimate", "DECIMATE")
        mod.ratio = target / count
        activate(mesh)
        while mesh.modifiers[0].name != "Decimate":
            bpy.ops.object.modifier_move_up(modifier="Decimate")
        bpy.ops.object.modifier_apply(modifier="Decimate")
    mend(mesh)
    for p in mesh.data.polygons:
        p.use_smooth = True
    for m in mesh.data.materials:
        bsdf = m.node_tree.nodes.get("Principled BSDF")
        if bsdf:
            bsdf.inputs["Roughness"].default_value = 0.92
            bsdf.inputs["Metallic"].default_value = 0.0
        m.use_backface_culling = False  # without its lining a coat shows its own inside


def tuck(mesh, thin=0.45, over=0.13, below=0.06):
    """Makes the thighs thinner under a long coat: in a stride they came through the cloth, which follows both legs a
    little. Over `over` metres, from `below` the hem, they go to `thin` of their width; what shows further down stays.
    Expects a figure in metres that stands on the origin."""
    bm = bmesh.new()
    bm.from_mesh(mesh.data)
    tree = BVHTree.FromBMesh(bm)
    # the legs are what you reach from the boots along the surface; the coat hangs loose from them
    high = max(v.co.z for v in bm.verts)
    far = {v: 0.0 for v in bm.verts if v.co.z < 0.22 * high}
    todo = [(0.0, v.index) for v in far]
    bm.verts.ensure_lookup_table()
    heapq.heapify(todo)
    while todo:
        d, i = heapq.heappop(todo)
        v = bm.verts[i]
        for e in v.link_edges:
            w = e.other_vert(v)
            further = d + e.calc_length()
            if further < min(0.3 * high, far.get(w, 1e9)):
                far[w] = further
                heapq.heappush(todo, (further, w.index))
    steps = 6
    moved = {}
    for sign in (1, -1):
        leg = [v for v in far if v.co.x * sign > 0 and v.co.z > 0.2 * high]
        for v in leg:
            ring = [w.co for w in leg if abs(w.co.z - v.co.z) < 0.035]
            mid = Vector(((min(c.x for c in ring) + max(c.x for c in ring)) / 2, (min(c.y for c in ring) + max(c.y for c in ring)) / 2, v.co.z))
            out = v.co - mid
            # is there cloth beside it, and how far does that hang down from here? (not towards the other leg)
            look = Vector((out.x if out.x * sign > 0 else 0.0, out.y, 0.0))
            look = look.normalized() if look.length > 0.02 else Vector((sign, 0, 0))
            deep = 0
            while deep <= steps and tree.ray_cast(v.co + look * 0.004 + Vector((0, 0, below - deep * over / steps)), look, 0.3)[0]:
                deep += 1
            t = deep / (steps + 1)
            moved[v] = mid + out * (1 - (1 - thin) * t * t * (3 - 2 * t))
    for v, to in moved.items():
        v.co = to
    bm.to_mesh(mesh.data)
    bm.free()
    mesh.data.update()
    print(f"TUCK {len(moved)} vertices", file=sys.stderr)


def legs(mesh, arm, sides=7):
    """Under a skirt the generator let the legs stop just above the hem: in a run they came loose from the body.
    Adds what is missing, from there up to the hip, moving with the thigh; standing still the skirt hides it."""
    bm = bmesh.new()
    bm.from_mesh(mesh.data)
    uv, skin = bm.loops.layers.uv.active, bm.verts.layers.deform.active
    group = {g.name: g.index for g in mesh.vertex_groups}
    parts, seen = [], set()
    for v in bm.verts:
        if v in seen:
            continue
        part, todo = [v], [v]
        seen.add(v)
        while todo:
            at = todo.pop()
            for w in (e.other_vert(at) for e in at.link_edges):
                if w not in seen:
                    seen.add(w)
                    part.append(w)
                    todo.append(w)
        parts.append(part)
    for part in parts:
        side = "Left" if sum(v.co.x for v in part) > 0 else "Right"
        hip, knee = (arm.data.bones[f"{side}{b}"].head_local for b in ("UpLeg", "Leg"))
        top = max(v.co.z for v in part)
        if top > knee.z + 0.05 or min(v.co.z for v in part) > 0.05:
            continue  # not a loose leg
        end = [v for v in part if top - 0.09 < v.co.z < top - 0.02]
        mid = sum((v.co for v in end), Vector()) / len(end)
        wide = sum(math.hypot(v.co.x - mid.x, v.co.y - mid.y) for v in end) / len(end)
        cloth = next(loop[uv].uv.copy() for v in end for loop in v.link_loops)
        rings = []
        for t in (0.0, 0.3, 0.6, 1.0):
            z = (top - 0.05) * (1 - t) + (hip.z - 0.03) * t
            thigh = min(1.0, max(0.0, (z - knee.z + 0.07) / 0.14))
            ring = []
            for i in range(sides):
                a = 2 * math.pi * i / sides
                r = wide * (1 - 0.25 * t)
                v = bm.verts.new((mid.x * (1 - t) + hip.x * t + r * math.cos(a), mid.y + r * math.sin(a), z))
                v[skin][group[f"{side}UpLeg"]] = thigh
                v[skin][group[f"{side}Leg"]] = 1 - thigh
                ring.append(v)
            rings.append(ring)
        for lower, upper in zip(rings, rings[1:]):
            for i in range(sides):
                j = (i + 1) % sides
                for corner in ((lower[i], lower[j], upper[j]), (lower[i], upper[j], upper[i])):
                    f = bm.faces.new(corner)
                    f.smooth = True
                    f.material_index = part[0].link_faces[0].material_index
                    for loop in f.loops:
                        loop[uv].uv = cloth
        print(f"LEGS {side} from {top:.2f} up", file=sys.stderr)
    bm.to_mesh(mesh.data)
    bm.free()
    mesh.data.update()


def hands(mesh):
    """Half-width at the hands and their height: the vertices furthest from the body axis."""
    pts = [mesh.matrix_world @ v.co for v in mesh.data.vertices]
    reach = max(abs(p.x) for p in pts)
    tips = [p for p in pts if abs(p.x) > reach * 0.93]
    return reach, sum(p.z for p in tips) / len(tips)


def dress(mesh, arm, donor):
    """Fits an unrigged mesh to the donor's skeleton: stands it on the origin at the donor's
    height, lines the hands up, and copies the skin weights from the donor's mesh."""
    pts = [v.co.copy() for v in mesh.data.vertices]
    lo = min(p.z for p in pts)
    height = max(p.z for p in pts) - lo
    d_pts = [donor.matrix_world @ v.co for v in donor.data.vertices]
    d_height = max(p.z for p in d_pts)
    s = d_height / height
    for v in mesh.data.vertices:
        v.co = Vector((v.co.x * s, v.co.y * s, (v.co.z - lo) * s))
    reach, hand_z = hands(mesh)
    d_reach, d_hand_z = hands(donor)
    # same floor and same hand height: stretch below and above the hands separately
    top = max(v.co.z for v in mesh.data.vertices)
    d_torso = [p.y for p in d_pts if 0.55 * d_height < p.z < 0.75 * d_height]
    torso = [v.co.y for v in mesh.data.vertices if 0.55 * d_height < v.co.z < 0.75 * d_height]
    shift = sum(d_torso) / len(d_torso) - sum(torso) / len(torso)
    for v in mesh.data.vertices:
        z = v.co.z
        z = z * d_hand_z / hand_z if z < hand_z else d_hand_z + (z - hand_z) * (d_height - d_hand_z) / (top - hand_z)
        v.co = Vector((v.co.x * d_reach / reach, v.co.y + shift, z))
    print(f"FIT scale {s:.3f} reach {reach:.3f}->{d_reach:.3f} hand z {hand_z:.3f}->{d_hand_z:.3f}", file=sys.stderr)

    arm.data.pose_position = "REST"
    bpy.context.view_layer.update()
    for g in donor.vertex_groups:
        mesh.vertex_groups.new(name=g.name)
    mod = mesh.modifiers.new("Weights", "DATA_TRANSFER")
    mod.object = donor
    mod.use_vert_data = True
    mod.data_types_verts = {"VGROUP_WEIGHTS"}
    mod.vert_mapping = "POLYINTERP_NEAREST"
    mod.layers_vgroup_select_src = "ALL"
    mod.layers_vgroup_select_dst = "NAME"
    activate(mesh)
    bpy.ops.object.modifier_apply(modifier="Weights")
    bpy.ops.object.mode_set(mode="WEIGHT_PAINT")
    bpy.ops.object.vertex_group_smooth(group_select_mode="ALL", factor=0.5, repeat=2)
    bpy.ops.object.vertex_group_limit_total(group_select_mode="ALL", limit=4)
    bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    arm.data.pose_position = "POSE"
    mesh.parent = arm
    skin = mesh.modifiers.new("Armature", "ARMATURE")
    skin.object = arm


def export(name, objs, animations):
    os.makedirs(MODELS, exist_ok=True)
    path = os.path.join(MODELS, f"{name}.glb")
    activate(*objs)
    bpy.ops.export_scene.gltf(
        filepath=path, export_format="GLB", use_selection=True, export_yup=True, export_cameras=False, export_lights=False,
        export_animations=animations, export_animation_mode="NLA_TRACKS", export_force_sampling=True, export_frame_step=1,
        export_optimize_animation_size=False, export_skins=True, export_influence_nb=4, export_image_format="AUTO",
        export_def_bones=False, export_rest_position_armature=True,
    )
    print(f"ASSET {name}: {triangles()} triangles, {os.path.getsize(path) / 1024:.1f} KB", file=sys.stderr)


def shot(name, arm=None, clip=None, frame=1):
    """Preview render; with `clip`, in the middle of that motion."""
    if arm and clip:
        arm.animation_data.action = bpy.data.actions[clip]
        bpy.context.scene.frame_set(frame)
    preview(name, view=(0.75, -1.2, 0.3))


def rigged(name, file, target, clip):
    """A character that came with its own skeleton and one clip."""
    reset()
    arm, mesh = load(file)
    motion = capture(arm)
    forget_motion(arm)
    apply_scale(arm, mesh)
    simplify(mesh, target)
    arm.name, mesh.name = name.capitalize(), f"{name.capitalize()}Mesh"
    return arm, mesh, {clip: motion}


def borrowed(name, file, target, height, donor_file="soldaat_rig.glb"):
    """A character without a skeleton of its own: wears the donor's."""
    reset()
    arm, donor = load(donor_file)
    forget_motion(arm)
    apply_scale(arm, donor)
    _, mesh = load(file)
    simplify(mesh, target)
    dress(mesh, arm, donor)
    donor_height = max((donor.matrix_world @ v.co).z for v in donor.data.vertices)
    bpy.data.objects.remove(donor)
    arm.scale = (height / donor_height,) * 3
    arm.name, mesh.name = name.capitalize(), f"{name.capitalize()}Mesh"
    return arm, mesh
