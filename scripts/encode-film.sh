#!/usr/bin/env bash
# Turn a generated scene clip into the web loop and its poster.
#   scripts/encode-film.sh <clip.mp4> <slug> [width=1920] [crf=27]
# Writes public/film/<slug>.mp4 (forward then backward, so the loop has no seam; no audio)
# and public/film/<slug>.jpg (the first frame, shown until the video plays and on slow links).
set -euo pipefail
src="$1"
slug="$2"
width="${3:-1920}"
crf="${4:-27}"
out="$(dirname "$0")/../public/film"
mkdir -p "$out"

ffmpeg -v error -y -i "$src" -an \
  -filter_complex "[0:v]scale=${width}:-2:flags=lanczos,split[a][b];[b]reverse,trim=start_frame=1,setpts=PTS-STARTPTS[r];[a][r]concat=n=2:v=1:a=0,format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -profile:v high -preset slow -crf "$crf" -movflags +faststart \
  -map_metadata -1 "$out/$slug.mp4"

ffmpeg -v error -y -i "$src" -frames:v 1 -vf "scale=${width}:-2:flags=lanczos" -q:v 3 -map_metadata -1 "$out/$slug.jpg"

ls -la "$out/$slug.mp4" "$out/$slug.jpg"
