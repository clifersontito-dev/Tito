import { Video } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { headFont, typeFont } from "./fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const PAPER = "#efe6cf";
export const INK = "#1a1a1a";
export const RED = "#e0322f";
export const CYAN = "#4fd8f0";
export const CREAM = "#e8e2d0";
const BW = "grayscale(1) contrast(1.12) brightness(0.82)";

export type Spec = {
  t: "photo" | "clip" | "mug" | "trio" | "text" | "list" | "count" | "paper" | "map" | "brazil" | "split" | "end";
  src?: string;
  label?: string;
  sub?: string;
  big?: string;
  items?: string[];
  to?: number;
  prefix?: string;
  suffix?: string;
  stamp?: string;
  color?: string;
  zoom?: [number, number];
  pan?: [string, string];
  fit?: "cover" | "contain";
  mode?: string;
  dim?: number;
};

// Rótulo superior estilo ficha (máquina de escrever, entra letra a letra)
export const Tag: React.FC<{ text: string; color?: string; delay?: number; top?: number; size?: number }> = ({ text, color = CREAM, delay = 4, top = 70, size = 40 }) => {
  const frame = useCurrentFrame();
  const n = Math.floor(interpolate(frame, [delay, delay + text.length * 1.2], [0, text.length], clamp));
  return (
    <div style={{ position: "absolute", top, left: 90, fontFamily: typeFont, fontSize: size, color, letterSpacing: 4, textShadow: "0 2px 10px #000, 0 0 2px #000", whiteSpace: "nowrap" }}>
      <span style={{ background: "rgba(0,0,0,0.55)", padding: "8px 18px" }}>{text.slice(0, n)}</span>
    </div>
  );
};

export const StampFx: React.FC<{ text: string; at: number; color?: string; top?: number }> = ({ text, at, color = RED, top = 420 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: interpolate(frame, [at, at + 2], [0, 1], clamp), scale: `${interpolate(frame, [at, at + 6], [2.2, 1], { ...clamp, easing: Easing.in(Easing.quad) })}`, rotate: "-8deg" }}>
      <div style={{ fontFamily: headFont, fontWeight: 700, fontSize: 96, color, border: `10px solid ${color}`, padding: "6px 34px", letterSpacing: 6, whiteSpace: "nowrap", background: "rgba(0,0,0,0.4)" }}>{text}</div>
    </div>
  );
};

const PhotoBg: React.FC<{ src: string; d: number; zoom?: [number, number]; pan?: [string, string]; fit?: "cover" | "contain"; filter?: string; dim?: number }> = ({ src, d, zoom = [1.08, 1.2], pan = ["0px 0px", "0px 0px"], fit = "cover", filter = BW, dim = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#050505", overflow: "hidden" }}>
      {fit === "contain" ? (
        <Img src={staticFile(src)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: `blur(40px) brightness(0.3) ${filter}`, scale: "1.2" }} />
      ) : null}
      <Img
        src={staticFile(src)}
        style={{ position: "absolute", width: "100%", height: "100%", objectFit: fit, filter, scale: `${interpolate(frame, [0, d], zoom, clamp)}`, translate: interpolate(frame, [0, d], pan, clamp) }}
      />
      {dim ? <AbsoluteFill style={{ background: "black", opacity: dim }} /> : null}
    </AbsoluteFill>
  );
};

const ClipBg: React.FC<{ src: string; d: number; dim?: number }> = ({ src, d, dim = 0 }) => {
  const frame = useCurrentFrame();
  const f = "sepia(0.25) contrast(1.15) brightness(0.8)";
  return (
    <AbsoluteFill style={{ background: "black", overflow: "hidden" }}>
      <Video src={staticFile(src)} muted loop style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: f, scale: `${interpolate(frame, [0, d], [1.12, 1.25], clamp)}` }} />
      {dim ? <AbsoluteFill style={{ background: "black", opacity: dim }} /> : null}
    </AbsoluteFill>
  );
};

