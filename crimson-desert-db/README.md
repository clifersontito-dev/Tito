# Crimson Desert — Database

Banco de conhecimento sobre **Crimson Desert** (Pearl Abyss, lançado em 19/03/2026), montado a partir de pesquisa na web em 06/12/2026.

## Estrutura
- `dados/*.json` — fonte da verdade, editável à mão
- `build_db.py` — gera `crimson_desert.sqlite` (`python3 build_db.py`)
- Cada registro tem `confianca` (alta/media/baixa) porque as fontes são majoritariamente wikis de fãs e **divergem entre si**.

## Cobertura atual (v0.2)
Jogo, regiões, personagens, facções, chefes (92: 91 do Game8 + 1 de outra fonte), capítulos da história 46 missões principais com subquests e 186 missões de facção (33 facções), 280 armas com stats (ATK/DEF, velocidades, crítico, raridade, Abyss Gear, 152 encaixes), 48 conjuntos de armadura e 288 peças com DEF/ATK, efeitos e Abyss Gear (165 encaixes), 74 acessórios, 67 Abyss Gear, 59 consumíveis, 20 ferramentas, 155 coletáveis, 20 pets, 13 constelações, 330 receitas com ingredientes (e estação) e 69 Crafting Manuals/receitas com local de obtenção, 282 habilidades (Kliff 120, Damiane 90, Oongka 72) com ramo, requisito e nível máximo, montarias (14 de 25-29), sistemas, fontes.

## Lacunas conhecidas (próximos passos)
- **Chefes**: tabela do Game8 tem 91 linhas (27 de campanha, 64 opcionais), embora o texto da página diga 87; GameRant diz 75 e thegameswiki 76. Algumas linhas podem ser variantes (ex.: Lava Myurdin). Falta cruzar com Beebom/GameRant, e preencher HP, fraquezas e estratégia. Várias linhas têm recompensa `None`/`?`.
- **Armas**: stats do Game8 são ATK/DEF base (sem refinamento). 'Axe of the Apocalypse' tem ATK 99999 (item de final de jogo/placeholder). 67 armas marcadas como únicas; 'como obter' só nelas. Páginas de armas 'Special' e Kuku trazem custo de receita em `nota`.
- **Receitas**: 330 do crimsondesert.app (fansite, confiança baixa; não cruzado). 77 têm lista de ingredientes **truncada** (a página mostra '…'; `ingredientes_truncados=1`). Estações: Witch 202, cauldron 36, cooking tool 34, anvil 27, bonfire 24, smithy 4 e outras. Receitas '(+0)' na estação Witch são melhorias de Abyss Gear. Ingredientes genéricos como 'Any Fruit' não foram resolvidos para itens. Nenhuma receita de forja de armas/armaduras dedicada foi confirmada. thegameswiki, keengamer e crimsondesertwiki.net bloquearam acesso automatizado, e The Gamer não respondeu (dyes). 69 manuais do Game8 (Crafting Book 37, Food Recipe 27, Alchemy 2, outros); 43 se ligam a uma receita pelo nome; os volumes 'of the World' liberam várias receitas e não foram desmembrados.
- **Armaduras**: 288 peças (elmo 83, peitoral 71, botas 58, luvas 56, capa 20) com stats do Game8. Ligação peça→conjunto: 121 pela página do conjunto, 55 inferidas pelo nome (`conjunto_origem`), 112 sem conjunto (avulsas ou de conjuntos sem página). 19 dos 48 conjuntos não têm página própria no Game8, então só têm as peças inferidas. Faltam como obter/receita das peças. Valores são base, sem refinamento (a mesma peça pode aparecer com DEF/ATK diferentes entre sites). Acessórios têm só DEF/ATK e extras em texto livre.
- **Itens**: elixires só 2 (a página do Game8 está incompleta; há outros como Freya's Elixir nos chefes). Falta tinturas (só 1 manual), itens-chave e Ship Parts. Pets: só local e comida favorita (17 de 20 têm comida), sem como domar passo a passo. Constelações: texto de local do Game8, sem coordenadas.
- **Habilidades**: 282 do Game8. O Game8 não informa a cor do ramo; ela foi **derivada da ordem da lista** (raízes Stamina/Spirit/Health) e confirmada contra o Beebom para Kliff. Kliff: 48 azuis, 30 verdes, 19 vermelhas, 1 central (Falling Palm) e 22 `Indefinido` (aparecem depois do fim do ramo vermelho; pelos nomes, como Iron Fists, Tiger's Fury e Tactical Stab, parecem azuis, mas não foi confirmado). Damiane: 17 indefinidas. Oongka: lista sem raiz 'Stamina', então o início do ramo azul foi inferido (confiança baixa). Fextralife contava ~37 azuis e ~29 verdes para Kliff (Game8 tem 48/30). Faltam custo em Abyss Artifacts por nível e os efeitos numéricos.
- **Montarias**: total 25 vs 29 (e 9/58 em fontes antigas); faltam várias e as de wyvern/dragão têm origem conflitante.
- **Cruzamento de missões**: VULKK (~849 side quests) e thegameswiki **bloqueiam acesso automatizado** (Cloudflare/Vercel); não foram usados. PCGamesN cobre só Prólogo–Cap. 5: 75 nomes em lista corrida (tabela `missoes_pcgamesn`), dos quais 13 batem com missões principais e 12 com subquests do Game8; 50 são nomes novos (provavelmente subquests/secundárias, sem classificação confiável). A segmentação dos nomes foi feita à mão e 'Kilnden workshop' pode ser local, não missão. Game8 tem 'Uninvited Guest' e 'Black and White' (Cap. 5) que o PCGamesN não lista. Para ampliar, pedir ao Tito exportar as páginas do VULKK manualmente.
- **Missões de facção**: 186 do Game8 (só nome, facção e recompensa; sem local/objetivo; 'None' em muitas). O VULKK lista ~849 side quests, então a cobertura é parcial. Falta cruzar com VULKK e thegameswiki.
- **Facções**: 33 nomes, mas só 9 têm tipo/descrição.
- **Missões principais**: só as 46 principais (Game8) e nomes de subquests. Faltam descrição, objetivos e recompensas. Nomes divergem entre fontes (ex.: prólogo 'Unknown Space' no Game8 vs 'The Great Unknown' no VULKK). Missões 11 e 13 têm separação nome/subquest inferida.
- **Missões, NPCs, lojas, coordenadas do mapa**: não coletados.
- Nada foi verificado dentro do jogo. Dados de DLC e roadmap vêm de fontes secundárias.

## Conflitos entre fontes
Nexus do Abismo (11 vs 12 em Hernand; soma 46 vs total 47), local da Queen Bismuth Oreback Crab, ataque da Absolute Justice Greatsword (20/17/45; Game8 resolve: 45), nº de montarias, nº de chefes (75/76/87/91), origem de wyvern/dragão/ATAG, defesa da capa Ashad Plate (1 vs 12), onde obter a vara de pesca.
