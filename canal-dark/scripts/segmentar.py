# Gera roteiro.txt (uma linha por cena) a partir de blocos/b1..b9.txt
# Frases com menos de 5 palavras são juntadas à seguinte; nunca cruza blocos.
# Uso: python3 segmentar.py   (rodar dentro da pasta do caso). Depois revisar à mão
# (ex.: separar uma frase de impacto curta como "My time's up.").
import re
lines = []
for i in range(1, 10):
    t = open(f'blocos/b{i}.txt').read().strip().replace('John D. Long', 'John D_ Long')
    cur, blk = '', []
    for s in re.split(r'(?<=[.?!])\s+(?=[A-Z"])', t):
        cur = (cur + ' ' + s).strip()
        if len(cur.split()) >= 5:
            blk.append(cur); cur = ''
    if cur: blk[-1] += ' ' + cur
    lines += [b.replace('D_', 'D.') for b in blk]
open('roteiro.txt', 'w').write('\n'.join(lines) + '\n')
print(len(lines), 'cenas')
