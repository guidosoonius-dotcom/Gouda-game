"""Drukkerij: the two ways into Hendrik's print shop at the end of Over de daken.

- `Dakraam` and `Klep`: a skylight in a pitched roof. Built flat: X across, Y up the slope, Z out of the
  roof; origin on the tiles, in the middle. `Klep` is the cast-iron casement, hinged at its upper edge and
  modelled shut. The game puts the pane in it, with the shop behind (`rooftop/PrintShop.tsx`).
- `Achterdeur` and `Blad`: the back door in the alley, on the plane x = 0 facing -X, origin on the ground
  under the middle of the door. `Blad` is the leaf: it shakes when somebody bangs on it.
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset

W, L = 1.36, 1.66          # the curb, outside
T, H = 0.1, 0.22           # its walls, and how far it stands out of the tiles

reset()
b = Builder("Dakraam")
b.box((W + 0.26, L + 0.34, 0.024), (0, -0.05, 0.034), "Lead")                  # lead dressed over the tiles
for s in (-1, 1):
    b.box((T, L, H + 0.02), (s * (W - T) / 2, 0, H / 2), "WoodDark")
    b.box((W - 2 * T, T, H + 0.02), (0, s * (L - T) / 2, H / 2), "WoodDark")
    b.box((0.05, L + 0.04, 0.05), (s * (W / 2 + 0.02), 0, 0.06), "Lead")       # turned up against the curb
# the dark below: whoever climbs in is gone from here on
b.quad([(-W / 2, -L / 2, H - 0.02), (W / 2, -L / 2, H - 0.02), (W / 2, L / 2, H - 0.02), (-W / 2, L / 2, H - 0.02)], "Soot", (0, 0, 1))
b.build()

KW, KL, F = W + 0.05, L + 0.05, 0.1
k = Builder("Klep")
for s in (-1, 1):
    k.box((F, KL, 0.06), (s * (KW - F) / 2, -KL / 2, 0.03), "Metal")
for y in (-F / 2, -KL + F / 2):
    k.box((KW - 2 * F, F, 0.06), (0, y, 0.03), "Metal")
k.box((0.034, KL - 2 * F, 0.055), (0, -KL / 2, 0.03), "Metal")                 # one bar down the middle
k.box((0.24, 0.035, 0.03), (0, -KL + 0.02, 0.085), "Metal")                    # the grip
for s in (-1, 1):
    k.box((0.03, 0.035, 0.03), (s * 0.105, -KL + 0.02, 0.065), "Metal")
    k.cyl(0.035, 0.035, 0.16, (s * 0.42, -0.01, 0.03), "Metal", segs=8, rot=(0, 1.5708, 0))  # hinges
klep = k.build(bevel=0.008)
klep.location = (0, L / 2 + 0.025, H)

DW, DH, STEP = 0.94, 2.12, 0.15   # the leaf, its top above the ground, the step under it
JAMB, FAN = 0.13, 0.36
top = DH + 0.08 + FAN
d = Builder("Achterdeur")
for s in (-1, 1):
    d.box((0.15, JAMB, top), (-0.075, s * (DW + JAMB) / 2, top / 2), "WoodDark")
d.box((0.15, DW, 0.08), (-0.075, 0, DH + 0.04), "WoodDark")
d.box((0.04, DW, FAN), (-0.05, 0, DH + 0.08 + FAN / 2), "WindowDark")          # the light over the door, papered
d.box((0.035, 0.035, FAN), (-0.085, 0, DH + 0.08 + FAN / 2), "WoodDark")
d.box((0.19, DW + 2 * JAMB + 0.16, 0.17), (-0.095, 0, top + 0.085), "Stone")
d.box((0.36, DW + 2 * JAMB + 0.1, STEP), (-0.18, 0, STEP / 2), "Stone")
d.quad([(-0.012, -DW / 2, STEP), (-0.012, DW / 2, STEP), (-0.012, DW / 2, DH), (-0.012, -DW / 2, DH)], "Soot", (-1, 0, 0))
d.build()

f = Builder("Blad")            # hinged at y = 0, the leaf runs to -Y
n = 5
for i in range(n):
    w = DW / n
    f.box((0.045, w - 0.009, DH - STEP - 0.035), (0, -(i + 0.5) * w, (DH - STEP) / 2 + 0.006), "Shutter")
for z in (0.24, 1.02, DH - STEP - 0.2):
    f.box((0.012, DW * 0.82, 0.055), (-0.028, -DW * 0.42, z), "Metal")          # strap hinges
f.box((0.018, 0.09, 0.2), (-0.03, -DW + 0.12, 0.9), "Metal")
f.box((0.07, 0.03, 0.03), (-0.065, -DW + 0.12, 0.93), "Metal")
f.box((0.03, 0.14, 0.03), (-0.1, -DW + 0.17, 0.93), "Metal")
blad = f.build(bevel=0.006)
blad.location = (-0.045, DW / 2, STEP)
export("drukkerij")

# for the picture only: the skylight beside the door, tilted as on the roof, half open
import bpy
from mathutils import Matrix
klep.rotation_euler[0] = -0.7
tilt = Matrix.Translation((-1.4, -1.9, 0.6)) @ Matrix.Rotation(0.57, 4, "X")
bpy.context.view_layer.update()
for o in (bpy.data.objects["Dakraam"], klep):
    o.matrix_world = tilt @ o.matrix_world
preview("drukkerij", view=(-1.0, -0.8, 0.55))
