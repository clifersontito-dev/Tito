#!/usr/bin/env python3
"""Gera site/index.html (arquivo único, abre com duplo clique) a partir de crimson_desert.sqlite.
Uso: python3 build_db.py && python3 build_site.py"""
import json, sqlite3, pathlib
D = pathlib.Path(__file__).parent
db = sqlite3.connect(D / "crimson_desert.sqlite")

TAB = {  # tabela: (nome amigável, descrição, coluna de filtro, coluna de título)
 "chefes": ("Chefes", "Todos os chefes conhecidos, com região, local, missão e recompensa.", "regiao", "nome"),
 "personagens": ("Personagens", "Personagens do jogo e seus papéis.", "faccao", "nome"),
 "faccoes": ("Facções", "Grupos e facções do mundo de Pywel.", "tipo", "nome"),
 "regioes": ("Regiões", "As regiões do mapa.", None, "nome"),
 "armas": ("Armas", "280 armas com ataque, velocidade, crítico e como obter.", "categoria", "nome"),
 "conjuntos_armadura": ("Conjuntos de armadura", "Conjuntos completos e quem pode usar.", None, "nome"),
 "pecas_armadura": ("Peças de armadura", "Cada peça com defesa, ataque e efeitos.", "slot", "nome"),
 "acessorios": ("Acessórios", "Anéis, brincos, colares e capas.", "tipo", "nome"),
 "abyss_gear": ("Abyss Gear", "Encaixes do Abismo: efeito, nível e receita.", "categoria", "nome"),
 "consumiveis": ("Comidas e elixires", "Consumíveis e seus efeitos.", "categoria", "nome"),
 "receitas": ("Receitas", "Receitas de criação com ingredientes.", "estacao", "nome"),
 "manuais": ("Manuais de criação", "Crafting Manuals e onde achar.", "tipo", "nome"),
 "ferramentas": ("Ferramentas", "Ferramentas e para que servem.", None, "nome"),
 "coletaveis": ("Coletáveis", "Itens para colecionar e como obter.", "tipo", "nome"),
 "montarias": ("Montarias", "Cavalos e outras montarias.", "tipo", "nome"),
 "pets": ("Pets", "Companheiros e onde achar.", "tipo", "nome"),
 "constelacoes": ("Constelações", "Constelações para examinar.", None, "nome"),
 "capitulos": ("Capítulos", "Os capítulos da história.", None, "titulo"),
 "missoes": ("Missões principais", "A história principal, em ordem.", "capitulo", "nome"),
 "missoes_faccao": ("Missões de facção", "Missões de cada facção e recompensa.", "faccao", "nome"),
 "missoes_pcgamesn": ("Missões (PCGamesN)", "Lista de uma segunda fonte, cruzada com o Game8.", "capitulo", "nome"),
 "builds": ("Builds do Game8", "As 12 builds do Game8: clique para ver armas, armadura, Abyss Gear e habilidades.", "personagem", "nome"),
 "builds_outras_fontes": ("Builds de outras fontes", "Builds de outros sites, com aviso do que não bate com o banco.", "personagem", "nome"),
 "builds_conferencia": ("Conferência das builds", "Peças das builds comparadas com as tabelas de equipamento.", "resultado", "item"),
 "habilidades_iniciais": ("Melhores habilidades iniciais", "As 10 habilidades para pegar cedo, segundo o Game8.", None, "habilidade"),
 "habilidades_iniciais_cruzamento": ("Habilidades iniciais: Game8 x PC Gamer", "Onde as duas fontes concordam.", None, "habilidade"),
 "habilidades": ("Habilidades", "282 habilidades de Kliff, Damiane e Oongka.", "personagem", "nome"),
 "sistemas": ("Sistemas do jogo", "Como funcionam os sistemas do jogo.", None, "sistema"),
 "itens_escondidos": ("Itens escondidos", "Ouro, bolsa +10, mapas do tesouro e outros itens especiais.", "categoria", "item"),
 "artefatos_selados": ("Artefatos selados", "141 Sealed Abyss Artifacts e onde estão.", "serie", "desafio"),
 "cavernas": ("Cavernas", "97 cavernas por tipo e região.", "tipo", "nome"),
 "strongboxes": ("Strongboxes", "Cofres com puzzle: onde estão, solução e recompensa.", None, "nome"),
 "baus": ("Baús", "Baús de tesouro e baús comuns (descrição do local).", "tipo", "id"),
 "tesouros_enterrados": ("Tesouros enterrados", "Baús enterrados e mapas do tesouro.", "categoria", "item"),
 "fontes": ("Fontes", "De onde vêm os dados.", None, "nome"),
}
GRUPOS = [
 ("Chefes e mundo", ["chefes","personagens","faccoes","regioes"]),
 ("Equipamentos", ["armas","conjuntos_armadura","pecas_armadura","acessorios","abyss_gear"]),
 ("Itens", ["consumiveis","receitas","manuais","ferramentas","coletaveis","montarias","pets","constelacoes"]),
 ("Missões", ["capitulos","missoes","missoes_faccao","missoes_pcgamesn"]),
 ("Builds", ["builds","builds_outras_fontes","builds_conferencia","habilidades_iniciais","habilidades_iniciais_cruzamento"]),
 ("Escondidos", ["itens_escondidos","artefatos_selados","cavernas","strongboxes","baus","tesouros_enterrados"]),
 ("Habilidades e sistemas", ["habilidades","sistemas"]),
 ("Sobre os dados", ["fontes"]),
]
LISTA = {
 "chefes":["nome","regiao","local","tipo","recompensa","confianca"],
 "armas":["nome","categoria","ataque","defesa","vel_ataque","taxa_critica","raridade"],
 "pecas_armadura":["nome","slot","defesa","ataque","conjunto"],
 "acessorios":["nome","tipo","defesa","ataque","extra"],
 "abyss_gear":["nome","categoria","nivel","efeito"],
 "consumiveis":["nome","categoria","efeitos","preco_venda"],
 "receitas":["nome","estacao","efeito"],
 "builds":["nome","personagem","estilo","confianca"],
 "builds_outras_fontes":["nome","personagem","fonte_nome","equivalente_game8","confianca"],
 "builds_conferencia":["build","item","tipo","resultado","build_atk","db_atk"],
 "habilidades":["nome","personagem","ramo","requisito","max_nivel"],
 "missoes_faccao":["nome","faccao","recompensa"],
 "itens_escondidos":["item","categoria","localizacao","confianca"],
 "artefatos_selados":["desafio","serie","localizacao"],
 "cavernas":["nome","tipo","regiao","descricao"],
 "strongboxes":["nome","recompensa","localizacao"],
 "baus":["tipo","localizacao"],
 "tesouros_enterrados":["item","categoria","descricao"],
 "habilidades_iniciais":["rank","habilidade","descricao"],
 "habilidades_iniciais_cruzamento":["habilidade","game8","pc_gamer","nota"],
 "missoes":["ordem","capitulo","nome"],
 "capitulos":["ordem","capitulo","titulo"],
 "fontes":["nome","url"],
}
def rel(tabela, filho, pai, titulo, esconder=()): return {"tabela":tabela,"filho":filho,"pai":pai,"titulo":titulo,"esconder":list(esconder)}
REL = {
 "chefes":[rel("chefes_detalhe","chefe","nome","Guia detalhado"),rel("chefes_estrategia","chefe","nome","Estratégia"),rel("chefes_golpes","chefe","nome","Golpes"),rel("chefes_fraquezas","chefe","nome","Fraquezas e notas"),rel("chefes_dicas","chefe","nome","Dicas")],
 "armas":[rel("armas_abyss_gear","arma","nome","Abyss Gear encaixados")],
 "pecas_armadura":[rel("pecas_abyss_gear","peca","nome","Abyss Gear encaixados")],
 "conjuntos_armadura":[rel("pecas_armadura","conjunto","nome","Peças do conjunto",["conjunto_origem"])],
 "abyss_gear":[rel("abyss_gear_receitas","gear","nome","Receita",["truncada"]),rel("armas_abyss_gear","gear","nome","Armas que usam"),rel("pecas_abyss_gear","gear","nome","Peças que usam")],
 "receitas":[rel("receita_ingredientes","receita","nome","Ingredientes")],
 "missoes":[rel("subquests","missao_ordem","ordem","Subquests")],
 "regioes":[rel("locais","regiao_id","id","Locais")],
 "faccoes":[rel("missoes_faccao","faccao","nome","Missões da facção")],
 "builds":[rel("builds_equipamento","build","nome","Equipamento",["ordem"]),rel("builds_abyss_gear","build","nome","Abyss Gear das peças"),rel("builds_habilidades","build","nome","Habilidades",["ordem","indentacao"]),rel("builds_texto","build","nome","Explicações",["ordem"]),rel("builds_conferencia","build","nome","Conferência com o banco")],
 "capitulos":[rel("missoes","capitulo","capitulo","Missões do capítulo")],
}
COLS = {"vel_ataque":"Vel. de ataque","vel_movimento":"Vel. de movimento","taxa_critica":"Crítico","preco_venda":"Preço de venda","como_obter":"Como obter","nexus_abismo":"Abyss Nexus","encaixa_em":"Encaixa em","usado_em_armas":"Usado em armas","usado_em_pecas":"Usado em peças","categoria_origem":"Origem da categoria","local_texto":"Local (texto)","guia_game8":"Guia no Game8","barras_de_vida":"Barras de vida","capitulo_pywel":"Capítulo (Pywel)","hp_fonte":"Fonte do HP","build_atk":"ATK na build","build_def":"DEF na build","db_atk":"ATK no banco","db_def":"DEF no banco","pc_gamer":"PC Gamer","game8":"Game8","itens_fora_do_banco":"Itens que não existem no banco","equivalente_game8":"Equivale no Game8","fonte_nome":"Fonte","max_nivel":"Nível máx.","ramo_origem":"Origem do ramo","ramo_provavel":"Ramo provável","vel_ataque":"Vel. de ataque","nivel":"Nível","tipo_geral":"Tipo geral","unica":"Única","qtd":"Qtd.","stats":"Atributos","solucao":"Solução","recompensa":"Recompensa","localizacao":"Localização","descricao":"Descrição","regiao":"Região","missao":"Missão","habilidade":"Habilidade","indentacao":"Indentação","arvore":"Árvore","confianca":"Confiança","fonte":"Fonte","nota":"Nota","tipo":"Tipo","nome":"Nome","efeito":"Efeito","efeitos":"Efeitos","ataque":"Ataque","defesa":"Defesa","raridade":"Raridade","categoria":"Categoria","personagem":"Personagem","personagens":"Personagens","faccao":"Facção","ordem":"Ordem","capitulo":"Capítulo","titulo":"Título","secao":"Seção","texto":"Texto","estilo":"Estilo","itens":"Itens","habilidades":"Habilidades","resultado":"Resultado","gear":"Abyss Gear","receita":"Receita","ingrediente":"Ingrediente","estacao":"Estação","ramo":"Ramo","requisito":"Requisito","padrao":"Padrão","serie":"Série","desafio":"Desafio","golpe":"Golpe","detalhe":"Detalhe","drops":"Drops","hp":"HP","local":"Local","extra":"Extra","slot":"Peça","conjunto":"Conjunto","conjunto_origem":"Origem do conjunto","comida_favorita":"Comida favorita","obtencao":"Como obter","uso":"Uso","item":"Item","familia":"Família","fontes":"Fontes","habilidades_desbloqueadas":"Habilidades desbloqueadas","truncada":"Truncada","rank":"Posição","id":"Nº","url":"Endereço"}
tabelas = {}
for t in TAB:
    cols = [c[1] for c in db.execute(f"pragma table_info({t})")]
    tabelas[t] = {"cols": cols, "rows": [list(r) for r in db.execute(f"select * from {t}")]}
