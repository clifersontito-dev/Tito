#!/usr/bin/env python3
"""Auditoria de qualidade do banco. Uso: python3 auditoria.py (gera e remove um SQLite temporário)."""
import json, pathlib, re, sqlite3, subprocess, sys, collections, tempfile, os
D = pathlib.Path(__file__).parent
problemas = collections.defaultdict(list); info = collections.defaultdict(list)
def P(cat, msg): problemas[cat].append(msg)
def I(cat, msg): info[cat].append(msg)
# 1. JSON válido
dados = {}
for f in sorted((D/"dados").glob("*.json")):
    try: dados[f.stem] = json.loads(f.read_text(encoding="utf-8"))
    except Exception as e: P("json inválido", f"{f.name}: {e}")
# 2. build + banco
tmp = tempfile.mkdtemp(); 
r = subprocess.run([sys.executable, str(D/"build_db.py")], capture_output=True, text=True)
if r.returncode: P("build", r.stderr[-300:])
db = sqlite3.connect(D/"crimson_desert.sqlite")
tabelas = [t[0] for t in db.execute("select name from sqlite_master where type='table'")]
q = lambda s,*a: db.execute(s,a).fetchall()
# 3. texto sujo em todas as colunas
sujo = re.compile(r"[・┣┗]|&#\d+;|&[a-z]+;|\s{2,}|^\s|\s$|Create your free|Make Your 2026|Attention!|â€")
for t in tabelas:
    cols = [c[1] for c in q(f"pragma table_info({t})")]
    for row in q(f"select * from {t}"):
        for c,v in zip(cols,row):
            if isinstance(v,str) and sujo.search(v): P("texto sujo", f"{t}.{c}: {v[:70]!r}")
# 4. valores vazios / placeholders
for t,c in [("chefes","recompensa"),("chefes","local"),("chefes","regiao"),("missoes_faccao","recompensa"),("faccoes","tipo")]:
    n = q(f"select count(*) from {t} where {c} in ('?','','None') or {c} is null")[0][0]
    tot = q(f"select count(*) from {t}")[0][0]
    I("cobertura (campos vazios ou '?')", f"{t}.{c}: {n}/{tot}")
    ph = q(f"select count(*) from {t} where {c} in ('?','','None')")[0][0] if t!="faccoes" else 0
    if ph: P("placeholder em texto (deveria ser NULL)", f"{t}.{c}: {ph}")
# 5. duplicatas por nome (case-insensitive)
for t in tabelas:
    cols = [c[1] for c in q(f"pragma table_info({t})")]
    if "nome" in cols:
        grp = {"habilidades":"lower(nome), personagem, descricao","builds_equipamento":"lower(nome), build, tipo","builds_outras_fontes":"lower(nome), fonte_nome"}.get(t,"lower(nome)")
        for k in q(f"select {grp},count(*) from {t} group by {grp} having count(*)>1"): P("duplicata", f"{t}: {k}")
# 6. vínculos soltos
chk = {
 "missoes_faccao.faccao → faccoes": "select count(*) from missoes_faccao m where not exists(select 1 from faccoes f where f.nome=m.faccao)",
 "chefes.missao → missoes/faccao/subquests": "select count(*) from chefes c where c.missao<>'' and c.missao is not null and not exists(select 1 from missoes m where lower(m.nome)=lower(c.missao)) and not exists(select 1 from missoes_faccao f where lower(f.nome)=lower(c.missao)) and not exists(select 1 from subquests s where lower(s.nome)=lower(c.missao))",
 "pecas_armadura.conjunto → conjuntos_armadura": "select count(*) from pecas_armadura p where p.conjunto is not null and not exists(select 1 from conjuntos_armadura c where c.nome=p.conjunto)",
 "chefes_detalhe.chefe → chefes": "select count(*) from chefes_detalhe d where not exists(select 1 from chefes c where c.nome=d.chefe)",
 "receita_ingredientes.receita → receitas": "select count(*) from receita_ingredientes i where not exists(select 1 from receitas r where r.nome=i.receita)",
 "armas_abyss_gear.gear → abyss_gear": "select count(distinct gear) from armas_abyss_gear g where not exists(select 1 from abyss_gear a where lower(a.nome)=lower(g.gear))",
 "pecas_abyss_gear.gear → abyss_gear": "select count(distinct gear) from pecas_abyss_gear g where not exists(select 1 from abyss_gear a where lower(a.nome)=lower(g.gear))",
 "regioes de chefes → regioes": "select count(*) from chefes c where c.regiao not in (select nome from regioes) and c.regiao not in ('Abyss','Crimson Desert','?') and c.regiao not like '%?'",
 "armas com ataque e defesa ambos nulos": "select count(*) from armas where ataque is null and defesa is null",
 "chefes sem nenhum detalhe": "select count(*) from chefes c where not exists(select 1 from chefes_detalhe d where d.chefe=c.nome)",
 "fontes com URL repetida": "select count(*) from (select url from fontes group by url having count(*)>1)",
}
LACUNAS = ("chefes.missao","armas_abyss_gear","pecas_abyss_gear","chefes sem nenhum detalhe")
for k,sql in chk.items():
    n = q(sql)[0][0]
    if n: (I if k.startswith(LACUNAS) else P)("lacunas de cobertura (informativo)" if k.startswith(LACUNAS) else "vínculos/consistência", f"{k}: {n}")
