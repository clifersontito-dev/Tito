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

// Mapa desenhado do Noroeste dos EUA: Portland, Seattle, rota para Reno, rio Columbia
const BayMap: React.FC<{ mode: string; d: number }> = ({ mode, d }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [8, d * 0.75], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const POR = { x: 860, y: 760 };
  const SEA = { x: 900, y: 250 };
  const RENO = { x: 1500, y: 1200 };
  const JUMP = { x: 905, y: 640 };
  const TENA = { x: 835, y: 725 };
  let route: { x: number; y: number }[] = [];
  let color = RED;
  if (mode === "flight") route = [POR, SEA];
  if (mode === "south") route = [SEA, { x: 890, y: 450 }, JUMP, { x: 1000, y: 900 }, RENO];
  const seg = p * (route.length - 1);
  const k = Math.min(Math.floor(seg), Math.max(route.length - 2, 0));
  const tt = seg - k;
  const pts = route.length > 1 ? [...route.slice(0, k + 1), { x: route[k].x + (route[k + 1].x - route[k].x) * tt, y: route[k].y + (route[k + 1].y - route[k].y) * tt }] : [];
  const pulse = 30 + 12 * Math.abs(Math.sin(frame / 6));
  const loop = mode === "circle" ? frame / 12 : 0;
  return (
    <AbsoluteFill style={{ background: "#07111a" }}>
      <svg width={1920} height={1080}>
        {new Array(20).fill(0).map((_, i) => (<line key={`v${i}`} x1={i * 100} x2={i * 100} y1={0} y2={1080} stroke="#0e2230" strokeWidth={2} />))}
        {new Array(11).fill(0).map((_, i) => (<line key={`h${i}`} y1={i * 100} y2={i * 100} x1={0} x2={1920} stroke="#0e2230" strokeWidth={2} />))}
        {/* terra (WA/OR) e oceano a oeste */}
        <path d="M560 0 L1920 0 L1920 1080 L520 1080 Q540 900 560 780 Q600 600 580 420 Q560 200 560 0 Z" fill="#14231a" />
        <text x={200} y={540} fill="#47606f" fontFamily={typeFont} fontSize={36}>PACIFIC OCEAN</text>
        {/* Puget Sound */}
        <path d="M820 120 Q860 200 840 300 Q820 360 860 420 Q830 440 800 380 Q790 260 820 120 Z" fill="#07111a" />
        {/* rio Columbia */}
        <path d="M560 700 Q700 690 800 720 Q900 750 1000 740 Q1200 720 1500 760" fill="none" stroke="#1e4a6a" strokeWidth={12} />
        <text x={1110} y={710} fill="#4b7a99" fontFamily={typeFont} fontSize={30}>COLUMBIA RIVER</text>
        <text x={1250} y={420} fill="#5d7a62" fontFamily={typeFont} fontSize={44}>WASHINGTON</text>
        <text x={1250} y={960} fill="#5d7a62" fontFamily={typeFont} fontSize={44}>OREGON</text>
        <circle cx={SEA.x} cy={SEA.y} r={12} fill={CREAM} /><text x={SEA.x + 30} y={SEA.y + 12} fill={CREAM} fontFamily={typeFont} fontSize={38}>SEATTLE</text>
        <circle cx={POR.x} cy={POR.y} r={12} fill={CREAM} /><text x={POR.x + 30} y={POR.y + 45} fill={CREAM} fontFamily={typeFont} fontSize={38}>PORTLAND</text>
        {mode === "south" ? <text x={1180} y={860} fill="#c98a7f" fontFamily={typeFont} fontSize={34}>↘ TO RENO, NEVADA</text> : null}
        {pts.length > 1 ? <polyline points={pts.map((q) => `${q.x},${q.y}`).join(" ")} fill="none" stroke={color} strokeWidth={7} strokeDasharray="18 12" /> : null}
        {mode === "circle" ? <ellipse cx={870} cy={300} rx={70} ry={110} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="18 12" strokeDashoffset={-loop * 20} /> : null}
        {mode === "south" && p > 0.45 ? (<><circle cx={JUMP.x} cy={JUMP.y} r={pulse} fill="none" stroke="#ffd23f" strokeWidth={5} /><text x={JUMP.x + 60} y={JUMP.y - 20} fill="#ffd23f" fontFamily={headFont} fontWeight={700} fontSize={42}>JUMP? ~8:00 PM</text></>) : null}
        {mode === "zone" ? (<><ellipse cx={JUMP.x} cy={JUMP.y} rx={130} ry={80} fill="rgba(255,210,63,0.15)" stroke="#ffd23f" strokeWidth={4} strokeDasharray="12 8" /><text x={JUMP.x + 150} y={JUMP.y - 30} fill="#ffd23f" fontFamily={headFont} fontWeight={700} fontSize={40}>SEARCH AREA</text></>) : null}
        {mode === "tena" ? (<><ellipse cx={JUMP.x} cy={JUMP.y} rx={130} ry={80} fill="none" stroke="#ffd23f" strokeWidth={3} strokeDasharray="12 8" opacity={0.6} /><circle cx={TENA.x} cy={TENA.y} r={pulse} fill="none" stroke={RED} strokeWidth={5} /><text x={TENA.x - 420} y={TENA.y + 90} fill="#ff6b5b" fontFamily={headFont} fontWeight={700} fontSize={42}>TENA BAR · $5,800</text></>) : null}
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
    case "text": body = (<Dark><BigText big={s.big!} sub={s.sub} color={s.color} d={d} /></Dark>); break;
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
      <div style={{ position: "absolute", top: 340, left: 0, right: 0, textAlign: "center", fontFamily: headFont, fontWeight: 700, fontSize: 170, color: "#fff", letterSpacing: 6, opacity: interpolate(frame, [6, 14], [0, 1], clamp) }}>THE GARDNER HEIST</div>
      <div style={{ position: "absolute", top: 580, left: 0, right: 0, textAlign: "center", fontFamily: typeFont, fontSize: 54, color: RED, opacity: interpolate(frame, [20, 30], [0, 1], clamp) }}>13 WORKS OF ART · $500 MILLION · GONE</div>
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
