"""Sluisdeur: a pair of wooden mitre gates across X (10.4 m), z from -1 to 2, with white balance beams, a
gangboard with a hand rail and stone lock heads. The mitre points toward +Y (game -Z, the river side), so
high water on the river presses the gates shut. `LeafL` and `LeafR` have their origin at the heel post and
turn about the vertical axis; `Heads` stands still. Origin at canal centre, water level."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from _lib import Builder, export, preview, reset

SPAN, LOW, HIGH, MITRE = 10.4, -1.0, 2.0, 0.3
HALF = SPAN / 2
LEAF = HALF / math.cos(MITRE)
TAIL = 3.4                                      # how far the beam sticks out over the lock head
BOARDS = 11

reset()


def leaf(name, s):
    """One gate. `u` runs from the heel post to the tip, `v` across the gate (+ is the river side)."""
    b = Builder(name)
    ux, uy = -s * math.cos(MITRE), math.sin(MITRE)
    vx, vy = s * math.sin(MITRE), math.cos(MITRE)
    turn = -s * MITRE

    def put(size, u, v, z, mat, tilt=0.0):
        """A beam of (along, across, up) with its middle at u, v, z; `tilt` lifts its far end."""
        b.box(size, (ux * u + vx * v, uy * u + vy * v, z), mat, rot=(0, s * tilt, turn))

    # the frame: heel post, mitre post, four rails
    put((0.34, 0.34, HIGH - LOW), 0.05, 0, (HIGH + LOW) / 2, "Wood")
    put((0.26, 0.32, HIGH - LOW - 0.04), LEAF - 0.15, 0, (HIGH + LOW) / 2, "Wood")
    for z in (LOW + 0.12, 0.28, 1.06, HIGH - 0.13):
        put((LEAF - 0.4, 0.26, 0.22), LEAF / 2 - 0.02, 0.02, z, "Wood")
    # the boards on the town side, never quite the same length
    w = (LEAF - 0.44) / BOARDS
    for i in range(BOARDS):
        top = HIGH - 0.27 - 0.03 * ((i * 7) % 3)
        put((w - 0.018, 0.07, top - LOW), 0.22 + w * (i + 0.5), -0.15, (top + LOW) / 2, "WoodDark")
    put((LEAF - 0.4, 0.05, HIGH - LOW - 0.3), LEAF / 2 - 0.02, -0.1, (HIGH + LOW) / 2 - 0.13, "WoodDark")   # no light between them
    # iron: straps from the heel post, and a brace that keeps the tip from sagging
    for z in (0.28, 1.06, HIGH - 0.13):
        put((1.25, 0.03, 0.09), 0.62, -0.195, z, "Metal")
    put((math.hypot(LEAF - 0.5, 1.5), 0.03, 0.08), LEAF / 2, -0.21, 0.98, "Metal", tilt=-math.atan2(1.5, LEAF - 0.5))
    # the balance beam lies on top and sticks out over the lock head
    put((LEAF + TAIL, 0.34, 0.34), (LEAF - TAIL) / 2, 0.02, HIGH + 0.18, "WoodWhite")
    # gangboard on the river side, with a hand rail
    put((LEAF - 0.3, 0.42, 0.05), LEAF / 2, 0.4, HIGH - 0.02, "Wood")
    for i in range(4):
        put((0.05, 0.05, 0.95), 0.35 + i * (LEAF - 0.7) / 3, 0.58, HIGH + 0.46, "WoodWhite")
    put((LEAF - 0.5, 0.06, 0.06), LEAF / 2, 0.58, HIGH + 0.94, "WoodWhite")
    # the rack of the small sluice in the gate
    put((0.07, 0.05, 1.1), LEAF * 0.55, 0.22, HIGH + 0.42, "Metal")
    put((0.3, 0.12, 0.16), LEAF * 0.55, 0.2, HIGH + 0.42, "Metal")
    obj = b.build(bevel=0.02)
    obj.location = (s * HALF, 0, 0)


leaf("LeafL", -1)
leaf("LeafR", 1)

heads = Builder("Heads")
for s in (-1, 1):
    # stone lock head with coping, and the quoin the heel post turns in
    heads.box((2.4, 5.0, HIGH - LOW - 0.6), (s * (HALF + 1.2), 0.6, (HIGH - 0.6 + LOW) / 2), "Stone")
    heads.box((2.6, 5.2, 0.2), (s * (HALF + 1.2), 0.6, HIGH - 0.5), "Cobble")
    heads.box((0.5, 0.9, 0.5), (s * (HALF + 0.36), 0.35, HIGH - 0.17), "Stone")
heads.build(bevel=0.03)
export("sluisdeur")
preview("sluisdeur", view=(0.5, -1.3, 0.9))
