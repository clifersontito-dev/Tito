"""Monta um Short a partir de um vídeo longo já publicado.
Uso: python3 montar_short.py config.json
config: {"id": "lauren-1", "video": "caminho/longo.mp4", "timings": "caminho/timings.json",
         "titulo": "TEXTO DO TOPO", "trechos": [[linha(1-based), palavra_inicial(0-based)], ...]}
Gera proj/public/<id>.mp4 (trechos do longo, com áudio) e proj/src/shorts/<id>.json (tempos rebaseados)."""
import json, subprocess, sys, os
cfg = json.load(open(sys.argv[1]))
L = json.load(open(cfg['timings']))['lines']
GAP = 0.3
segs, words, t = [], [], 0.0
for item in cfg['trechos']:
    li, w0 = item[0] - 1, item[1] if len(item) > 1 else 0
    ws = L[li]['words'][w0:]
    a = ws[0]['start'] - 0.08
    b = ws[-1]['end'] + 0.18
    for w in ws:
        words.append(dict(w=w['w'][0].upper() + w['w'][1:] if w is ws[0] else w['w'], start=round(w['start'] - a + t, 3), end=round(w['end'] - a + t, 3), line=len(segs)))
    segs.append(dict(src_start=round(a, 3), dur=round(b - a, 3), at=round(t, 3)))
    t += (b - a) + GAP
total = round(t - GAP + 1.8, 3)  # 1.8 s finais para o "full story" 
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'proj')
os.makedirs(f'{out}/public', exist_ok=True); os.makedirs(f'{out}/src/shorts', exist_ok=True)
# corta os trechos do vídeo longo (imagem + áudio) e junta com pequenas pausas
parts = []
for k, s in enumerate(segs):
    p = f'/tmp/seg_{cfg["id"]}_{k}.mp4'
    pad = GAP if k < len(segs) - 1 else 1.8
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', str(s['src_start']), '-t', str(s['dur']), '-i', cfg['video'],
        '-vf', f'tpad=stop_mode=clone:stop_duration={pad},fps=30,scale=1920:1080,setsar=1,format=yuv420p',
        '-af', f'afade=t=in:d=0.05,afade=t=out:st={s["dur"]-0.08}:d=0.08,apad=pad_dur={pad},aresample=48000',
        '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-c:a', 'pcm_s16le', p.replace('.mp4', '.mkv')], check=True)
    parts.append(p.replace('.mp4', '.mkv'))
lst = f'/tmp/lst_{cfg["id"]}.txt'
open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', f'{out}/public/{cfg["id"]}.mp4'], check=True)
# camada de imagem vertical pronta (fundo desfocado + recorte central acima da legenda gravada); o Remotion só põe título e legenda
src = f'{out}/public/{cfg["id"]}.mp4'
fc = ('[0:v]split[a][b];[a]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=6,'
      'format=rgb24,colorchannelmixer=rr=.35:gg=.35:bb=.35,scale=1080:1920[bg];'
      '[b]crop=900:880:510:0,scale=1080:1056[fg];[bg][fg]overlay=0:400,format=yuv420p[v]')
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', src, '-filter_complex', fc, '-map', '[v]', '-map', '0:a',
    '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', '-c:a', 'copy', f'{out}/public/{cfg["id"]}-base.mp4'], check=True)
json.dump(dict(id=cfg['id'], titulo=cfg['titulo'], total=total, words=words, segs=segs), open(f'{out}/src/shorts/{cfg["id"]}.json', 'w'), ensure_ascii=False)
print(cfg['id'], 'duração', total, 's,', len(words), 'palavras')
