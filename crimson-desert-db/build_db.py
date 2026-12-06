#!/usr/bin/env python3
"""Gera crimson_desert.sqlite a partir de dados/*.json. Uso: python3 build_db.py"""
import json, sqlite3, pathlib
D = pathlib.Path(__file__).parent
L = lambda n: json.loads((D/"dados"/f"{n}.json").read_text(encoding="utf-8"))
out = D/"crimson_desert.sqlite"
out.unlink(missing_ok=True)
db = sqlite3.connect(out)
db.executescript("""
CREATE TABLE regioes(id TEXT PRIMARY KEY,nome,tipo,descricao,nexus_abismo INT,confianca,nota);
CREATE TABLE locais(regiao_id,nome);
CREATE TABLE personagens(nome PRIMARY KEY,papel,faccao,descricao,confianca);
CREATE TABLE faccoes(nome PRIMARY KEY,tipo,nota);
CREATE TABLE chefes(nome PRIMARY KEY,regiao,local,missao,tipo,recompensa,confianca,fonte,nota);
CREATE TABLE armas(nome PRIMARY KEY,categoria,ataque INT,defesa INT,confianca,nota);
CREATE TABLE habilidades(nome PRIMARY KEY,ramo,nota,variantes);
CREATE TABLE sistemas(sistema PRIMARY KEY,detalhe);
CREATE TABLE capitulos(ordem INT PRIMARY KEY,capitulo,titulo,nota,confianca);
CREATE TABLE conjuntos_armadura(nome PRIMARY KEY,detalhe,confianca);
CREATE TABLE montarias(nome PRIMARY KEY,tipo,obtencao,confianca);
CREATE TABLE missoes(ordem INT PRIMARY KEY,capitulo,nome,nota,fonte,confianca);
CREATE TABLE subquests(missao_ordem INT,nome);
CREATE TABLE missoes_faccao(nome PRIMARY KEY,faccao,recompensa,fonte,confianca);
CREATE TABLE missoes_pcgamesn(capitulo,nome,cruzamento_game8,fonte,confianca);
CREATE TABLE fontes(id INT PRIMARY KEY,nome,url);
""")
for r in L("regioes"):
    db.execute("INSERT INTO regioes VALUES(?,?,?,?,?,?,?)",(r["id"],r["nome"],r["tipo"],r["descricao"],r["nexus_abismo"],r["confianca"],r["nota"]))
    db.executemany("INSERT INTO locais VALUES(?,?)",[(r["id"],x) for x in r["locais"]])
for p in L("personagens"): db.execute("INSERT INTO personagens VALUES(?,?,?,?,?)",(p["nome"],p["papel"],p["faccao"],p["descricao"],p["confianca"]))
for f in L("faccoes"): db.execute("INSERT INTO faccoes VALUES(?,?,?)",(f["nome"],f["tipo"],f["nota"]))
for c in L("chefes"): db.execute("INSERT INTO chefes VALUES(?,?,?,?,?,?,?,?,?)",(c["nome"],c["regiao"],c["local"],c.get("missao"),c["tipo"],c["recompensa"],c["confianca"],c.get("fonte"),c.get("nota")))
for a in L("armas")["exemplos"]: db.execute("INSERT INTO armas VALUES(?,?,?,?,?,?)",(a["nome"],a["categoria"],a.get("ataque"),a.get("defesa"),a["confianca"],a.get("nota")))
for h in L("habilidades")["habilidades"]: db.execute("INSERT INTO habilidades VALUES(?,?,?,?)",(h["nome"],h["ramo"],h["nota"],", ".join(h.get("variantes",[]))))
for s in L("sistemas"): db.execute("INSERT INTO sistemas VALUES(?,?)",(s["sistema"],s["detalhe"]))
for c in L("capitulos"): db.execute("INSERT INTO capitulos VALUES(?,?,?,?,?)",(c["ordem"],c["capitulo"],c["titulo"],c["nota"],c["confianca"]))
for a in L("armaduras")["conjuntos"]: db.execute("INSERT INTO conjuntos_armadura VALUES(?,?,?)",(a["nome"],a["detalhe"],a["confianca"]))
for m in L("montarias")["lista"]: db.execute("INSERT INTO montarias VALUES(?,?,?,?)",(m["nome"],m["tipo"],m["obtencao"],m["confianca"]))
for m in L("missoes"):
    db.execute("INSERT INTO missoes VALUES(?,?,?,?,?,?)",(m["ordem"],m["capitulo"],m["nome"],m["nota"],m["fonte"],m["confianca"]))
    db.executemany("INSERT INTO subquests VALUES(?,?)",[(m["ordem"],x) for x in m["subquests"]])
for m in L("missoes_faccao"): db.execute("INSERT INTO missoes_faccao VALUES(?,?,?,?,?)",(m["nome"],m["faccao"],m["recompensa"],m["fonte"],m["confianca"]))
for m in L("missoes_pcgamesn"): db.execute("INSERT INTO missoes_pcgamesn VALUES(?,?,?,?,?)",(m["capitulo"],m["nome"],m["cruzamento_game8"],m["fonte"],m["confianca"]))
for f in L("fontes"): db.execute("INSERT INTO fontes VALUES(?,?,?)",(f["id"],f["nome"],f["url"]))
db.commit()
for t in ["regioes","locais","personagens","faccoes","chefes","armas","habilidades","sistemas","capitulos","conjuntos_armadura","montarias","missoes","subquests","missoes_faccao","missoes_pcgamesn","fontes"]:
    print(t, db.execute(f"SELECT count(*) FROM {t}").fetchone()[0])
