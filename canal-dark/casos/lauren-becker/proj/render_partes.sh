#!/bin/bash
# Renderiza em pedaços (sobrevive a reinício do container): roda de novo e ele continua de onde parou.
cd "$(dirname "$0")"; mkdir -p out/partes
CH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
N=18090; P=2000
for ((s=0; s<N; s+=P)); do
  e=$((s+P-1)); [ $e -ge $N ] && e=$((N-1))
  f=out/partes/p$(printf %05d $s).mp4
  [ -s $f ] && continue
  npx remotion render build LaurenLongo $f.tmp.mp4 --frames=$s-$e --muted --concurrency=4 --browser-executable=$CH >> out/render.log 2>&1 && mv $f.tmp.mp4 $f || exit 1
done
[ -s out/audio.wav ] || npx remotion render build LaurenLongo out/audio.wav --codec=wav --browser-executable=$CH >> out/render.log 2>&1 || exit 1
ls out/partes/p*.mp4 | sed "s|out/partes/|file '|;s|$|'|" > out/partes/lista.txt
ffmpeg -nostdin -v error -y -f concat -safe 0 -i out/partes/lista.txt -i out/audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k out/raw.mp4 && echo FIM
