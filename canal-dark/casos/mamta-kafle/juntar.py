# junta os 9 blocos com silêncio de capítulo entre eles e grava blocos.json com o início de cada bloco
import subprocess,json,sys
pre=0.6; gap=float(sys.argv[1]) if len(sys.argv)>1 else 3.0
files=[f'blocos/b{i}-nat.wav' for i in range(1,10)]
dur=lambda f: float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
starts=[];t=pre;parts=[]
for i,f in enumerate(files):
    if i>0: t+=gap
    starts.append(round(t,3)); d=dur(f); t+=d
total=round(t+4.0,2)
# monta com adelay por bloco
inputs=[];filt=[]
for i,f in enumerate(files):
    inputs+=['-i',f]; ms=int(starts[i]*1000); filt.append(f'[{i}]aresample=44100,aformat=channel_layouts=mono,adelay={ms}|{ms}[a{i}]')
filt.append(''.join(f'[a{i}]' for i in range(9))+f'amix=inputs=9:normalize=0,apad,atrim=0:{total}[o]')
subprocess.check_call(['ffmpeg','-v','error','-y',*inputs,'-filter_complex',';'.join(filt),'-map','[o]','-ar','44100','narracao.wav'])
json.dump({'starts':starts,'total':total,'gap':gap},open('blocos.json','w'))
print(starts,total)
