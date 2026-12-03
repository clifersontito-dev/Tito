# Corta o resto da palavra (silêncio) e coloca bip de 1 kHz por cima, direto nas amostras
import json,subprocess,numpy as np,wave
SR=44100
# ajuste manual medido no envelope de energia: inicio_whisper -> (inicio_bip, fim_bip)
OVR={407.64:(407.78,408.12),538.02:(538.13,538.52)}
a=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i","narracao.wav","-ac","1","-ar",str(SR),"-f","s16le","-"]),np.int16).astype(np.float32)/32768
words=[w for l in json.load(open('proj/src/timings.json'))['lines'] for w in l['words']]
for i,w in enumerate(words):
    if '-PIII' not in w['w']: continue
    pre=w['w'].split('-')[0]; fr={'KIL':0.45,'MUR':0.50,'STA':0.55,'DEA':0.50,'DI':0.55}[pre]
    s=w['start']+max(0.1,(w['end']-w['start'])*fr)
    nxt=words[i+1]['start'] if i+1<len(words) else w['end']+0.2
    e=min(max(w['end']+0.08,s+0.3), nxt-0.02)
    if round(w['start'],2) in OVR: s,e=OVR[round(w['start'],2)]
    i0,i1=int(s*SR),int(e*SR); n=i1-i0; t=np.arange(n)/SR
    env=np.minimum(1,np.minimum(t,(n/SR)-t)/0.008)
    a[i0:i1]=0.3*np.sin(2*np.pi*1000*t)*env
    print(w['w'],round(s,2),round(e,2))
o=wave.open('proj/public/narracao.wav','wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
o.writeframes((np.clip(a,-1,1)*32767).astype(np.int16).tobytes()); o.close()
