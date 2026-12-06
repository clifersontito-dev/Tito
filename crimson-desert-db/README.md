# Crimson Desert — Database

Banco de conhecimento sobre **Crimson Desert** (Pearl Abyss, lançado em 19/03/2026), montado a partir de pesquisa na web em 06/12/2026.

## Estrutura
- `dados/*.json` — fonte da verdade, editável à mão
- `build_db.py` — gera `crimson_desert.sqlite` (`python3 build_db.py`)
- Cada registro tem `confianca` (alta/media/baixa) porque as fontes são majoritariamente wikis de fãs e **divergem entre si**.

## Cobertura atual (v0.1 — esqueleto)
Jogo, regiões, personagens, facções, chefes, armas (exemplos), habilidades, montarias, sistemas, fontes.

## Lacunas conhecidas (próximos passos)
- **Chefes**: fontes citam 14 a 90; temos só 7. Falta lista completa.
- **Armas/armaduras**: stats conflitam entre sites; só exemplos. Falta armadura, itens, receitas, comidas.
- **Habilidades**: só ramo Verde parcialmente; faltam Azul e Vermelho e os custos.
- **Montarias**: contagem 9 vs 58 não resolvida.
- **Missões, NPCs, lojas, coordenadas do mapa**: não coletados.
- Nada foi verificado dentro do jogo. Dados de DLC e roadmap vêm de fontes secundárias.

## Conflitos entre fontes
Nexus do Abismo (11 vs 12 em Hernand; soma 46 vs total 47), local da Queen Bismuth Oreback Crab, ataque da Absolute Justice Greatsword (20/17/45), nº de montarias, nº de chefes, onde obter a vara de pesca.
