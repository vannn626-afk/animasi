#!/usr/bin/env bash
set -euo pipefail
WORKERS="${WORKERS:-4}"
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

echo "== 1/4 Konversi MP3 ElevenLabs ke WAV"
ffmpeg -v error -y -i audio/vo_hypnic_jerk.mp3 -ac 1 -ar 44100 audio/vo.wav

echo "== 2/4 Generate Procedural 3D Anatomy SFX & Mix (audio/mix.wav)"
python3 audio.py

echo "== 3/4 Render 8 3D WebGL Shots via Playwright ($WORKERS workers)"
rm -rf seg; mkdir -p seg
N=8
pids=()
for ((w = 0; w < WORKERS; w++)); do
  ids=""
  for ((i = w; i < N; i += WORKERS)); do ids="${ids:+$ids,}$i"; done
  [ -n "$ids" ] && { GL="${GL:-swiftshader}" node render.mjs segments "$ids" > "seg/log$w.txt" 2>&1 & pids+=($!); }
done
for p in "${pids[@]}"; do wait "$p"; done
for f in seg/shot_??.mp4; do echo "file '$PWD/$f'"; done > seg/list.txt
ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy silent.mp4

echo "== 4/4 Scale ke 1080x1920 & Kompres High-Quality (Target 30-50 MB)"
ffmpeg -v error -y -i silent.mp4 -i audio/mix.wav -map 0:v -map 1:a \
  -vf "scale=1080:1920:flags=lanczos" \
  -c:v libx264 -preset slow -crf 19 -maxrate 5500k -bufsize 11000k -pix_fmt yuv420p \
  -af "apad,loudnorm=I=-14:TP=-1.5" \
  -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart hypnic-jerk-3d.part.mp4
mv hypnic-jerk-3d.part.mp4 hypnic-jerk-3d.mp4
ls -lh hypnic-jerk-3d.mp4
echo "SELESAI! Output: $PWD/hypnic-jerk-3d.mp4"