for t in ("abyss_gear_receitas","armas_abyss_gear","pecas_abyss_gear","chefes_detalhe","chefes_estrategia","chefes_golpes","chefes_fraquezas","chefes_dicas","receita_ingredientes","subquests","locais","builds_equipamento","builds_abyss_gear","builds_habilidades","builds_texto"):
    cols = [c[1] for c in db.execute(f"pragma table_info({t})")]
    tabelas[t] = {"cols": cols, "rows": [list(r) for r in db.execute(f"select * from {t}")]}

# ---- Tradução pt-BR (nomes próprios continuam em inglês, como no jogo) ----
import re
TR = json.loads((D / "dados" / "traducao_pt.json").read_text(encoding="utf-8"))
REGRAS = [  # códigos de atributos e efeitos curtos (aplicados só nas colunas de REGRA_COLS)
 (r"ATK\s*Spd|ATK SPD|Atk Speed|Attack Speed", "Vel. de ataque"), (r"\bATK\b|\bAtk\b", "ATQ"), (r"\bCRIT\b", "Crít."),
 (r"Crit\. Hit Chance|Critical Rate|Crit Rate", "Taxa de Crítico"),
 (r"Lightning Res(?:istance)?|Light RES", "Res. a Raio"), (r"Fire Res(?:istance)?|Fire RES", "Res. a Fogo"), (r"Ice Res(?:istance)?|Ice RES", "Res. ao Gelo"),
 (r"Movement Spd|Movement Speed|Move Spd|Move SPD", "Vel. de movimento"), (r"Guard Rate", "Taxa de guarda"),
 (r"Daze Immunity", "Imunidade a Atordoamento"), (r"Confusion Immunity", "Imunidade a Confusão"), (r"Brimstone Immunity", "Imunidade a Brimstone"),
 (r"Tinnitus Immunity", "Imunidade a Zumbido"), (r"Bee Swarm Immunity", "Imunidade a Enxame de Abelhas"),
 (r"Special Effect", "Efeito especial"), (r"Detect Ore", "Detecta minério"), (r"Detect Treasure", "Detecta tesouro"),
 (r"Increases? [Mm]ax(?:imum)? [Bb]reathing by", "Aumenta a respiração máx. em"), (r"Increases? [Mm]ax(?:imum)? [Bb]reathing", "Aumenta a respiração máx."),
 (r"Swim Speed Multiplier", "Multiplicador de vel. de nado"), (r"chance to disarm enemies on hit", "de chance de desarmar inimigos ao acertar"),
 (r"chance to gather additional items", "de chance de coletar itens adicionais"), (r"chance to not consume arrows", "de chance de não consumir flechas"),
 (r"\+2 Trust Gain", "+2 de ganho de Confiança"), (r"every second", "por segundo"), (r"\bHealth\b", "Vida"), (r"\bDEF\b", "DEF"),
 (r"\(([0-9]+) sec\)", r"(\1 s)"), (r"\(([0-9]+) mins?\)", r"(\1 min)"), (r"(\d)\.(\d)", r"\1,\2"),
]
REGRAS_REQ = [(r"^both ", "ambas: "), (r" and ", " e ")]
REGRA_COLS = {("builds_equipamento","stats"),("pecas_armadura","efeitos"),("acessorios","extra"),("consumiveis","efeitos"),("builds_abyss_gear","efeito")}
def traduz(t, cols, rows):
    idx = [(i, (t, c) in REGRA_COLS) for i, c in enumerate(cols)]
    for r in rows:
        for i, regra in idx:
            v = r[i]
            if not isinstance(v, str): continue
            if v in TR: r[i] = TR[v]
            elif (t, cols[i]) == ("habilidades", "requisito"):
                for pat, rep in REGRAS_REQ: v = re.sub(pat, rep, v)
                r[i] = v
            elif regra:
                for pat, rep in REGRAS: v = re.sub(pat, rep, v)
                r[i] = v
for t, v in tabelas.items(): traduz(t, v["cols"], v["rows"])
meta = {
 "tabelas": {t: {"nome": v[0], "desc": v[1], "filtro": v[2]} for t, v in TAB.items()},
 "titulo": {t: v[3] for t, v in TAB.items()},
 "grupos": [{"nome": g, "tabelas": ts} for g, ts in GRUPOS],
 "colunas_lista": LISTA, "colunas": COLS, "relacoes": REL,
}
assert {t for _, ts in GRUPOS for t in ts} == set(TAB), "tabela faltando no menu"
data = json.dumps({"meta": meta, "tables": tabelas}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
out = (D / "site" / "template.html").read_text(encoding="utf-8").replace("__DATA__", data)
(D / "site" / "index.html").write_text(out, encoding="utf-8")
print("site/index.html", round(len(out.encode())/1e6, 2), "MB")
