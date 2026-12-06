import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { headFont, LIME } from "./fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Scene = { clip?: string; pos?: string; frames: number; lines: { t: string; lime?: boolean }[]; tag?: string };

// Sem preço e sem marca: só categorias de produto.
const SCENES: Scene[] = [
  { clip: "33029", pos: "50% 40%", frames: 90, tag: "CLASSE", lines: [{ t: "QUER SE VESTIR" }, { t: "COM CLASSE?", lime: true }] },
  { clip: "28888", pos: "60% 50%", frames: 90, lines: [{ t: "RELÓGIOS", lime: true }, { t: "QUE FALAM POR VOCÊ" }] },
  { clip: "40603", pos: "50% 30%", frames: 110, lines: [{ t: "TERNO SLIM", lime: true }, { t: "& COLETE" }] },
  { clip: "4805", pos: "55% 50%", frames: 90, lines: [{ t: "SAPATO SOCIAL" }, { t: "CARTEIRA", lime: true }, { t: "ACESSÓRIOS" }] },
  { clip: "52099", pos: "50% 50%", frames: 90, lines: [{ t: "TÊNIS E REGATA" }, { t: "DE TREINO", lime: true }] },
  { clip: "35540", pos: "50% 55%", frames: 75, lines: [{ t: "TUDO PRA ELEVAR" }, { t: "O SEU ESTILO", lime: true }] },
];
const CTA_FRAMES = 145;
export const TOTAL_FRAMES = SCENES.reduce((a, s) => a + s.frames, 0) + CTA_FRAMES;

const Line: React.FC<{ t: string; lime?: boolean; delay: number; size: number }> = ({ t, lime, delay, size }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [delay, delay + 9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        fontFamily: headFont, fontWeight: 800, fontStyle: "italic", fontSize: size, lineHeight: 1.02, whiteSpace: "nowrap",
        color: lime ? LIME : "#fff", opacity: p, translate: `0 ${(1 - p) * 40}px`, textTransform: "uppercase",
        textShadow: "0 6px 24px rgba(0,0,0,0.85), 0 0 4px #000",
      }}
    >
      {t}
    </div>
  );
};

const SceneView: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [0, 6, s.frames - 6, s.frames], [0, 1, 1, 0], clamp);
  const zoom = interpolate(f, [0, s.frames], [1.04, 1.14], clamp);
  return (
    <AbsoluteFill style={{ opacity: fade, background: "#000" }}>
      <AbsoluteFill style={{ scale: `${zoom}` }}>
        <OffthreadVideo
          src={staticFile(`clips/${s.clip}.mp4`)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: s.pos }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.35) 38%, rgba(0,0,0,0) 62%)" }} />
      <div style={{ position: "absolute", left: 70, right: 70, bottom: 360, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        <div style={{ width: 120, height: 10, background: LIME, marginBottom: 22, borderRadius: 4 }} />
        {s.lines.map((l, i) => (
          <Line key={i} {...l} delay={6 + i * 7} size={s.lines.length > 2 ? 104 : 128} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const pop = interpolate(f, [0, 14], [0.6, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  const pulse = 1 + 0.04 * Math.sin(f / 4);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 38%, #1d1d1d 0%, #050505 70%)", alignItems: "center" }}>
      <Img src={staticFile("logo.jpg")} style={{ width: 760, marginTop: 250, scale: `${pop}`, opacity: interpolate(f, [0, 8], [0, 1], clamp), borderRadius: 40 }} />
      <div style={{ marginTop: 60, textAlign: "center", opacity: interpolate(f, [14, 24], [0, 1], clamp) }}>
        <div style={{ fontFamily: headFont, fontWeight: 800, fontStyle: "italic", fontSize: 84, color: "#fff", whiteSpace: "nowrap" }}>
          OS ACHADOS ESTÃO NO <span style={{ color: LIME }}>GRUPO</span>
        </div>
      </div>
      <div
        style={{
          marginTop: 56, padding: "30px 90px", background: LIME, color: "#000", borderRadius: 24, whiteSpace: "nowrap",
          fontFamily: headFont, fontWeight: 800, fontStyle: "italic", fontSize: 96, scale: `${pulse}`,
          opacity: interpolate(f, [28, 38], [0, 1], clamp), boxShadow: "0 0 60px rgba(198,240,0,0.45)",
        }}
      >
        CLIQUE EM SAIBA MAIS
      </div>
      <div style={{ marginTop: 40, fontFamily: headFont, fontStyle: "italic", fontWeight: 800, fontSize: 64, color: LIME, opacity: interpolate(f, [40, 50], [0, 1], clamp) }}>
        ▼
      </div>
    </AbsoluteFill>
  );
};

export const Anuncio: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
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
          fontFamily: headFont, fontStyle: "italic", fontWeight: 800, fontSize: 40, color: "#fff", letterSpacing: 3,
          background: "rgba(0,0,0,0.4)",
        }}
      >
        PUBLI
      </div>
    </AbsoluteFill>
  );
};
