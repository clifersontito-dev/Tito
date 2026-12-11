import { AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { headFont, LIME } from "./fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FONT = { fontFamily: headFont, fontWeight: 800, fontStyle: "italic" } as const;

type Line = { t: string; lime?: boolean };
type Scene = { first?: boolean; clip: string; start?: number; pos?: string; frames: number; lines: Line[]; kicker?: string; size?: number };

// Anúncio ~20 s. Sem preço e sem marca: só categorias de produto.
const SCENES: Scene[] = [
  // 1. GANCHO (0–2,8 s): comando direto
  { first: true, clip: "33029", pos: "50% 40%", frames: 84, size: 124, lines: [{ t: "PARE DE PAGAR CARO" }, { t: "PRA SE VESTIR BEM.", lime: true }] },
  // 2. CURIOSIDADE
  { clip: "28888", start: 20, pos: "62% 50%", frames: 66, size: 124, lines: [{ t: "QUEM TEM ESTILO" }, { t: "SABE ONDE ACHAR.", lime: true }] },
  // 3. MONTAGEM DE PRODUTOS (5 × 1,2 s)
  { clip: "44070", start: 0, pos: "88% 50%", frames: 36, kicker: "01 / 05", size: 150, lines: [{ t: "RELÓGIOS", lime: true }] },
  { clip: "40603", start: 20, pos: "50% 30%", frames: 36, kicker: "02 / 05", size: 150, lines: [{ t: "TERNOS SLIM", lime: true }] },
  { clip: "40587", start: 40, pos: "50% 35%", frames: 36, kicker: "03 / 05", size: 150, lines: [{ t: "CAMISAS", lime: true }] },
  { clip: "3525", start: 20, pos: "50% 60%", frames: 36, kicker: "04 / 05", size: 150, lines: [{ t: "TÊNIS E SAPATOS", lime: true }] },
  { clip: "20766", start: 25, pos: "75% 50%", frames: 36, kicker: "05 / 05", size: 150, lines: [{ t: "PERFUMES", lime: true }] },
  // 4. REVELA O GRUPO
  { clip: "4805", start: 30, pos: "55% 45%", frames: 90, size: 112, lines: [{ t: "ACHADINHOS NOVOS" }, { t: "TODO DIA NO GRUPO.", lime: true }] },
  // 5. DOR: GARIMPAR
  { clip: "35540", start: 40, pos: "50% 55%", frames: 60, size: 118, lines: [{ t: "SEM PERDER TEMPO" }, { t: "GARIMPANDO.", lime: true }] },
];
const CTA_FRAMES = 120;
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

const SceneView: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, s.frames], [1.04, 1.16], clamp);
  const flash = s.first ? 0 : interpolate(f, [0, 5], [0.55, 0], clamp);
  const out = interpolate(f, [s.frames - 3, s.frames], [1, 0.0], clamp);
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
          <TextLine key={i} {...l} delay={s.first ? i * 5 : 2 + i * 6} size={s.size ?? 120} />
        ))}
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
      <div style={{ marginTop: 56, textAlign: "center", opacity: interpolate(f, [12, 22], [0, 1], clamp), translate: `0 ${interpolate(f, [12, 22], [24, 0], clamp)}px` }}>
        <div style={{ ...FONT, fontSize: 92, color: "#fff", whiteSpace: "nowrap", lineHeight: 1.02 }}>ENTRE NO GRUPO</div>
        <div style={{ ...FONT, fontSize: 92, color: LIME, whiteSpace: "nowrap", lineHeight: 1.02 }}>DO WHATSAPP</div>
      </div>
      <div
        style={{
          marginTop: 54, padding: "28px 80px", background: LIME, color: "#000", borderRadius: 26, whiteSpace: "nowrap",
          ...FONT, fontSize: 92, scale: `${pulse}`, opacity: interpolate(f, [26, 34], [0, 1], clamp), boxShadow: "0 0 70px rgba(198,240,0,0.5)",
        }}
      >
        CLIQUE EM SAIBA MAIS
      </div>
      <div style={{ marginTop: 26, ...FONT, fontSize: 96, color: LIME, translate: `0 ${bounce}px`, opacity: interpolate(f, [34, 42], [0, 1], clamp) }}>▼</div>
    </AbsoluteFill>
  );
};

export const Anuncio: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("musica.wav")} volume={(fr) => interpolate(fr, [0, 10, TOTAL_FRAMES - 20, TOTAL_FRAMES], [0, 0.9, 0.9, 0], clamp)} />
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
      <div
        style={{
          position: "absolute", top: 230, left: 60, padding: "6px 22px", border: "3px solid #fff", borderRadius: 10,
          ...FONT, fontSize: 40, color: "#fff", letterSpacing: 3, background: "rgba(0,0,0,0.4)",
        }}
      >
        PUBLI
      </div>
    </AbsoluteFill>
  );
};
