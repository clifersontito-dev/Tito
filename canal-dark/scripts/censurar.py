# Aplica o "piii": mantém a 1ª sílaba da palavra, cobre o resto com bip, e troca o texto da legenda
import json,re,subprocess
C={'molested':('MO',0.30),'drowned':('DROW',0.55),'death':('DEA',0.50),'abused':('A',0.25),'murder':('MUR',0.50)}
t=json.load(open('proj/src/timings.json')); cuts=[]
for l in t['lines']:
    for w in l['words']:
        base=re.sub(r'[^a-z]','',w['w'].lower())
        if base in C:
            pre,fr=C[base]; punct=re.sub(r'[A-Za-z]','',w['w'])
            a=w['start']+max(0.1,(w['end']-w['start'])*fr); b=w['end']+0.04
            cuts.append((round(a,3),round(b,3))); w['w']=f'{pre}-PIII{punct}'
json.dump(t,open('proj/src/timings.json','w'),ensure_ascii=False)
vol=','.join(f"volume=enable='between(t,{a},{b})':volume=0" for a,b in cuts)
beep='+'.join(f"between(t,{a},{b})" for a,b in cuts)
f=f"[0]{vol}[v];sine=f=1000:r=44100:d={t['total']+2},volume=0.22,volume=enable='not({beep})':volume=0[s];[v][s]amix=inputs=2:normalize=0:duration=first[o]"
subprocess.check_call(['ffmpeg','-v','error','-y','-i','narracao.wav','-filter_complex',f,'-map','[o]','-ar','44100','proj/public/narracao.wav'])
print(cuts)
