# alinha tokens do roteiro com palavras do Whisper (difflib) e interpola as que não casam
import json,re,sys,difflib
lines=[l.strip() for l in open(sys.argv[1]) if l.strip()]
toks=[t for l in lines for t in l.split() if re.search(r'\w',t)]
W=json.load(open(sys.argv[2]))
n=lambda x: re.sub(r'\W','',x).lower()
a=[n(t) for t in toks]; b=[n(w['w']) for w in W]
sm=difflib.SequenceMatcher(None,a,b,autojunk=False)
T=[None]*len(a)
for i,j,k in sm.get_matching_blocks():
    for d in range(k): T[i+d]=(W[j+d]['start'],W[j+d]['end'])
# blocos não casados: distribui o intervalo entre vizinhos
i=0;miss=0
while i<len(a):
    if T[i] is None:
        j=i
        while j<len(a) and T[j] is None: j+=1
        s=T[i-1][1] if i>0 else 0.0; e=T[j][0] if j<len(a) else W[-1]['end']
        step=(e-s)/(j-i)
        for k in range(i,j): T[k]=(round(s+step*(k-i),3),round(s+step*(k-i+1),3)); miss+=1
        print('interpolado:',toks[i:j]); i=j
    else: i+=1
json.dump([{"w":t,"start":s,"end":e} for t,(s,e) in zip(toks,T)],open(sys.argv[3],'w'),ensure_ascii=False)
print(len(toks),'tokens,',miss,'interpolados')
