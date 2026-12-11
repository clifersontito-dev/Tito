import { AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { headFont, LIME } from "./fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FONT = { fontFamily: headFont, fontWeight: 800, fontStyle: "italic" } as const;

type Line = { t: string; lime?: boolean; at?: number };
type Scene = { phone?: boolean; first?: boolean; clip: string; start?: number; pos?: string; frames: number; lines: Line[]; kicker?: string; size?: number };

// Anúncio ~20 s. Sem preço e sem marca: só categorias de produto.
const SCENES: Scene[] = [
  // Tempos amarrados à narração (palavras medidas com Whisper). Voz entra 0,1 s depois do início.
  // 1. GANCHO: "Pare de pagar caro pra se vestir bem."
  { first: true, clip: "33029", pos: "50% 40%", frames: 70, size: 124, lines: [{ t: "PARE DE PAGAR CARO" }, { t: "PRA SE VESTIR BEM.", lime: true, at: 33 }] },
  // 2. "Quem tem estilo sabe onde achar."
  { clip: "28888", start: 20, pos: "62% 50%", frames: 73, size: 124, lines: [{ t: "QUEM TEM ESTILO" }, { t: "SABE ONDE ACHAR.", lime: true, at: 26 }] },
  // 3. "Relógio, terno, camisa, tênis, perfume."
  { clip: "44070", start: 0, pos: "88% 50%", frames: 20, kicker: "01 / 05", size: 150, lines: [{ t: "RELÓGIOS", lime: true }] },
  { clip: "40603", start: 20, pos: "50% 30%", frames: 16, kicker: "02 / 05", size: 150, lines: [{ t: "TERNOS SLIM", lime: true }] },
  { clip: "40587", start: 40, pos: "50% 35%", frames: 18, kicker: "03 / 05", size: 150, lines: [{ t: "CAMISAS", lime: true }] },
  { clip: "3525", start: 20, pos: "50% 60%", frames: 15, kicker: "04 / 05", size: 150, lines: [{ t: "TÊNIS E SAPATOS", lime: true }] },
  { clip: "20766", start: 25, pos: "75% 50%", frames: 29, kicker: "05 / 05", size: 150, lines: [{ t: "PERFUMES", lime: true }] },
  // 4. "Achadinhos novos..." — homem pega o celular, depois o feed real do grupo (vídeo do Tito, acelerado)
  { clip: "4805", start: 30, pos: "55% 45%", frames: 29, size: 112, lines: [{ t: "ACHADINHOS NOVOS", at: 0 }] },
  // 5. feed do grupo; pausa da voz estendida em 2 s ("grupo." ... "Sem perder tempo garimpando.")
  { phone: true, clip: "feed", frames: 161, size: 112, lines: [{ t: "ACHADINHOS NOVOS", at: 0 }, { t: "TODO DIA NO GRUPO.", lime: true, at: 2 }] },
];
const CTA_FRAMES = 175; // "Entre no grupo do WhatsApp" entra em 0; "Clique em Saiba mais" em 54 (14,2 s)
export const TOTAL_FRAMES = SCENES.reduce((a, s) => a + s.frames, 0) + CTA_FRAMES;

const TextLine: React.FC<{ t: string; lime?: boolean; delay: number; size: number }> = ({ t, lime, delay, size }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [delay, delay + (delay === 0 ? 3 : 8)], [delay === 0 ? 0.6 : 0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        ...FONT, fontSize: size, lineHeight: 1.0, whiteSpace: "nowrap", color: lime ? LIME : "#fff",
        opacity: p, translate: `0 ${(1 - p) * 46}px`, scale: `${1 + (1 - p) * 0.12}`, transformOrigin: "left center",
        textTransform: "uppercase", textShadow: "0 6px 26px rgba(0,0,0,0.9), 0 0 5px #000",
      }}
    >
      {t}
    </div>
  );
};

const l_at = (l: Line, i: number, first?: boolean) => l.at ?? (first ? i * 5 : 2 + i * 6);