const Dark: React.FC<{ tint?: string; children?: React.ReactNode }> = ({ tint = "#15120d", children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${tint}, #040404 72%)` }}>{children}</AbsoluteFill>
);

const BigText: React.FC<{ big: string; sub?: string; color?: string; d: number }> = ({ big, sub, color = "#fff", d }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", top: 330, left: 80, right: 80, textAlign: "center", fontFamily: headFont, fontWeight: 700, fontSize: big.length > 22 ? 110 : 150, lineHeight: 1.05, color, letterSpacing: 3, opacity: interpolate(frame, [0, 8], [0, 1], clamp), scale: `${interpolate(frame, [0, d], [1.04, 1], clamp)}`, textShadow: "0 0 40px #000" }}>{big}</div>
      {sub ? <div style={{ position: "absolute", top: 640, left: 80, right: 80, textAlign: "center", fontFamily: typeFont, fontSize: 46, color: "#b8ad92", letterSpacing: 4, opacity: interpolate(frame, [10, 20], [0, 1], clamp) }}>{sub}</div> : null}
    </>
  );
};

const PaperCard: React.FC<{ text: string; label?: string }> = ({ text, label }) => {
  const frame = useCurrentFrame();
  const n = Math.floor(interpolate(frame, [6, 6 + text.length * 0.8], [0, text.length], clamp));
  return (
    <Dark>
      <div style={{ position: "absolute", top: 170, left: 460, right: 460, minHeight: 520, padding: "60px 64px", background: PAPER, boxShadow: "0 30px 60px rgba(0,0,0,0.8)", fontFamily: typeFont, fontSize: 46, lineHeight: 1.55, color: INK, whiteSpace: "pre-wrap", rotate: "-1.5deg", filter: "sepia(0.25)" }}>
        {label ? <div style={{ fontSize: 30, letterSpacing: 4, color: "#7a2a22", marginBottom: 24 }}>{label}</div> : null}
        {text.slice(0, n)}
      </div>
    </Dark>
  );
};

