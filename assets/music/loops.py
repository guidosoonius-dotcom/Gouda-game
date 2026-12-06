"""Find seamless loop points in the game's music.

For every track in public/audio, look for two moments `start` < `end` whose surroundings sound
alike (harmony and spectrum over a few seconds on both sides). The player plays from 0, and at
`end` crossfades back to `start`, so the loop is as long as possible and the jump is not heard.

Usage: python3 assets/music/loops.py  (needs ffmpeg and numpy)
Prints the loop points as TypeScript for src/data/music.ts.
"""

import json
import subprocess
import sys

import numpy as np

SR = 11025
HOP = 1024  # ~93 ms
WIN = 4096
SIDE = 3.0  # seconds compared on each side of a candidate point
STEP = 3  # candidate points every STEP frames (~0.28 s)
MIN_LOOP = 55.0
TAIL = 10.0  # keep clear of the ending (fade-out, final chord)

TRACKS = ["kaart", "proloog", "sintjan", "daken", "oosthaven", "nachtvaart", "vluchtspoor", "epiloog"]


def decode(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32)


def features(x):
    n = 1 + (len(x) - WIN) // HOP
    idx = np.arange(WIN)[None, :] + HOP * np.arange(n)[:, None]
    frames = x[idx] * np.hanning(WIN)[None, :]
    mag = np.abs(np.fft.rfft(frames, axis=1))
    freqs = np.fft.rfftfreq(WIN, 1 / SR)
    # chroma: fold 60 Hz .. 4 kHz onto 12 pitch classes
    band = (freqs > 60) & (freqs < 4000)
    pitch = np.round(12 * np.log2(freqs[band] / 440.0)).astype(int) % 12
    chroma = np.zeros((n, 12))
    for p in range(12):
        chroma[:, p] = mag[:, band][:, pitch == p].sum(axis=1)
    chroma /= chroma.sum(axis=1, keepdims=True) + 1e-9
    # coarse spectrum: 16 log-spaced bands, log energy
    edges = np.geomspace(50, SR / 2 - 1, 17)
    spec = np.stack([mag[:, (freqs >= lo) & (freqs < hi)].sum(axis=1) for lo, hi in zip(edges[:-1], edges[1:])], axis=1)
    spec = np.log1p(spec)
    spec = (spec - spec.mean()) / (spec.std() + 1e-9)
    loud = np.log1p((frames ** 2).mean(axis=1))[:, None]
    return np.hstack([chroma * 4, spec * 0.5, loud * 2])


def find_loop(path):
    x = decode(path)
    f = features(x)
    fps = SR / HOP
    side = int(SIDE * fps)
    dur = len(x) / SR
    cands = np.arange(side, len(f) - side - int(TAIL * fps), STEP)
    win = np.stack([f[c - side:c + side].ravel() for c in cands])
    win = win - win.mean(axis=1, keepdims=True)
    win /= np.linalg.norm(win, axis=1, keepdims=True) + 1e-9
    sim = win @ win.T
    t = cands / fps
    ok = (t[None, :] - t[:, None]) >= MIN_LOOP  # row = start, column = end
    ok &= (t[:, None] >= 2.0) & (t[:, None] <= dur * 0.45)
    score = np.where(ok, sim + 0.002 * (t[None, :] - t[:, None]), -9)  # a slight preference for longer loops
    i, j = np.unravel_index(np.argmax(score), score.shape)
    start, end = float(t[i]), float(t[j])
    end, beat = align(x, start, end)
    return {"start": round(start, 3), "end": round(end, 3), "match": round(float(sim[i, j]), 3), "beat": round(beat, 3), "duration": round(dur, 2)}


def onsets(x, hop=256, win=1024):
    n = 1 + (len(x) - win) // hop
    idx = np.arange(win)[None, :] + hop * np.arange(n)[:, None]
    mag = np.abs(np.fft.rfft(x[idx] * np.hanning(win)[None, :], axis=1))
    flux = np.maximum(0, np.diff(np.log1p(mag), axis=0)).sum(axis=1)
    return np.concatenate([[0], flux]), SR / hop


def align(x, start, end, reach=0.35):
    """Shift `end` by up to `reach` s so the note onsets around it line up with those around `start`
    (keeps the beat when the loop jumps). Returns the new end and the onset correlation."""
    env, fps = onsets(x)
    w, r = int(SIDE * fps), int(reach * fps)
    a = int(start * fps)
    ref = env[a - w:a + w] - env[a - w:a + w].mean()
    best, lag = -1.0, 0
    for k in range(-r, r + 1):
        b = int(end * fps) + k
        seg = env[b - w:b + w] - env[b - w:b + w].mean()
        c = float(ref @ seg / (np.linalg.norm(ref) * np.linalg.norm(seg) + 1e-9))
        if c > best:
            best, lag = c, k
    return end + lag / fps, best


def main():
    out = {}
    for name in TRACKS:
        out[name] = find_loop(f"public/audio/{name}.m4a")
        print(name, out[name], file=sys.stderr)
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
