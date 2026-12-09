# Canal dark do Tito: passagem para um chat novo

Se você é o Claude num chat novo, **leia este arquivo inteiro antes de qualquer coisa**. Aqui estão as regras do Tito, como os vídeos são feitos e o que está pendente.

Ative sempre as skills **canal-dark** e **video-dark**. Converse com o Tito em português.

**Padrão visual obrigatório:** leia `PADRAO-VISUAL.md`. Regra principal: toda cena é foto ou vídeo real (pode ser ilustrativo) que representa a fala; nada de cartela parada feita no código. Use `casos/sonia-exelby/proj` só como base técnica (legenda, capítulos, áudio).

---

## 1. Regras do Tito (obrigatórias)

1. **Nada de imagem ou vídeo gerado por IA.** Use só material real com licença livre:
   - domínio público (governo dos EUA: FBI, USGS, NPS/HABS; PD-Art; Prelinger; NARA);
   - CC0 ou CC BY;
   - **não use CC BY-SA nem GFDL**;
   - gráficos desenhados no código (mapas, diagramas, cartelas) são permitidos.
2. **Conteúdo em inglês, para público americano.**
3. **Vídeo longo:** de 10 a 15 min, formato 16:9 (1920x1080, 30 fps), roteiro em **9 blocos** com cartela de capítulo entre eles.
4. **A voz é a do narrador do Tito.** Ele gera os áudios e manda como `narracao-<caso>-01.mp3` … `09.mp3`. **Regra (dez/2026): NÃO gerar voz provisória. Quando o roteiro estiver pronto, PARE e peça ao Tito os 9 áudios definitivos; só depois faça tempos, legenda, cenas e render.**
5. **Regra do "piii":** palavras que desmonetizam (killed, murder, stab, death, die, drowned, molested, abused etc.):
   - no áudio, fica só a 1ª sílaba e o resto é coberto por um bip de 1 kHz;
   - na legenda aparece igual, ex.: `MUR-PIII`;
   - no roteiro, prefira eufemismos para usar poucos bipes.
6. **Nunca usar foto de vítima**, principalmente de criança. Também não usar foto sem licença livre (mugshots de fora da Flórida, fotos da imprensa).
7. **Tom do texto:** sem descrições gráficas nem detalhes sexuais. Casos com suicídio no tema terminam com os telefones de ajuda: 988 nos EUA e Samaritans 116 123 no Reino Unido.
8. **Antes de entregar fatos, confira.** O Tito aceita risco factual quando avisado, mas não invente. Marque o que é paráfrase.
9. **Formato da entrega:**
   - uma versão **leve**, 720p, crf 30, maxrate 300k (~22 MB), para ver no celular;
   - uma versão **YouTube**, 1080p, crf 24, maxrate 1800k;
   - os capítulos (início do bloco − 3 s; o primeiro é 0:00);
   - os créditos.
10. **Na declaração de "conteúdo alterado/sintético" do YouTube, a resposta é "Não".**
11. **Abertura (regra de dez/2026, depois da análise de retenção):** a retenção média era de 2–13% e as pessoas saíam antes de 45 s.
    - A **1ª frase** é o fato mais chocante e específico do caso: o clímax, a descoberta ou a fuga. É o gancho "história sem contexto"; depois volta e conta.
    - Até **7 s** o vídeo confirma a promessa do título e da miniatura.
    - Nada de data, lugar ou "this is the story of…" antes do gancho.
    - As primeiras cenas usam imagem que pareça do caso (aérea da cidade, foto atual), não filme dos anos 50.
12. **Filme antigo:** antes de usar um trecho, confira os quadros. **Não pode haver texto gravado** (título do filme, "CHIEF", "TAGGED!", "ALARM!", lousa escrita) **nem fotos de vítimas ao fundo**. No vídeo da Lauren isso passou e precisou de correção.
13. **Shorts:** de 3 a 5 por vídeo longo, cortados da narração já gravada (sem voz nova), com `canal-dark/shorts/` (`montar_short.py` + `cfg/<id>.json`).
    - Começam pela frase mais forte e têm título fixo no topo.
    - A legenda tem 3 palavras por vez.
    - No final aparece "FULL STORY ON THE CHANNEL".

---

## 2. Como um vídeo é feito (pipeline)

Cada caso fica em `casos/<caso>/`:

- `blocos/b1.txt … b9.txt`: o texto que o narrador lê.
- `roteiro.txt`: uma linha por cena, com frases de pelo menos 5 palavras e sem cruzar blocos. Gere com `python3 ../../scripts/segmentar.py`. Atenção com "John D. Long" e "My time's up.".
- `gen_specs.py`: lista de cenas (uma por linha do roteiro), que gera `proj/src/specs.json`. Tipos de cena:
  - `photo`, `clip`, `text`, `list`, `count`, `paper`, `map`, `end`;
  - `pin`/`pinLabel` para marcar um ponto na foto.
- `proj/`: projeto Remotion, composição `<Caso>Longo` em `src/Root.tsx`.
  - `LongVideo.tsx`: cenas, cartelas de capítulo (lista `CHAPTERS`), legenda palavra por palavra em trechos de 7 palavras, `FilmLook` e trilha `drone.wav`.
  - `Scenes.tsx`: componentes de cena. O `BayMap` muda de caso para caso: planta do museu no Gardner, cruzamento com semáforo na Susan, mapa real com d3-geo + world-atlas/us-atlas na Sonia.

### Passos