// Mapa desenhado da baía: Alcatraz, ilha Angel, São Francisco, Golden Gate, Marin
const BayMap: React.FC<{ mode: string; d: number }> = ({ mode, d }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [8, d * 0.75], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const A = { x: 1060, y: 560 };
  const G = { x: 980, y: 300 };
  const GG = { x: 520, y: 560 };
  const M = { x: 470, y: 420 };
  let route: { x: number; y: number }[] = [];
  let color = RED;
  if (mode === "route" || mode === "plan") route = [A, G];
  if (mode === "out") { route = [A, { x: 800, y: 600 }, GG, { x: 180, y: 620 }]; color = "#ff7b54"; }
  if (mode === "land") { route = [A, { x: 820, y: 560 }, { x: 560, y: 470 }, M]; color = CYAN; }
  const seg = p * (route.length - 1);
  const k = Math.min(Math.floor(seg), Math.max(route.length - 2, 0));
  const tt = seg - k;
  const pts = route.length > 1 ? [...route.slice(0, k + 1), { x: route[k].x + (route[k + 1].x - route[k].x) * tt, y: route[k].y + (route[k + 1].y - route[k].y) * tt }] : [];
  const pulse = 30 + 12 * Math.abs(Math.sin(frame / 6));
  return (
    <AbsoluteFill style={{ background: "#07111a" }}>
      <svg width={1920} height={1080}>
        {new Array(20).fill(0).map((_, i) => (<line key={`v${i}`} x1={i * 100} x2={i * 100} y1={0} y2={1080} stroke="#0e2230" strokeWidth={2} />))}
        {new Array(11).fill(0).map((_, i) => (<line key={`h${i}`} y1={i * 100} y2={i * 100} x1={0} x2={1920} stroke="#0e2230" strokeWidth={2} />))}
        {/* Marin (norte) */}
        <path d="M0 0 L1920 0 L1920 120 Q1500 170 1200 140 Q900 260 700 330 Q560 380 420 400 Q250 420 0 380 Z" fill="#17251a" />
        <text x={250} y={260} fill="#6f8571" fontFamily={typeFont} fontSize={38}>MARIN</text>
        {/* São Francisco (sul) */}
        <path d="M0 760 Q200 700 420 640 Q560 610 700 680 Q1000 720 1300 700 Q1600 720 1920 680 L1920 1080 L0 1080 Z" fill="#17251a" />
        <text x={980} y={880} fill="#6f8571" fontFamily={typeFont} fontSize={44}>SAN FRANCISCO</text>
        {/* Golden Gate */}
        <line x1={470} y1={410} x2={500} y2={650} stroke="#c0392b" strokeWidth={8} />
        <text x={250} y={560} fill="#c98a7f" fontFamily={typeFont} fontSize={32}>GOLDEN GATE</text>
        <text x={40} y={520} fill="#47606f" fontFamily={typeFont} fontSize={32}>← PACIFIC</text>
        {/* Angel Island */}
        <path d="M900 260 Q980 200 1060 250 Q1090 320 1000 350 Q910 350 900 260 Z" fill="#17251a" />
        <text x={1090} y={270} fill="#6f8571" fontFamily={typeFont} fontSize={34}>ANGEL ISLAND</text>
        {/* Alcatraz */}
        <ellipse cx={A.x} cy={A.y} rx={40} ry={18} fill={CREAM} />
        <text x={A.x + 60} y={A.y + 12} fill={CREAM} fontFamily={typeFont} fontSize={40}>ALCATRAZ</text>
        {pts.length > 1 ? <polyline points={pts.map((q) => `${q.x},${q.y}`).join(" ")} fill="none" stroke={color} strokeWidth={7} strokeDasharray="18 12" /> : null}
        {mode === "paddle" ? (<><circle cx={G.x + 20} cy={G.y + 80} r={pulse} fill="none" stroke={RED} strokeWidth={5} /><text x={G.x + 70} y={G.y + 140} fill="#ff6b5b" fontFamily={headFont} fontWeight={700} fontSize={44}>PADDLE · JUNE 14</text></>) : null}
        {mode === "vest" ? (<><circle cx={400} cy={430} r={pulse} fill="none" stroke={RED} strokeWidth={5} /><text x={120} y={330} fill="#ff6b5b" fontFamily={headFont} fontWeight={700} fontSize={44}>LIFE VEST · JUNE 21</text></>) : null}
        {mode === "land" && p > 0.95 ? <circle cx={M.x} cy={M.y} r={pulse} fill="none" stroke={CYAN} strokeWidth={5} /> : null}
      </svg>
    </AbsoluteFill>
  );
};

