# Padrão visual do canal

> **REGRA DO TITO (dez/2026), VALE ACIMA DE TUDO NESTE ARQUIVO:** nada de tela feita no código parada (cartela de texto, bilhete, lista, contador) como imagem principal. **Toda cena tem que ser foto ou vídeo real que já existe** e que represente o que o narrador está falando naquele momento. Pode ser ilustrativo (não precisa ser do caso): "ela chega ao trabalho" → vídeo de estacionamento de manhã; "ele foi preso no aeroporto" → vídeo de aeroporto ou de segurança de embarque. Prefira **vídeo** a foto e foto a qualquer coisa gerada. Texto entra só **por cima** do vídeo/foto, pequeno (data, local, nome). Mapa só quando for indispensável, 1 ou 2 por vídeo. O vídeo da Mamta (quase tudo cartela) foi reprovado por isso.
> As licenças continuam: domínio público, CC0, CC BY (ou outra que o Tito aprovar). Nada de IA.

## Referência antiga: Sonia Exelby (a parte de cartelas NÃO vale mais)

Tirado do vídeo final da Sonia Exelby (10:36, 142 cenas). **Todo vídeo novo segue isto.** O código de referência está em `casos/sonia-exelby/proj/src/` (`Scenes.tsx`, `LongVideo.tsx`, `fx.tsx`, `fonts.ts`): copie esse projeto como base.

## Cara geral
- Fundo **quase preto com vinheta quente** (`radial-gradient` #15120d → #040404), grão/`FilmLook` por cima.
- **O vídeo é guiado por texto na tela.** A Sonia tem 103 de 142 cenas (~73%) só de cartela de texto. Foto e clipe entram só onde há material livre bom. Nunca preencher com imagem fraca ou de licença duvidosa.
- Cada cena dura **~4,5 s** (uma frase do roteiro por cena, frases de 5 palavras ou mais).
- Fotos e clipes em **preto e branco**, com uma etiqueta pequena no canto superior esquerdo em fonte de máquina de escrever (ex.: `HAMPSHIRE POLICE`, `GAINESVILLE REG`).

## Tipografia
- **Oswald 700, caixa alta:** títulos grandes e legenda.
- **Special Elite:** subtítulos, etiquetas, cartas e bilhetes (cara de dossiê).

## Mistura de cenas (Sonia)
| tipo | qtd | uso |
|---|---|---|
| `text` | 103 | frase-chave grande + subtítulo pequeno. Datas (`OCTOBER 13`), citações entre aspas (`"WHY ARE YOU HERE?"`), palavras de impacto (`ONE MAN`, `PRIOR ARRESTS`) |
| `photo` | 10 | aéreas USGS, locais, documentos oficiais |
| `map` | 8 | mapa escuro (#0b0f13), estado em destaque amarelo, pinos vermelhos com contorno branco, linha vermelha de trajeto |
| `paper` | 8 | papel creme levemente girado com texto datilografado: mensagens, falas da acusação. Marcar `(PARAPHRASE)` quando for paráfrase |
| `clip` | 5 | Prelinger P&B (viatura à noite, detetives ao telefone) |
| `list` | 4 | itens empilhados, o último em amarelo (`A SHOVEL` / `ROPE`) |
| `count` | 3 | número grande |
| `end` | 1 | pergunta final em amarelo (`COULD THIS HAVE BEEN STOPPED?`) |

## Cores
- Texto principal: branco. Subtítulo: bege `#b8ad92`.
- **Vermelho `#e0322f`/`#ff3b3b`:** perigo, sangue, o criminoso, a palavra falada na legenda.
- **Amarelo `#ffd23f`:** destaque, último item de lista, pergunta final, estado no mapa.
- **Cinza:** frase "apagada", desfecho sombrio (`NO BLOOD`, `PIECE BY PIECE`).

## Legenda
- Embaixo, centralizada, Oswald 700 56px em caixa alta, com uma faixa preta translúcida atrás.
- Até **7 palavras** por vez, sem cruzar frases.
- A palavra que está sendo falada fica **vermelha**, as já faladas ficam brancas e as próximas em cinza 40%.
- Bipe aparece na legenda como `KIL-PIII`.

## Estrutura
- Abre com **data + local** (`OCTOBER 10, 2025` / `SOUTHSEA · ENGLAND`), depois o gancho em citação (`"A WEEKEND WITH MY SISTERS"`).
- 9 blocos. Entre eles vem a cartela `CHAPTER N` + título curto em Oswald com um traço vermelho embaixo. O 1º bloco não tem cartela.
- Termina com uma pergunta ao público em amarelo.

## Áudio
- Mix final em cerca de **−15 LUFS** integrado, pico perto de −1,7 dB.
- Trilha `drone.wav` em volume 0,3, com fade de 1 s na entrada e de 2 s na saída.