const SceneView: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, s.frames], [1.04, 1.16], clamp);
  const flash = s.first ? 0 : interpolate(f, [0, 5], [0.55, 0], clamp);
  const out = interpolate(f, [s.frames - 3, s.frames], [1, 0.0], clamp);
  if (s.phone) return <PhoneScene s={s} />;
  return (
    <AbsoluteFill style={{ background: "#000", opacity: Math.max(out, 0.0001) }}>
      <AbsoluteFill style={{ scale: `${zoom}` }}>
        <OffthreadVideo
          src={staticFile(`clips/${s.clip}.mp4`)}
          startFrom={s.start ?? 0}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: s.pos }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.4) 36%, rgba(0,0,0,0) 62%)" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <div style={{ position: "absolute", left: 70, right: 70, bottom: 380, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        {s.kicker ? (
          <div style={{ ...FONT, fontSize: 48, color: "#fff", letterSpacing: 4, marginBottom: 6, textShadow: "0 3px 12px #000" }}>{s.kicker}</div>
        ) : null}
        <div style={{ width: 130, height: 12, background: LIME, marginBottom: 22, borderRadius: 4 }} />
        {s.lines.map((l, i) => (
          <TextLine key={i} t={l.t} lime={l.lime} delay={l_at(l, i, s.first)} size={s.size ?? 120} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Cena do celular: feed real do grupo dentro de um aparelho, com o mesmo fundo desfocado
const PhoneScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const swap = 112; // "Sem perder tempo garimpando." (voz volta em 12,7 s)
  const pop = interpolate(f, [0, 8], [0.94, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const float = Math.sin(f / 18) * 6;
  const l1 = interpolate(f, [swap - 6, swap], [1, 0], clamp);
  const l2 = interpolate(f, [swap, swap + 8], [0, 1], clamp);
  const out = interpolate(f, [s.frames - 3, s.frames], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#050505", opacity: Math.max(out, 0.0001) }}>
      <AbsoluteFill style={{ filter: "blur(46px) brightness(0.45) saturate(1.2)", scale: "1.5" }}>
        <OffthreadVideo src={staticFile("clips/feed.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 38%, rgba(198,240,0,0.16) 0%, rgba(0,0,0,0) 55%)" }} />
      <div
        style={{
          boxSizing: "border-box", position: "absolute", left: 236, top: 190 + float, width: 580 + 28, height: 1027 + 28, borderRadius: 78, background: "#0b0b0b",
          border: `4px solid ${LIME}`, boxShadow: "0 0 80px rgba(198,240,0,0.35), 0 30px 80px rgba(0,0,0,0.8)", scale: `${pop}`, overflow: "hidden", padding: 10,
        }}
      >
        <div style={{ width: 580, height: 1027, borderRadius: 66, overflow: "hidden", background: "#000" }}>
          <OffthreadVideo src={staticFile("clips/feed.mp4")} muted style={{ width: 580, height: 1027, objectFit: "cover" }} />
        </div>
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.5) 14%, rgba(0,0,0,0) 26%)" }} />
      <div style={{ position: "absolute", left: 70, right: 70, bottom: 360, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        <div style={{ position: "relative", height: 112 * 2 + 40, width: "100%" }}>
          <div style={{ position: "absolute", left: 0, top: 0, opacity: l1 }}>
            <div style={{ width: 130, height: 12, background: LIME, marginBottom: 14, borderRadius: 4 }} />
            {s.lines.map((l, i) => (
              <TextLine key={i} t={l.t} lime={l.lime} delay={l_at(l, i, true)} size={s.size ?? 112} />
            ))}
          </div>
          <div style={{ position: "absolute", left: 0, top: 0, opacity: l2 }}>
            <div style={{ width: 130, height: 12, background: LIME, marginBottom: 14, borderRadius: 4 }} />
            <div style={{ ...FONT, fontSize: 112, lineHeight: 1.0, color: "#fff", whiteSpace: "nowrap", textShadow: "0 6px 26px rgba(0,0,0,0.9)" }}>SEM PERDER TEMPO</div>
            <div style={{ ...FONT, fontSize: 112, lineHeight: 1.0, color: LIME, whiteSpace: "nowrap", textShadow: "0 6px 26px rgba(0,0,0,0.9)" }}>GARIMPANDO.</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const pop = interpolate(f, [0, 14], [0.55, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  const pulse = 1 + 0.045 * Math.sin(f / 3.5);
  const bounce = Math.sin(f / 4) * 14;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 36%, #232323 0%, #050505 72%)", alignItems: "center" }}>
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 6], [0.6, 0], clamp) }} />
      <Img src={staticFile("logo.png")} style={{ width: 720, marginTop: 230, scale: `${pop}`, opacity: interpolate(f, [0, 6], [0, 1], clamp), borderRadius: 48, boxShadow: "0 0 90px rgba(198,240,0,0.35)" }} />
      <div style={{ marginTop: 56, textAlign: "center", opacity: interpolate(f, [3, 11], [0, 1], clamp), translate: `0 ${interpolate(f, [3, 11], [24, 0], clamp)}px` }}>
        <div style={{ ...FONT, fontSize: 92, color: "#fff", whiteSpace: "nowrap", lineHeight: 1.02 }}>ENTRE NO GRUPO</div>
        <div style={{ ...FONT, fontSize: 92, color: LIME, whiteSpace: "nowrap", lineHeight: 1.02 }}>DO WHATSAPP</div>
      </div>
      <div
        style={{
          marginTop: 54, padding: "28px 80px", background: LIME, color: "#000", borderRadius: 26, whiteSpace: "nowrap",
          ...FONT, fontSize: 92, scale: `${f < 54 ? 1 : pulse}`, opacity: interpolate(f, [52, 58], [0, 1], clamp), boxShadow: "0 0 70px rgba(198,240,0,0.5)",
        }}
      >
        CLIQUE EM SAIBA MAIS
      </div>
      <div style={{ marginTop: 26, ...FONT, fontSize: 96, color: LIME, translate: `0 ${bounce}px`, opacity: interpolate(f, [56, 62], [0, 1], clamp) }}>▼</div>
    </AbsoluteFill>
  );
};

export const Anuncio: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("musica.wav")} volume={(fr) => interpolate(fr, [0, 10, 440, 520, TOTAL_FRAMES - 25, TOTAL_FRAMES], [0, 0.30, 0.30, 0.55, 0.55, 0], clamp)} />
      <Sequence from={3}>
        <Audio src={staticFile("voz-ext.wav")} volume={1} />
      </Sequence>
      {SCENES.map((s, i) => {
        const from = at;
        at += s.frames;
        return (
          <Sequence key={i} from={from} durationInFrames={s.frames}>
            <SceneView s={s} />
          </Sequence>
        );
      })}
      <Sequence from={at} durationInFrames={CTA_FRAMES}>
        <Cta />
      </Sequence>
    </AbsoluteFill>
  );
};