const Mug: React.FC<{ src: string; name: string; d: number }> = ({ src, name, d }) => {
  const frame = useCurrentFrame();
  return (
    <Dark>
      <div style={{ position: "absolute", top: 120, left: 300, width: 620, height: 760, overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,0.8)" }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: src === "john.jpg" ? "25% 40%" : "50% 30%", filter: BW, scale: `${interpolate(frame, [0, d], [1.02, 1.1], clamp)}` }} />
      </div>
      <div style={{ position: "absolute", top: 340, left: 1000, fontFamily: headFont, fontWeight: 700, fontSize: 96, color: "#fff", lineHeight: 1.05, opacity: interpolate(frame, [6, 14], [0, 1], clamp) }}>{name.split(" ").map((w, i) => (<div key={i}>{w}</div>))}</div>
    </Dark>
  );
};

const Trio: React.FC<{ d: number }> = ({ d }) => {
  const frame = useCurrentFrame();
  const faces = [{ src: "morris.jpg", pos: "50% 30%", n: "FRANK MORRIS" }, { src: "clarence.jpg", pos: "50% 35%", n: "CLARENCE ANGLIN" }, { src: "john.jpg", pos: "22% 40%", n: "JOHN ANGLIN" }];
  return (
    <Dark>
      {faces.map((f, i) => (
        <div key={i} style={{ position: "absolute", top: 150, left: 150 + i * 560, width: 500, height: 640, opacity: interpolate(frame, [i * 6, i * 6 + 8], [0, 1], clamp) }}>
          <div style={{ width: "100%", height: 560, backgroundImage: `url(${staticFile(f.src)})`, backgroundSize: "cover", backgroundPosition: f.pos, filter: BW, boxShadow: "0 20px 40px rgba(0,0,0,0.8)", scale: `${interpolate(frame, [0, d], [1, 1.04], clamp)}` }} />
          <div style={{ marginTop: 20, textAlign: "center", fontFamily: typeFont, fontSize: 34, color: CREAM, letterSpacing: 3 }}>{f.n}</div>
        </div>
      ))}
    </Dark>
  );
};

const Brazil: React.FC<{ big?: string; sub?: string; d: number }> = ({ big = "BRAZIL?", sub, d }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, #10301b, #030805 72%)" }}>
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", fontFamily: headFont, fontWeight: 700, fontSize: 190, color: "#ffd23f", letterSpacing: 8, opacity: interpolate(frame, [0, 8], [0, 1], clamp), scale: `${interpolate(frame, [0, d], [1.08, 1], clamp)}` }}>{big}</div>
      {sub ? <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", fontFamily: typeFont, fontSize: 46, color: "#cfe9d4", letterSpacing: 4, opacity: interpolate(frame, [10, 20], [0, 1], clamp) }}>{sub}</div> : null}
    </AbsoluteFill>
  );
};

export const Scene: React.FC<{ s: Spec; d: number }> = ({ s, d }) => {
  const { fps } = useVideoConfig();
  const stampAt = Math.min(d - 10, Math.floor(1.2 * fps));
  let body: React.ReactNode = null;
  switch (s.t) {
    case "photo": body = <PhotoBg src={s.src!} d={d} zoom={s.zoom} pan={s.pan} fit={s.fit} dim={s.dim} />; break;
    case "clip": body = <ClipBg src={s.src!} d={d} dim={s.dim} />; break;
    case "mug": body = <Mug src={s.src!} name={s.label!} d={d} />; break;
    case "trio": body = <Trio d={d} />; break;
    case "text": body = (<Dark tint={s.color === "#ffd23f" ? "#10301b" : undefined}><BigText big={s.big!} sub={s.sub} color={s.color} d={d} /></Dark>); break;
    case "count": body = <Counter s={s} d={d} />; break;
    case "list": body = <List items={s.items!} d={d} />; break;
    case "paper": body = <PaperCard text={s.big!} label={s.sub} />; break;
    case "map": body = <BayMap mode={s.mode!} d={d} />; break;
    case "brazil": body = <Brazil big={s.big} sub={s.sub} d={d} />; break;
    case "split": body = <Split d={d} />; break;
    case "end": body = <End d={d} />; break;
  }
  const tagged = s.t === "mug" || s.t === "text" || s.t === "count" || s.t === "brazil" || s.t === "end" ? null : s.label;
  return (
    <AbsoluteFill>
      {body}
      {tagged ? <Tag text={tagged} color={s.color && s.t !== "text" ? s.color : CREAM} /> : null}
      {s.stamp ? <StampFx text={s.stamp} at={stampAt} color={s.color === CYAN ? CYAN : RED} /> : null}
    </AbsoluteFill>
  );
};

const Counter: React.FC<{ s: Spec; d: number }> = ({ s, d }) => {
  const frame = useCurrentFrame();
  const v = Math.round(interpolate(frame, [4, Math.min(d * 0.6, 45)], [0, s.to ?? 0], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <Dark>
      <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center", fontFamily: headFont, fontWeight: 700, fontSize: 240, color: s.color ?? "#fff" }}>{s.prefix ?? ""}{v.toLocaleString("en-US")}{s.suffix ?? ""}</div>
      {s.label ? <div style={{ position: "absolute", top: 600, left: 0, right: 0, textAlign: "center", fontFamily: typeFont, fontSize: 50, color: CREAM, letterSpacing: 4 }}>{s.label}</div> : null}
    </Dark>
  );
};

const List: React.FC<{ items: string[]; d: number }> = ({ items, d }) => {
  const frame = useCurrentFrame();
  const step = Math.max(8, Math.floor((d * 0.7) / items.length));
  return (
    <Dark>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        {items.map((it, i) => (
          <div key={i} style={{ fontFamily: headFont, fontWeight: 700, fontSize: 88, color: i === items.length - 1 ? "#ffcf4a" : "#fff", letterSpacing: 3, opacity: interpolate(frame, [i * step, i * step + 6], [0, 1], clamp), translate: interpolate(frame, [i * step, i * step + 10], ["-60px 0px", "0px 0px"], clamp) }}>{it}</div>
        ))}
      </div>
    </Dark>
  );
};

const Split: React.FC<{ d: number }> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ flexDirection: "row" }}>
      <div style={{ flex: 1, background: "#07111a", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: headFont, fontWeight: 700, fontSize: 150, color: CYAN, opacity: interpolate(frame, [0, 8], [0, 1], clamp) }}>THE BAY</div>
      <div style={{ flex: 1, background: "#0c2414", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: headFont, fontWeight: 700, fontSize: 150, color: "#ffd23f", opacity: interpolate(frame, [12, 20], [0, 1], clamp) }}>BRAZIL</div>
    </AbsoluteFill>
  );
};

