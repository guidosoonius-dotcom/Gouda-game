#!/usr/bin/env bash
# Encode the chosen Suno tracks for the game: loudness-normalised, mono AAC 64 kbps, cut just after
# the loop end (src/data/music.ts), into public/audio/*.m4a. The originals are the Suno downloads
# (ids in src/data/music.ts), kept outside the repo: pass their folder as the first argument.
set -euo pipefail
SRC="${1:?folder with kaart.mp3, proloog.mp3, ...}"
# name  loudness  cut-at (s, empty = whole track)
while read -r name lufs cut; do
  trim=()
  [ -n "${cut:-}" ] && trim=(-t "$cut")
  ffmpeg -nostdin -v error -y -i "$SRC/$name.mp3" "${trim[@]}" -vn -map_metadata -1 -ac 1 \
    -af "loudnorm=I=$lufs:TP=-2:LRA=11" -ar 44100 -c:a aac -b:a 64k -movflags +faststart "public/audio/$name.m4a"
done <<'LIST'
kaart -18 121.2
proloog -18 76.5
sintjan -18 132.5
daken -17 107.2
oosthaven -19 128.4
nachtvaart -18 134.0
vluchtspoor -17 133.4
epiloog -18
LIST
# The sting for a finished chapter: the final cadence of the epilogue (onset found with loops.onsets).
ffmpeg -nostdin -v error -y -ss 130.62 -t 5.5 -i "$SRC/epiloog.mp3" -vn -map_metadata -1 -ac 1 \
  -af "afade=t=in:d=0.08,afade=t=out:st=4.3:d=1.2,loudnorm=I=-17:TP=-2" -ar 44100 -c:a aac -b:a 64k public/audio/klaar.m4a
ls -la public/audio
