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
CREATE TABLE armas(nome PRIMARY KEY,categoria,ataque INT,defesa INT,vel_ataque INT,vel_movimento INT,taxa_critica INT,raridade,unica INT,tipo_geral,como_obter,nota,fonte,confianca);
CREATE TABLE armas_abyss_gear(arma,gear);
CREATE TABLE acessorios(nome PRIMARY KEY,tipo,defesa INT,ataque INT,extra,fonte,confianca);
CREATE TABLE abyss_gear(nome PRIMARY KEY,familia,nivel INT,categoria,categoria_origem,efeito,encaixa_em,usado_em_armas INT,usado_em_pecas INT,fontes,confianca);
CREATE TABLE abyss_gear_receitas(gear,receita,ingrediente,qtd INT,truncada INT);
CREATE TABLE artefatos_selados(desafio PRIMARY KEY,serie,localizacao,fonte,confianca);
CREATE TABLE cavernas(nome,tipo,regiao,descricao,fonte,confianca,PRIMARY KEY(nome,tipo));
CREATE TABLE strongboxes(nome PRIMARY KEY,localizacao,solucao,recompensa,fonte,confianca);
CREATE TABLE baus(id INTEGER PRIMARY KEY,tipo,localizacao,fonte,confianca);
CREATE TABLE tesouros_enterrados(categoria,item,descricao,fonte,confianca);
CREATE TABLE builds(id INT,nome PRIMARY KEY,personagem,estilo,nota,fonte,confianca);
CREATE TABLE builds_equipamento(build,ordem INT,tipo,nome,stats);
CREATE TABLE builds_abyss_gear(build,equipamento,gear,efeito,qtd INT);
CREATE TABLE builds_habilidades(build,arvore,ordem INT,habilidade,indentacao INT);
CREATE TABLE builds_texto(build,secao,ordem INT,texto);
CREATE TABLE habilidades_iniciais(rank INT PRIMARY KEY,habilidade,descricao,nota,fonte,confianca);
CREATE TABLE builds_outras_fontes(fonte_nome,url,personagem,nome,estilo,itens,itens_fora_do_banco,habilidades,equivalente_game8,nota,confianca);
CREATE TABLE builds_conferencia(build,tipo,item,resultado,build_atk,build_def,db_atk,db_def,nota,fonte,confianca);
CREATE TABLE habilidades_iniciais_cruzamento(habilidade PRIMARY KEY,game8 INT,pc_gamer INT,nota,fonte,confianca);
CREATE TABLE itens_escondidos(item PRIMARY KEY,categoria,localizacao,como_obter,nota,fonte,confianca);
CREATE TABLE consumiveis(nome PRIMARY KEY,categoria,efeitos,preco_venda,fonte,confianca);
CREATE TABLE ferramentas(nome PRIMARY KEY,uso,fonte,confianca);
CREATE TABLE coletaveis(nome PRIMARY KEY,tipo,como_obter,fonte,confianca);
CREATE TABLE habilidades(personagem,ordem INT,nome,ramo,ramo_origem,requisito,max_nivel INT,padrao INT,descricao,fonte,confianca,ramo_provavel,PRIMARY KEY(personagem,ordem));
CREATE TABLE sistemas(sistema PRIMARY KEY,detalhe);
CREATE TABLE capitulos(ordem INT PRIMARY KEY,capitulo,titulo,nota,confianca);
CREATE TABLE conjuntos_armadura(nome PRIMARY KEY,personagens,detalhe,confianca);
CREATE TABLE montarias(nome PRIMARY KEY,tipo,obtencao,confianca);
CREATE TABLE missoes(ordem INT PRIMARY KEY,capitulo,nome,nota,fonte,confianca);
CREATE TABLE subquests(missao_ordem INT,nome);
CREATE TABLE missoes_faccao(nome PRIMARY KEY,faccao,recompensa,fonte,confianca);
CREATE TABLE missoes_pcgamesn(capitulo,nome,cruzamento_game8,fonte,confianca);
CREATE TABLE pecas_armadura(nome PRIMARY KEY,slot,defesa INT,ataque INT,efeitos,conjunto,conjunto_origem,fonte,confianca);
CREATE TABLE pecas_abyss_gear(peca,gear);
CREATE TABLE receitas(nome PRIMARY KEY,estacao,efeito,ingredientes_truncados INT,fonte,confianca);
CREATE TABLE receita_ingredientes(receita,item,qtd INT);
CREATE TABLE manuais(nome PRIMARY KEY,tipo,como_obter,receita,fonte,confianca);
CREATE TABLE pets(nome PRIMARY KEY,tipo,local,comida_favorita,fonte,confianca);
CREATE TABLE constelacoes(nome PRIMARY KEY,local,fonte,confianca);
CREATE TABLE chefes_detalhe(chefe PRIMARY KEY,guia_game8,local_texto,habilidades_desbloqueadas,drops,barras_de_vida INT,capitulo_pywel,nota,hp INT,hp_fonte);
CREATE TABLE chefes_estrategia(chefe,ordem INT,titulo,texto);
CREATE TABLE chefes_golpes(chefe,golpe,detalhe);
CREATE TABLE chefes_fraquezas(chefe,texto,fonte,confianca);
CREATE TABLE chefes_dicas(chefe,ordem INT,texto);
CREATE TABLE fontes(id INT PRIMARY KEY,nome,url);
""")
for r in L("regioes"):
    db.execute("INSERT INTO regioes VALUES(?,?,?,?,?,?,?)",(r["id"],r["nome"],r["tipo"],r["descricao"],r["nexus_abismo"],r["confianca"],r["nota"]))
    db.executemany("INSERT INTO locais VALUES(?,?)",[(r["id"],x) for x in r["locais"]])
for p in L("personagens"): db.execute("INSERT INTO personagens VALUES(?,?,?,?,?)",(p["nome"],p["papel"],p["faccao"],p["descricao"],p["confianca"]))
for f in L("faccoes"): db.execute("INSERT INTO faccoes VALUES(?,?,?)",(f["nome"],f["tipo"],f["nota"]))
for c in L("chefes"): db.execute("INSERT INTO chefes VALUES(?,?,?,?,?,?,?,?,?)",(c["nome"],c["regiao"],c["local"],c.get("missao"),c["tipo"],c["recompensa"],c["confianca"],c.get("fonte"),c.get("nota")))
for a in L("armas")["armas"]:
    db.execute("INSERT INTO armas VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",(a["nome"],a["categoria"],a.get("ataque"),a.get("defesa"),a.get("vel_ataque"),a.get("vel_movimento"),a.get("taxa_critica"),a.get("raridade"),int(bool(a.get("unica"))),a.get("tipo_geral"),a.get("como_obter"),a.get("nota"),a.get("fonte"),a.get("confianca")))
    db.executemany("INSERT INTO armas_abyss_gear VALUES(?,?)",[(a["nome"],g) for g in a.get("abyss_gear",[])])
for h in L("habilidades_completas"): db.execute("INSERT INTO habilidades VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",(h["personagem"],h["ordem"],h["nome"],h["ramo"],h["ramo_origem"],h["requisito"],h["max_nivel"],int(h["desbloqueada_por_padrao"]),h["descricao"],h["fonte"],h["confianca"],h.get("ramo_provavel")))
for s in L("sistemas"): db.execute("INSERT INTO sistemas VALUES(?,?)",(s["sistema"],s["detalhe"]))
for c in L("capitulos"): db.execute("INSERT INTO capitulos VALUES(?,?,?,?,?)",(c["ordem"],c["capitulo"],c["titulo"],c["nota"],c["confianca"]))
for a in L("armaduras")["conjuntos"]: db.execute("INSERT INTO conjuntos_armadura VALUES(?,?,?,?)",(a["nome"],", ".join(a.get("personagens",[])),a.get("detalhe"),a["confianca"]))
for a in L("acessorios"): db.execute("INSERT INTO acessorios VALUES(?,?,?,?,?,?,?)",(a["nome"],a["tipo"],a["defesa"],a["ataque"],a["extra"],a["fonte"],a["confianca"]))
for a in L("abyss_gear_completo"):
    db.execute("INSERT INTO abyss_gear VALUES(?,?,?,?,?,?,?,?,?,?,?)",(a["nome"],a["familia"],a["nivel"],a["categoria"],a["categoria_origem"],a["efeito"],", ".join(a["encaixa_em"]),a["usado_em_armas"],a["usado_em_pecas"],"; ".join(a["fontes"]),a["confianca"]))
    for r in a["receitas"]:
        db.executemany("INSERT INTO abyss_gear_receitas VALUES(?,?,?,?,?)",[(a["nome"],r["receita"],i["item"],i["qtd"],int(r["ingredientes_truncados"])) for i in r["ingredientes"]])
for a in L("consumiveis"): db.execute("INSERT INTO consumiveis VALUES(?,?,?,?,?,?)",(a["nome"],a["categoria"],"; ".join(a["efeitos"]),a["preco_venda"],a["fonte"],a["confianca"]))
for a in L("ferramentas"): db.execute("INSERT INTO ferramentas VALUES(?,?,?,?)",(a["nome"],a["uso"],a["fonte"],a["confianca"]))
for a in L("coletaveis"): db.execute("INSERT INTO coletaveis VALUES(?,?,?,?,?)",(a["nome"],a["tipo"],a["como_obter"],a["fonte"],a["confianca"]))
for m in L("montarias")["lista"]: db.execute("INSERT INTO montarias VALUES(?,?,?,?)",(m["nome"],m["tipo"],m["obtencao"],m["confianca"]))
for m in L("missoes"):
    db.execute("INSERT INTO missoes VALUES(?,?,?,?,?,?)",(m["ordem"],m["capitulo"],m["nome"],m["nota"],m["fonte"],m["confianca"]))
    db.executemany("INSERT INTO subquests VALUES(?,?)",[(m["ordem"],x) for x in m["subquests"]])
for m in L("missoes_faccao"): db.execute("INSERT INTO missoes_faccao VALUES(?,?,?,?,?)",(m["nome"],m["faccao"],m["recompensa"],m["fonte"],m["confianca"]))
for m in L("missoes_pcgamesn"): db.execute("INSERT INTO missoes_pcgamesn VALUES(?,?,?,?,?)",(m["capitulo"],m["nome"],m["cruzamento_game8"],m["fonte"],m["confianca"]))
for a in L("pecas_armadura"):
    db.execute("INSERT INTO pecas_armadura VALUES(?,?,?,?,?,?,?,?,?)",(a["nome"],a["slot"],a["defesa"],a["ataque"],a["efeitos"],a["conjunto"],a["conjunto_origem"],a["fonte"],a["confianca"]))
    db.executemany("INSERT INTO pecas_abyss_gear VALUES(?,?)",[(a["nome"],g) for g in a["abyss_gear"]])
for r in L("receitas"):
    db.execute("INSERT INTO receitas VALUES(?,?,?,?,?,?)",(r["nome"],r["estacao"],r["efeito"],int(r["ingredientes_truncados"]),r["fonte"],r["confianca"]))
    db.executemany("INSERT INTO receita_ingredientes VALUES(?,?,?)",[(r["nome"],i["item"],i["qtd"]) for i in r["ingredientes"]])
for m in L("manuais")["manuais"]: db.execute("INSERT INTO manuais VALUES(?,?,?,?,?,?)",(m["nome"],m["tipo"],m["como_obter"],m["receita"],m["fonte"],m["confianca"]))
for a in L("pets"): db.execute("INSERT INTO pets VALUES(?,?,?,?,?,?)",(a["nome"],a["tipo"],a["local"],a["comida_favorita"],a["fonte"],a["confianca"]))
for a in L("constelacoes"): db.execute("INSERT INTO constelacoes VALUES(?,?,?,?)",(a["nome"],a["local"],a["fonte"],a["confianca"]))
for e in L("chefes_detalhe"):
    py=e.get("pywel") or {}
    db.execute("INSERT INTO chefes_detalhe VALUES(?,?,?,?,?,?,?,?,?,?)",(e["chefe"],e["guia_game8"],e["local_texto"],", ".join(e["habilidades_desbloqueadas"]),"; ".join(e["drops"]),py.get("barras_de_vida"),py.get("capitulo"),e.get("fases_nota") or e.get("nota_nome") or e.get("nota_extra"),e.get("hp"),e.get("hp_fonte")))
    db.executemany("INSERT INTO chefes_estrategia VALUES(?,?,?,?)",[(e["chefe"],i+1,x["titulo"],x["texto"]) for i,x in enumerate(e["estrategias"])])
    db.executemany("INSERT INTO chefes_golpes VALUES(?,?,?)",[(e["chefe"],g["golpe"],g["detalhe"]) for g in e["golpes"]])
    db.executemany("INSERT INTO chefes_fraquezas VALUES(?,?,?,?)",[(e["chefe"],x["texto"],x["fonte"],x.get("confianca","media")) for x in e["notas_fraqueza"]])
    db.executemany("INSERT INTO chefes_dicas VALUES(?,?,?)",[(e["chefe"],i+1,x) for i,x in enumerate(py.get("dicas",[]))])
for a in L("artefatos_selados"): db.execute("INSERT INTO artefatos_selados VALUES(?,?,?,?,?)",(a["desafio"],a["serie"],a["localizacao"],a["fonte"],a["confianca"]))
for a in L("cavernas"): db.execute("INSERT INTO cavernas VALUES(?,?,?,?,?,?)",(a["nome"],a["tipo"],a["regiao"],a["descricao"],a["fonte"],a["confianca"]))
for a in L("strongboxes"): db.execute("INSERT INTO strongboxes VALUES(?,?,?,?,?,?)",(a["nome"],a["localizacao"],a["solucao"],a["recompensa"],a["fonte"],a["confianca"]))
for i,a in enumerate(L("baus"),1): db.execute("INSERT INTO baus VALUES(?,?,?,?,?)",(i,a["tipo"],a["localizacao"],a["fonte"],a["confianca"]))
for a in L("tesouros_enterrados"): db.execute("INSERT INTO tesouros_enterrados VALUES(?,?,?,?,?)",(a["categoria"],a["item"],a["descricao"],a["fonte"],a["confianca"]))
for a in L("itens_escondidos"): db.execute("INSERT INTO itens_escondidos VALUES(?,?,?,?,?,?,?)",(a["item"],a["categoria"],a["localizacao"],a["como_obter"],a["nota"],a["fonte"],a["confianca"]))
for b in L("builds"):
    db.execute("INSERT INTO builds VALUES(?,?,?,?,?,?,?)",(b["id"],b["nome"],b["personagem"],b["estilo"],b["nota"],b["fonte"],b["confianca"]))
    for i,e in enumerate(b["equipamento"],1):
        db.execute("INSERT INTO builds_equipamento VALUES(?,?,?,?,?)",(b["nome"],i,e["tipo"],e["nome"],"; ".join(e["stats"])))
        db.executemany("INSERT INTO builds_abyss_gear VALUES(?,?,?,?,?)",[(b["nome"],e["nome"],g["gear"],g["efeito"],g["qtd"]) for g in e["abyss_gear"]])
    for t in b["arvores"]:
        db.executemany("INSERT INTO builds_habilidades VALUES(?,?,?,?,?)",[(b["nome"],t["arvore"],i,x["habilidade"],x["nivel"]) for i,x in enumerate(t["itens"],1)])
    for sec,ls in b["texto"].items():
        db.executemany("INSERT INTO builds_texto VALUES(?,?,?,?)",[(b["nome"],sec,i,x) for i,x in enumerate(ls,1)])
for a in L("habilidades_iniciais"): db.execute("INSERT INTO habilidades_iniciais VALUES(?,?,?,?,?,?)",(a["rank"],a["habilidade"],a["descricao"],a["nota"],a["fonte"],a["confianca"]))
for b in L("builds_outras_fontes"): db.execute("INSERT INTO builds_outras_fontes VALUES(?,?,?,?,?,?,?,?,?,?,?)",(b["fonte_nome"],b["url"],b["personagem"],b["nome"],b["estilo"],"; ".join(b["itens"]),"; ".join(b["itens_fora_do_banco"]),"; ".join(b["habilidades"]),b["equivalente_game8"],b["nota"],b["confianca"]))
for c in L("builds_conferencia"): db.execute("INSERT INTO builds_conferencia VALUES(?,?,?,?,?,?,?,?,?,?,?)",(c["build"],c["tipo"],c["item"],c["resultado"],c["build_atk"],c["build_def"],c["db_atk"],c["db_def"],c["nota"],c["fonte"],c["confianca"]))
for c in L("habilidades_iniciais_cruzamento"): db.execute("INSERT INTO habilidades_iniciais_cruzamento VALUES(?,?,?,?,?,?)",(c["habilidade"],int(c["game8"]),int(c["pc_gamer"]),c["nota"],c["fonte"],c["confianca"]))
for f in L("fontes"): db.execute("INSERT INTO fontes VALUES(?,?,?)",(f["id"],f["nome"],f["url"]))
db.commit()
for t in ["regioes","locais","personagens","faccoes","chefes","armas","habilidades","sistemas","capitulos","armas_abyss_gear","acessorios","abyss_gear","abyss_gear_receitas","consumiveis","ferramentas","coletaveis","conjuntos_armadura","montarias","pets","constelacoes","receitas","receita_ingredientes","manuais","pecas_armadura","pecas_abyss_gear","missoes","subquests","chefes_detalhe","chefes_estrategia","chefes_golpes","chefes_fraquezas","chefes_dicas","missoes_faccao","missoes_pcgamesn","artefatos_selados","cavernas","strongboxes","baus","tesouros_enterrados","itens_escondidos","builds","builds_equipamento","builds_abyss_gear","builds_habilidades","builds_texto","habilidades_iniciais","builds_outras_fontes","builds_conferencia","habilidades_iniciais_cruzamento","fontes"]:
    print(t, db.execute(f"SELECT count(*) FROM {t}").fetchone()[0])