# 6b. confiança e fonte
for t in tabelas:
    cols = [c[1] for c in q(f"pragma table_info({t})")]
    if "confianca" in cols:
        for v,n in q(f"select confianca,count(*) from {t} where confianca not in ('alta','media','baixa') or confianca is null group by 1"): P("confiança inválida", f"{t}: {v!r} x{n}")
    if "fonte" in cols:
        n = q(f"select count(*) from {t} where fonte is null or fonte=''")[0][0]
        if n: P("sem fonte", f"{t}: {n}")
# 7. outliers numéricos
for s,msg in [("select nome,ataque from armas where ataque>200","arma com ataque absurdo"),("select nome,defesa from pecas_armadura where defesa>100 or defesa<0","peça com defesa fora do intervalo"),("select nome,taxa_critica from armas where taxa_critica>10","crítico alto")]:
    for r in q(s):
        if r[0]=="Axe of the Apocalypse" and "placeholder" in (q("select nota from armas where nome=?",r[0])[0][0] or ""): I("outliers conhecidos e documentados", f"{msg}: {r}")
        else: P("outliers", f"{msg}: {r}")
# 8. README: números citados vs reais
rd = (D/"README.md").read_text(encoding="utf-8")
cont = {t:q(f"select count(*) from {t}")[0][0] for t in tabelas}
checks = [("280 armas","armas",280),("288 peças","pecas_armadura",288),("330 receitas","receitas",330),("186 missões de facção","missoes_faccao",186),("282 habilidades","habilidades",282),("20 pets","pets",20),("13 constelações","constelacoes",13),("48 conjuntos","conjuntos_armadura",48),("74 acessórios","acessorios",74),("201 Abyss Gear","abyss_gear",201),("155 coletáveis","coletaveis",155),("20 ferramentas","ferramentas",20),("46 missões principais","missoes",46),("66 chefes","chefes_detalhe",66),("141 desafios","artefatos_selados",141),("97 cavernas","cavernas",97),("37 entradas","tesouros_enterrados",37),("12 builds","builds",12),("102 peças","builds_conferencia",102),("12 builds","builds_outras_fontes",12)]
for frase,t,n in checks:
    if frase in rd and cont[t]!=n: P("README desatualizado", f"'{frase}' mas tabela {t} tem {cont[t]}")
    if frase not in rd: P("README desatualizado", f"frase '{frase}' não encontrada")
# 9. nomes de chefes: grafias quase iguais
nomes = [r[0] for r in q("select nome from chefes")]
def nn(x): return re.sub(r"[^a-z0-9]","",x.lower().replace("the ",""))
for t in ("chefes","armas","pecas_armadura","receitas","coletaveis","acessorios","consumiveis","faccoes","personagens","pets","constelacoes","manuais","ferramentas","abyss_gear"):
    vistos = {}
    for (n,) in q(f"select nome from {t}"):
        k = nn(n)
        if k in vistos and vistos[k]!=n: P("quase duplicata", f"{t}: {vistos[k]} / {n}")
        vistos[k] = n
db.close(); os.remove(D/"crimson_desert.sqlite")
print("TABELAS:",len(tabelas),"| registros:",sum(cont.values()))
for cat,l in problemas.items():
    print(f"\n## {cat} ({len(l)})")
    for m in l[:12]: print("  -",m)
    if len(l)>12: print(f"  ... +{len(l)-12}")
for cat,l in info.items():
    print(f"\n-- {cat}")
    for m in l: print("  .",m)
print("\nOK: nenhum erro" if not problemas else f"\n{sum(map(len,problemas.values()))} ERROS")
sys.exit(1 if problemas else 0)