```bash
# 0) projeto: copiar o proj de um caso anterior, rodar npm install, trocar o id em Root.tsx
#    (o mapa da Sonia precisa de: npm i d3-geo topojson-client world-atlas us-atlas)
# 1) voz -> tempos -> legenda (pasta com b1.mp3..b9.mp3)
export SSL_CERT_FILE=/root/.ccr/ca-bundle.crt
bash trocar_voz.sh voz-final          # ajustar_voz (VEL 1.0, PAUSA 0.6) + loudnorm + juntar + Whisper small.en + align + montar_timings + trilha
# 2) conferir a transcrição contra o roteiro (difflib). Se o Whisper pular um trecho
#    (já aconteceu 2 vezes), transcrever de novo só a janela e regravar palavras.json,
#    depois rodar de novo align.py + montar_timings.py
# 3) "piii": trocar o texto da palavra em proj/src/timings.json (ex.: MUR-PIII) e rodar bip.py
#    (ele grava proj/public/narracao.wav). MEDIR o envelope de energia de cada palavra
#    e acertar o fim do bip à mão; o fim que o Whisper dá costuma ficar curto.
python3 gen_specs.py
cd proj && npx tsc --noEmit && npx remotion bundle        # o bundle COPIA o public/: refaça depois de mudar o áudio
npx remotion still build <Comp> prev/x.png --frame=N --scale=0.5 --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
npx remotion render build <Comp> out/raw.mp4 --concurrency=4 --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
ffmpeg -i out/raw.mp4 -c:v libx264 -crf 24 -maxrate 1800k -bufsize 3600k -c:a aac -b:a 160k -movflags +faststart out/final-1080p.mp4
ffmpeg -i out/raw.mp4 -vf scale=1280:720 -c:v libx264 -crf 30 -maxrate 300k -bufsize 600k -c:a aac -b:a 96k -movflags +faststart out/final-720p-leve.mp4
```

- O caminho do Chromium e as flags podem mudar no container novo; confira em `/opt/pw-browsers`.
- Os scripts da skill video-dark estão em `scripts/skill-video-dark/`. O `trocar_voz.sh` aponta para o caminho da skill sincronizada; se mudar, ajuste a variável `S`.
- edge-tts precisa de `--proxy "$HTTPS_PROXY"` e de `SSL_CERT_FILE=/root/.ccr/ca-bundle.crt`.

### Onde achar imagens livres

- **Wikimedia Commons:** dá rate limit (429). Use páginas HTML, `action=raw` para ver a licença, `Special:FilePath/...?width=1920` e intervalos longos entre os downloads. Quando o upload.wikimedia bloquear, o **Web Gallery of Art** (wga.hu) serve para pinturas em domínio público.
- **Fotos aéreas USGS (domínio público, funciona sempre):**
  `https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export?bbox=LON1,LAT1,LON2,LAT2&bboxSR=4326&imageSR=3857&size=1920,1080&format=jpg&f=image`
- **Filmes Prelinger (archive.org, domínio público):** "Your Police" (1953), id `your_police`. Trechos bons:
  - viatura à noite: 213–219 s;
  - policiais com lanternas: 226–232 s;
  - detetives ao telefone: **431.6–436 s** (antes de 431 aparece o título "BUNCO");
  - mapa: 498.5–503 s;
  - para-brisa: 257 s.
- **Mapas:** world-atlas (Natural Earth) e us-atlas (Census), ambos em domínio público.
- **Library of Congress e gardnermuseum.org:** bloqueiam (403).
- **Fotos do governo da Flórida:** em geral são de domínio público (PD-FLGov).

Os créditos e as fontes de cada caso estão em `casos/*/proj/CREDITOS.md`, `fontes.txt` e `licencas.txt`. As imagens e os clipes **não estão no repositório** (são grandes demais): baixe de novo pelas fontes listadas.

---

## 3. Situação de cada caso

| Caso | Situação | Pendente |
|---|---|---|
| Alcatraz (1962) | Entregue com a voz do narrador (1080p + leve) | Analytics: CTR 1,4% (problema de embalagem). Teste A/B de thumbnails feito (`referencias/thumbs-alcatraz/`) |
| D.B. Cooper | Entregue com a voz do narrador, **9:43** | Foi oferecido um bloco extra para passar de 10 min; o Tito não respondeu |
| Gardner Museum Heist | Entregue com **voz provisória** (9:49) | **Esperando os 9 mp3 do narrador** (`narracao-gardner-01..09`). Quando chegarem: `trocar_voz.sh`, render e capítulos novos |
| Susan Smith | Entregue com a voz do narrador (10:21), "piii" em 5 palavras | **Refazer o render**: o clipe `detetives.mp4` começa com o título "BUNCO" (~2 s). Cortar de novo de 431.6 s (ver acima), rodar o bundle e renderizar |
| Mamta Kafle Bhatt (Virginia, 2024) | Feito com **voz provisória** (9:40), 2 "piii" (murder) | **Esperando os 9 mp3 do narrador** (`narracao-mamta-01..09`, texto em `casos/mamta-kafle/ROTEIRO-MAMTA-VOZ.md`). Quando chegarem: `trocar_voz.sh`, piii (ajuste manual em `bip.py`, `OVR`), render e capítulos novos |
| Sonia Exelby / Dwain Hall | **Entregue a versão final** com a voz do narrador (10:36), 8 "piii" | Nada |
| Hwaseong (short) | Entregue | — |

Os capítulos finais estão em `casos/*/CAPITULOS*.txt`.

---

## 4. Outros materiais

- `referencias/guia-analise-youtube.png`: tabela de análise de métricas do YouTube, com problemas e soluções.
- `referencias/thumbs-alcatraz/`: as 3 thumbnails do teste A/B.
- `scripts/`: alinhamento (`align.py`), busca no Commons (`cs.py`, `cat.py`, `lic.py`), voz, "piii" (`bip.py`, `censurar.py`).
