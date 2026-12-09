import { Video } from "@remotion/media";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FilmLook } from "./fx";
import { headFont } from "./fonts";

export type W = { w: string; start: number; end: number; line: number };
export type ShortData = { id: string; titulo: string; total: number; words: W[] };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const Y = "#ffd23f";
const RED = "#e0322f";

// Janela do vídeo longo usada no Short: 1100x880 no centro, acima da legenda que já está gravada nele
const CW = 900, CH = 880, K = 1080 / CW;

const Caption: React.FC<{ words: W[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  let cur = words.findIndex((w, i) => t >= w.start - 0.05 && (i === words.length - 1 || t < words[i + 1].start - 0.05));
  if (cur < 0 || t > words[words.length - 1].end + 0.5) return null;
  // grupos de até 3 palavras sem cruzar frase
  let g0 = cur;
  const lineStart = words.findIndex((w) => w.line === words[cur].line);
  g0 = lineStart + Math.floor((cur - lineStart) / 3) * 3;
  const grp = words.slice(g0, g0 + 3).filter((w) => w.line === words[cur].line);
  return (
    <div style={{ position: "absolute", top: 1530, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 26, fontFamily: headFont, fontWeight: 700, fontSize: 96, lineHeight: 1.1, textTransform: "uppercase", letterSpacing: 1 }}>
      {grp.map((w, i) => (
        <span key={i} style={{ color: g0 + i === cur ? Y : "#fff", WebkitTextStroke: "3px #000", paintOrder: "stroke", textShadow: "0 6px 18px rgba(0,0,0,0.9)", display: "inline-block", scale: g0 + i === cur ? "1.08" : "1" }}>{w.w.replace(/[.,!?;:]+$/, "")}</span>
      ))}
    </div>
  );
};

export const ShortVideo: React.FC<{ data: ShortData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const src = staticFile(`${data.id}.mp4`);
  const z = interpolate(frame, [0, durationInFrames], [1, 1.06], clamp);
  const endAt = durationInFrames - Math.round(1.8 * fps);
  const end = interpolate(frame, [endAt, endAt + 8], [0, 1], clamp);
  const hook = interpolate(frame, [0, 4], [0.6, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 270, height: 480, overflow: "hidden", scale: "4", transformOrigin: "0 0" }}>
          <Video src={src} muted style={{ position: "absolute", height: 480, width: 853, left: -291, top: 0, filter: "blur(6px) brightness(0.35)" }} />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 400, left: 0, width: 1080, height: CH * K, overflow: "hidden", scale: `${z}`, boxShadow: "0 0 60px #000" }}>
        <Video src={src} style={{ position: "absolute", width: 1920 * K, height: 1080 * K, left: -((1920 - CW) / 2) * K, top: 0 }} />
      </div>
      <div style={{ position: "absolute", top: 120, left: 60, right: 60, textAlign: "center", scale: `${hook}` }}>
        <span style={{ fontFamily: headFont, fontWeight: 700, fontSize: 80, lineHeight: 1.45, color: "#fff", background: RED, padding: "2px 22px 8px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", textTransform: "uppercase" }}>{data.titulo}</span>
      </div>
      <Caption words={data.words} />
      <FilmLook />
      <AbsoluteFill style={{ background: "rgba(0,0,0,0.78)", opacity: end, justifyContent: "center", alignItems: "center" }}>
        <div style={{ fontFamily: headFont, fontWeight: 700, fontSize: 88, color: "#fff", textAlign: "center", lineHeight: 1.15 }}>FULL STORY<br /><span style={{ color: Y }}>ON THE CHANNEL</span></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
