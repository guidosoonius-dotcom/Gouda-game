"""
The melody under Oosthaven 31 (chapter 3): an original wordless melody (a nigun) in the Ahava Rabbah
prayer mode on D (D Eb F# G A Bb C), slow, for solo piano. Written out here as MIDI so Suno plays this
melody instead of inventing one. Run: python3 assets/music/nigun.py -> assets/music/nigun.mid
"""
import struct, pathlib

TPB = 480  # ticks per quarter
N = dict(A2=45, D2=38, G2=43, C3=48, Eb3=51, D3=50, A3=57, Bb2=46, G3=55, D4=62, Eb4=63, F4=65, Fs4=66, G4=67, A4=69, Bb4=70, C5=72, D5=74, Eb5=75)

# (note, beats) per bar, 4/4 at 60 bpm; four phrases: low and searching, again a little higher, the peak, home
MELODY = [
    [("A3", 1), ("D4", 1), ("Eb4", 1), ("Fs4", 1)],
    [("G4", 1.5), ("Fs4", .5), ("Eb4", 1), ("D4", 1)],
    [("Eb4", 1), ("Fs4", 1), ("G4", .5), ("A4", .5), ("G4", .5), ("Fs4", .5)],
    [("Eb4", 1), ("D4", 3)],
    [("A3", 1), ("D4", 1), ("Eb4", 1), ("Fs4", 1)],
    [("A4", 1.5), ("G4", .5), ("Fs4", 1), ("G4", 1)],
    [("A4", 1), ("Bb4", 1), ("A4", .5), ("G4", .5), ("Fs4", 1)],
    [("G4", 1), ("Fs4", .5), ("Eb4", .5), ("D4", 2)],
    [("D5", 2), ("C5", 1), ("Bb4", 1)],
    [("A4", 1), ("Bb4", 1), ("C5", 1), ("D5", 1)],
    [("Eb5", 1.5), ("D5", .5), ("C5", 1), ("Bb4", 1)],
    [("A4", 2), ("Bb4", .5), ("A4", .5), ("G4", 1)],
    [("Fs4", 1), ("G4", 1), ("A4", 1), ("D5", 1)],
    [("C5", 1.5), ("Bb4", .5), ("A4", 1), ("G4", 1)],
    [("Fs4", 1), ("G4", .5), ("Fs4", .5), ("Eb4", 1), ("Fs4", 1)],
    [("D4", 4)],
]
# left hand: one open chord per bar (D, G minor, C minor, Eb: the chords of the mode)
CHORDS = {"D": ["D2", "A2", "D3"], "Gm": ["G2", "D3", "Bb2"], "Cm": ["C3", "G3", "Eb3"], "Eb": ["Eb3", "Bb2", "G3"]}
HARMONY = ["D", "Gm", "D", "D", "D", "D", "Gm", "D", "Gm", "Cm", "Eb", "D", "D", "Cm", "D", "D"]

def vlq(n):
    out = [n & 0x7F]
    n >>= 7
    while n:
        out.insert(0, (n & 0x7F) | 0x80)
        n >>= 7
    return bytes(out)

def track(events):
    """events: (tick, bytes) absolute; returns an MTrk chunk."""
    events.sort(key=lambda e: (e[0], e[1][0] & 0xF0 == 0x90))
    data, last = b"", 0
    for t, msg in events:
        data += vlq(t - last) + msg
        last = t
    data += b"\x00\xff\x2f\x00"
    return b"MTrk" + struct.pack(">I", len(data)) + data

def notes(seq, ch, vel):
    ev, t = [], 0
    for name, beats in seq:
        d = int(beats * TPB)
        ev += [(t, bytes([0x90 | ch, N[name], vel])), (t + d - 10, bytes([0x80 | ch, N[name], 0]))]
        t += d
    return ev

meta = [(0, b"\xff\x51\x03" + (1_000_000).to_bytes(3, "big")), (0, b"\xff\x58\x04\x04\x02\x18\x08")]
right = notes([n for bar in MELODY for n in bar], 0, 64)
left = []
for i, c in enumerate(HARMONY):
    for name in CHORDS[c]:
        left += [(i * 4 * TPB, bytes([0x90, N[name], 40])), (i * 4 * TPB + 4 * TPB - 10, bytes([0x80, N[name], 0]))]
head = b"MThd" + struct.pack(">IHHH", 6, 1, 2, TPB)
out = pathlib.Path(__file__).with_suffix(".mid")
out.write_bytes(head + track(meta + right) + track(left))
print(out, out.stat().st_size, "bytes,", sum(b for bar in MELODY for _, b in bar), "beats")