const End: React.FC<{ d: number }> = ({ d }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center", fontFamily: typeFont, fontSize: 44, color: "#b8ad92", letterSpacing: 6 }}>NEXT CASE</div>
      <div style={{ position: "absolute", top: 340, left: 0, right: 0, textAlign: "center", fontFamily: headFont, fontWeight: 700, fontSize: 170, color: "#fff", letterSpacing: 6, opacity: interpolate(frame, [6, 14], [0, 1], clamp) }}>D.B. COOPER</div>
      <div style={{ position: "absolute", top: 580, left: 0, right: 0, textAlign: "center", fontFamily: typeFont, fontSize: 54, color: RED, opacity: interpolate(frame, [20, 30], [0, 1], clamp) }}>$200,000 · 10,000 FEET · GONE</div>
      <AbsoluteFill style={{ background: "black", opacity: interpolate(frame, [d - 25, d], [0, 1], clamp) }} />
      <div style={{ display: "none" }}>{random("x")}</div>
    </AbsoluteFill>
  );
};

// Cartela de capítulo (nos silêncios entre os blocos)
export const ChapterCard: React.FC<{ n: number; title: string; d: number }> = ({ n, title, d }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <div style={{ position: "absolute", top: 400, left: 0, right: 0, textAlign: "center", fontFamily: typeFont, fontSize: 40, color: "#b8ad92", letterSpacing: 10, opacity: interpolate(frame, [0, 8], [0, 1], clamp) }}>CHAPTER {n}</div>
      <div style={{ position: "absolute", top: 460, left: 0, right: 0, textAlign: "center", fontFamily: headFont, fontWeight: 700, fontSize: 120, color: "#fff", letterSpacing: 8, opacity: interpolate(frame, [6, 14], [0, 1], clamp) }}>{title}</div>
      <div style={{ position: "absolute", top: 620, left: 860, width: interpolate(frame, [8, 30], [0, 200], clamp), height: 6, background: RED }} />
      <AbsoluteFill style={{ background: "black", opacity: interpolate(frame, [d - 8, d], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};
