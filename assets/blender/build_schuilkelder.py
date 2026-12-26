"""Schuilkelder: a brick building with the way down to its cellar. Front on x = 0 facing -X, 7 m wide,
origin on the ground in the middle of the front.

The doorway is real: a landing at the height of the pavement and stairs down (18 up, 25 along), so people
can be seen going in (`bike/door.ts` has the same numbers). `DoorL` and `DoorR` are the leaves, hinged on
the jambs; they are modelled shut and open toward the street. The panes are taped against flying glass."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset
from _gevel import WALL, front_wall, opening, window

W, H, DEPTH = 7.0, 7.4, 8.0
PAVE = 0.14                      # the pavement
DOOR_W, DOOR_H = 1.36, 2.3       # the opening
IN = DOOR_W / 2 + 0.06           # the walls of the stairwell
LANDING, RUN, RISE, STEPS = 0.7, 0.25, 0.18, 12
FOOT = LANDING + RUN * STEPS     # the bottom of the stairs
DEEP = PAVE - RISE * STEPS
BACK = FOOT + 1.5

reset()
b = Builder("Schuilkelder")
top = PAVE + DOOR_H
# the house itself, with the stairwell left open
side = (W / 2) - IN
gap = 0.04                       # behind the plaster
for s in (-1, 1):
    b.box((DEPTH - WALL, side - gap, H), ((DEPTH + WALL) / 2, s * (IN + gap + (side - gap) / 2), H / 2), "Brick")
b.box((DEPTH - WALL, (IN + gap) * 2, H - top - 0.24), ((DEPTH + WALL) / 2, 0, (H + top + 0.24) / 2), "Brick")
b.box((DEPTH + 0.4, W + 0.3, 0.26), (DEPTH / 2, 0, H + 0.13), "Stone")
b.box((0.14, W + 0.1, 0.16), (-0.05, 0, H - 0.35), "Stone")

# the way down: plastered walls, a ceiling that follows the stairs, steps, and the wall of the cellar
for s in (-1, 1):
    y = s * IN
    b.quad([(WALL, y, PAVE), (WALL, y, top + 0.2), (LANDING, y, top + 0.2), (LANDING, y, PAVE)], "Stucco", (0, -s, 0))
    b.quad([(LANDING, y, DEEP), (LANDING, y, top + 0.2), (BACK, y, top + 0.2), (BACK, y, DEEP)], "Stucco", (0, -s, 0))
    b.box((FOOT - 0.4, 0.05, 0.05), ((FOOT + 0.4) / 2 + 0.25, s * (IN - 0.07), PAVE + 0.95 - (FOOT - 0.5) / 2 * RISE / RUN), "WoodDark", rot=(0, 0.624, 0))
low = LANDING + 0.55
b.quad([(WALL, -IN, top + 0.19), (WALL, IN, top + 0.19), (low, IN, top + 0.19), (low, -IN, top + 0.19)], "Stucco", (0, 0, -1))
b.quad([(low, -IN, top + 0.19), (low, IN, top + 0.19), (BACK, IN, top + 0.19 - (BACK - low) * RISE / RUN), (BACK, -IN, top + 0.19 - (BACK - low) * RISE / RUN)], "Stucco", (-1, 0, -1))
b.quad([(BACK, -IN, DEEP), (BACK, -IN, top), (BACK, IN, top), (BACK, IN, DEEP)], "Stucco", (-1, 0, 0))
b.quad([(-0.1, -IN, PAVE), (LANDING, -IN, PAVE), (LANDING, IN, PAVE), (-0.1, IN, PAVE)], "Stone", (0, 0, 1))
for i in range(STEPS):
    x0, z0 = LANDING + i * RUN, PAVE - i * RISE
    b.quad([(x0, -IN, z0), (x0, IN, z0), (x0, IN, z0 - RISE), (x0, -IN, z0 - RISE)], "Stone", (1, 0, 0))
    b.quad([(x0, -IN, z0 - RISE), (x0, IN, z0 - RISE), (x0 + RUN, IN, z0 - RISE), (x0 + RUN, -IN, z0 - RISE)], "Stone", (0, 0, 1))
b.quad([(FOOT, -IN, DEEP), (FOOT, IN, DEEP), (BACK, IN, DEEP), (BACK, -IN, DEEP)], "Stone", (0, 0, 1))
b.box((0.2, 0.2, 0.09), (LANDING - 0.05, 0, top + 0.14), "Metal")               # the lamp over the landing
b.cyl(0.075, 0.05, 0.1, (LANDING - 0.05, 0, top + 0.05), "Lamp", segs=8)

# the front: hardstone around the door, a plinth, windows with paper strips
holes = [(0, PAVE + DOOR_H / 2 - PAVE / 2, DOOR_W, DOOR_H + PAVE)]
for s in (-1, 1):
    b.box((0.16, 0.2, DOOR_H + PAVE), (-0.03, s * (DOOR_W / 2 + 0.1), (DOOR_H + PAVE) / 2), "Stone")
    b.box((0.1, side - 0.14, 0.5), (-0.03, s * (IN + 0.14 + (side - 0.14) / 2), 0.25), "Stone")
b.box((0.2, DOOR_W + 0.64, 0.26), (-0.05, 0, top + 0.13), "Stone")
tape = lambda y, z, w, h: [b.box((0.012, 0.05, (w * w + h * h) ** 0.5 * 0.9), (0.03, y, z), "Relief", rot=(s * 0.53 * (w / 0.86) / (h / 1.5), 0, 0)) for s in (-1, 1)]
for y in (-2.35, 2.35):
    holes.append((y, 1.95, *opening(1.0, 1.7)))
    window(b, y, 1.95, w=1.0, h=1.7)
    tape(y, 1.95, 1.0, 1.7)
for y in (-2.35, 0, 2.35):
    holes.append((y, 5.35, *opening(0.95, 1.7)))
    window(b, y, 5.35, w=0.95, h=1.7)
    tape(y, 5.35, 0.95, 1.7)
front_wall(b, W, H, holes, "Brick")
b.box((0.04, 0.04, H), (-0.12, W / 2 - 0.12, H / 2), "Metal")
# the board (the game paints the word on it) and an arrow that points down at the door
b.box((0.06, 3.4, 0.7), (-0.05, 0, 3.55), "WoodWhite")
b.box((0.03, 0.12, 0.2), (-0.04, 0, 3.08), "WoodWhite")
b.quad([(-0.056, -0.2, 2.99), (-0.056, 0.2, 2.99), (-0.056, 0, 2.76)], "WoodWhite", (-1, 0, 0))
house = b.build()

# the leaves: upright boards, two rails and a brace, a white edge for whoever has to find it in the dark
LEAF = DOOR_W / 2 - 0.012
for name, s in (("DoorL", 1), ("DoorR", -1)):
    d = Builder(name)
    mid = -s * LEAF / 2
    d.box((0.05, LEAF, DOOR_H - 0.03), (0, mid, DOOR_H / 2), "Shutter")
    for face in (-1, 1):
        for z in (0.3, DOOR_H - 0.35):
            d.box((0.03, LEAF - 0.06, 0.13), (face * 0.038, mid, z), "Shutter")
        d.box((0.026, 0.1, 1.72), (face * 0.036, mid, DOOR_H / 2 - 0.02), "Shutter", rot=(s * 0.33, 0, 0))
        d.box((0.006, 0.05, DOOR_H - 0.05), (face * 0.029, -s * (LEAF - 0.03), DOOR_H / 2), "WoodWhite")
    d.box((0.1, 0.03, 0.12), (-0.07, -s * (LEAF - 0.12), 1.08), "Metal")
    leaf = d.build()
    leaf.location = (0.03, s * DOOR_W / 2, PAVE + 0.01)
export("schuilkelder")
for name, a in (("DoorL", -1.75), ("DoorR", 1.75)):
    import bpy
    bpy.data.objects[name].rotation_euler[2] = a
preview("schuilkelder", view=(-1.0, -0.55, 0.22))
