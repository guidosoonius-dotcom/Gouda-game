"""Boom: quay-side lime tree in autumn, about 7.5 m. Origin at the foot of the trunk.

A real branching skeleton (trunk, four limbs, twigs) and a crown of leaf cards: square quads that
the game textures with `public/img/kit/leaves.webp` (a 2x2 atlas of autumn lime sprigs, cut out
with alpha), lit as one round crown. Gaps between the clumps show the branches."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset
from mathutils import Vector  # after _lib, which imports bpy first

reset()
rnd = random.Random(7)
b = Builder("Boom")
CROWN = Vector((0, 0, 5.3))


def limb(start, direction, length, r0, r1, segs=6):
    """A branch as a tapered cylinder from `start` along `direction`; returns its tip."""
    d = Vector(direction).normalized()
    mid = Vector(start) + d * (length / 2)
    rot = Vector((0, 0, 1)).rotation_difference(d).to_euler()
    b.cyl(r0, r1, length, mid, "Bark", segs=segs, rot=rot)
    return Vector(start) + d * length


# the crown: a heap of balls (x, y, z, radius), in units of 2.75 m around its centre
R = 2.75
BALLS = [(0, 0, 0.05, 0.74), (0.5, -0.14, -0.12, 0.5), (-0.42, -0.36, -0.08, 0.52), (-0.2, 0.5, -0.16, 0.5),
         (0.3, 0.3, 0.34, 0.46), (-0.3, -0.06, 0.42, 0.45), (0.12, -0.16, 0.58, 0.4), (0.22, -0.52, -0.2, 0.42)]


def crown(cards):
    """Sprigs lying like roof tiles over the balls, loose and untidy, with open spots here and there."""
    made = tries = 0
    while made < cards and tries < 20000:
        tries += 1
        bx, by, bz, br = BALLS[tries % len(BALLS)]
        c = Vector((rnd.random() - 0.5, rnd.random() - 0.5, rnd.random() - 0.46)).normalized()
        m = c * br * (0.62 + 0.46 * math.sqrt(rnd.random()) + (0.14 if rnd.random() < 0.1 else 0)) + Vector((bx, by, bz))
        if any((m - Vector(q[:3])).length < q[3] * 0.58 for q in BALLS):
            continue  # nobody sees the ones deep inside
        if math.sin(m.x * 7.9 + 1.7) * math.sin(m.z * 9.3 + 0.6) + math.sin(m.y * 8.3 + 2.9 + m.x * 3) * 0.55 > 0.55 + rnd.random() * 0.25:
            continue
        out = (c + Vector((rnd.random() - 0.5, rnd.random() - 0.5, rnd.random() - 0.5)) * 1.5).normalized()
        b.card(CROWN + m * R, 0.86 + rnd.random() * 0.4, out, rnd.random() * math.tau, rnd.randrange(4), "Leaf")
        made += 1


# trunk with a slight lean, and a root flare
top = limb((0, 0, 0), (0.04, 0.02, 1), 2.9, 0.25, 0.17, segs=9)
b.cyl(0.36, 0.25, 0.35, (0, 0, 0.17), "Bark", segs=9)
tips = []
for i in range(4):
    a = i * math.tau / 4 + 0.5 + rnd.random() * 0.4
    out = Vector((math.cos(a), math.sin(a), 0))
    t = limb(top, out * 0.75 + Vector((0, 0, 1)), 2.5 + rnd.random() * 0.5, 0.13, 0.07)
    tips.append(t)
    for k in (-1, 1):
        side = Vector((math.cos(a + k * 0.9), math.sin(a + k * 0.9), 0))
        start = top + (t - top) * (0.55 + 0.15 * k)
        tips.append(limb(start, side * 0.8 + Vector((0, 0, 0.7)), 1.4 + rnd.random() * 0.5, 0.06, 0.025, segs=5))
tips.append(limb(top, (0.1, -0.05, 1), 2.6, 0.12, 0.05))
crown(400)
b.build(smooth=True)
export("boom")
preview("boom")
