import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FilmLook } from "./fx";
import { headFont } from "./fonts";
import { ChapterCard, Scene, Spec } from "./Scenes";
import blocos from "./blocos.json";
import specs from "./specs.json";
import timings from "./timings.json";

type W = { w: string; start: number; end: number };
const CHAPTERS = ["", "THE COLLECTOR", "THE KNOCK AT THE DOOR", "THIS IS A ROBBERY", "81 MINUTES", "THE BLUE ROOM", "THE HUNT", "THE SUSPECTS", "THE EMPTY FRAMES"];

// Legenda: mostra só o trecho (até 7 palavras, sem cruzar frases) em que está a palavra falada
type WL = W & { line: number; pos: number };
const Caption: React.FC<{ words: WL[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cur = words.findIndex((w, i) => t >= w.start && t < (words[i + 1] && words[i + 1].line === w.line ? words[i + 1].start : w.end + 0.4));
  if (cur < 0) return null;
  const CH = 7;
  const w0 = words[cur];
  const c0 = cur - (w0.pos % CH);
  const chunk = words.slice(c0, c0 + CH).filter((w) => w.line === w0.line);
  return (
    <div style={{ position: "absolute", bottom: 70, left: 160, right: 160, textAlign: "center", fontFamily: headFont, fontWeight: 700, fontSize: 56, lineHeight: 1.2, textTransform: "uppercase" }}>
      <span style={{ background: "rgba(0,0,0,0.62)", padding: "6px 18px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
        {chunk.map((w, i) => {
          const idx = c0 + i;
          return (
            <span key={idx} style={{ color: idx === cur ? "#ff3b3b" : idx < cur ? "#fff" : "rgba(255,255,255,0.4)", marginRight: 14 }}>
              {w.w}
            </span>
          );
        })}
      </span>
    </div>
  );
};

export const LongVideo: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const L = timings.lines;
  const S = specs as Spec[];
  const starts = blocos.starts;
  const gap = blocos.gap;
  const sceneStart = (i: number) => (i === 0 ? 0 : Math.round((L[i].start - 0.2) * fps));
  // a cena vai até a próxima; se houver troca de capítulo no meio, para no início da cartela
  const sceneEnd = (i: number) => {
    if (i === L.length - 1) return durationInFrames;
    const next = sceneStart(i + 1);
    const card = starts.map((s) => Math.round((s - gap) * fps)).find((c) => c > sceneStart(i) && c < next);
    return card ?? next;
  };
  const words: WL[] = L.flatMap((l, li) => (l.words as W[]).map((w, pos) => ({ ...w, line: li, pos })));
  const music = interpolate(frame, [0, 30, durationInFrames - 60, durationInFrames], [0, 0.3, 0.3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {L.map((_, i) => {
        const from = sceneStart(i);
        const d = Math.max(1, sceneEnd(i) - from);
        return (
          <Sequence key={i} name={`Cena ${i + 1}`} from={from} durationInFrames={d}>
            <Scene s={S[i]} d={d} />
          </Sequence>
        );
      })}
      {starts.slice(1).map((s, k) => {
        const from = Math.round((s - gap) * fps);
        const d = Math.round(gap * fps);
        return (
          <Sequence key={`ch${k}`} name={`Capítulo ${k + 2}`} from={from} durationInFrames={d}>
            <ChapterCard n={k + 2} title={CHAPTERS[k + 1]} d={d} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 70%, rgba(0,0,0,0.6) 100%)" }} />
      <Caption words={words} />
      <FilmLook />
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("drone.wav")} volume={music} />
    </AbsoluteFill>
  );
};
