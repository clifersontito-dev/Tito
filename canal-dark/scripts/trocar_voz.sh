#!/bin/bash
# Troca a narração de teste pela voz final (9 blocos) e refaz tempos e legenda.
# Uso: bash trocar_voz.sh PASTA_COM_b1.mp3..b9.mp3 [velocidade=1.15] [pausa_max=0.38]
set -e
cd "$(dirname "$0")"
SRC=$1; VEL=${2:-1.0}; PAUSA=${3:-0.6}
S=/root/.claude/skills/synced/472b485e-497e-444d-bb29-7b4003e05145_daf4b9ee-9e01-42f6-933e-394fe487d394/video-dark/scripts
for i in 1 2 3 4 5 6 7 8 9; do
  python3 $S/ajustar_voz.py "$SRC/b$i.mp3" blocos/b$i-nat.wav $VEL $PAUSA | tail -1
done
for i in 1 2 3 4 5 6 7 8 9; do
  ffmpeg -v error -y -i blocos/b$i-nat.wav -af loudnorm=I=-18:TP=-2:LRA=11 -ar 44100 blocos/b$i-norm.wav && mv blocos/b$i-norm.wav blocos/b$i-nat.wav
done
python3 juntar.py 3.0
python3 -c "
import subprocess,json
w=sum(len(open(f'blocos/b{i}.txt').read().split()) for i in range(1,10))
d=sum(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'blocos/b{i}-nat.wav'])) for i in range(1,10))
print(f'ritmo: {w/(d/60):.0f} palavras/min (meta ~150)')"
python3 transcrever_en.py narracao.wav palavras.json
python3 ../../scripts/align.py roteiro.txt palavras.json palavras-al.json | tail -3
python3 $S/montar_timings.py roteiro.txt palavras-al.json proj/src/timings.json 0 | grep -v DIVERG | tail -1
cp blocos.json proj/src/; cp narracao.wav proj/public/
T=$(python3 -c "import json;print(int(json.load(open('blocos.json'))['total'])+1)")
bash $S/trilha_ambiente.sh proj/public/drone.wav $T
echo "pronto: rode o render em proj/"
