import { Video } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { headFont, typeFont } from "./fonts";
import { geoMercator, geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import land110 from "world-atlas/land-110m.json";
import states10 from "us-atlas/states-10m.json";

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
  pin?: [number, number];
  pinLabel?: string;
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

// Mapas reais (Natural Earth / US Census via world-atlas e us-atlas, domínio público)
const LAND = feature(land110 as any, (land110 as any).objects.land) as any;
const STATES = feature(states10 as any, (states10 as any).objects.states) as any;
const VA = STATES.features.find((f: any) => f.properties.name === "Virginia");
const PTS: Record<string, [number, number]> = {
  nepal: [85.32, 27.7], mp: [-77.47, 38.78], dc: [-77.04, 38.9], aldie: [-77.64, 38.976], fairfax: [-77.31, 38.85], luray: [-78.46, 38.665],
};
const NAMES: Record<string, string> = { nepal: "KATHMANDU", mp: "MANASSAS PARK", dc: "WASHINGTON", aldie: "ALDIE", fairfax: "FAIRFAX", luray: "LURAY" };
const BayMap: React.FC<{ mode: string; d: number }> = ({ mode, d }) => {
  const frame = useCurrentFrame();
  const prog = interpolate(frame, [8, Math.min(d - 5, 75)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  let proj: any; let pins: string[] = []; let route: [string, string] | null = null; let hi: any = null; let dist = "";
  if (mode === "world") {
    proj = geoNaturalEarth1().fitExtent([[80, 140], [1840, 980]], { type: "MultiPoint", coordinates: [[-110, 5], [110, 55]] } as any);
    pins = ["mp", "nepal"]; route = ["nepal", "mp"]; dist = "7,500+ MILES";
  } else if (mode === "us") {
    proj = geoMercator().fitExtent([[300, 120], [1620, 960]], { type: "MultiPoint", coordinates: [[-92, 30], [-70, 44]] } as any);
    pins = ["mp"]; hi = VA;
  } else {
    proj = geoMercator().fitExtent([[360, 160], [1560, 920]], { type: "MultiPoint", coordinates: [[-79.4, 38.2], [-76.4, 39.5]] } as any);
    hi = VA;
    if (mode === "dc") { pins = ["mp", "dc"]; }
    else if (mode === "aldie") { pins = ["mp", "aldie"]; route = ["mp", "aldie"]; dist = "~20 MILES"; }
    else if (mode === "fairfax") { pins = ["mp", "fairfax"]; route = ["mp", "fairfax"]; }
    else if (mode === "luray") { pins = ["mp", "luray"]; route = ["mp", "luray"]; }
    else { pins = ["mp", "fairfax", "aldie"]; }
  }
const path = geoPath(proj);
  const P = (k: string) => proj(PTS[k]) as [number, number];
  let arc = "";
  if (route) {
    const [x1, y1] = P(route[0]); const [x2, y2] = P(route[1]);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * 0.25;
    arc = `M${x1},${y1} Q${mx},${my} ${x2},${y2}`;
  }
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin(frame / 8));
  return (
    <AbsoluteFill style={{ background: "#0b0f13" }}>
      <svg width={1920} height={1080}>
        {mode === "world" ? <path d={path(LAND) || ""} fill="#1b242c" stroke="#3a4652" strokeWidth={1.5} /> : STATES.features.map((f: any, i: number) => <path key={i} d={path(f) || ""} fill={f === hi ? "rgba(255,210,63,0.18)" : f === VA ? "#1f2a33" : "#151c22"} stroke={f === hi ? "#ffd23f" : "#3a4652"} strokeWidth={f === hi ? 4 : 1.5} />)}
        {arc ? <path d={arc} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="4000" strokeDashoffset={4000 * (1 - prog)} strokeLinecap="round" /> : null}
        {pins.map((k, i) => {
          const [x, y] = P(k); const o = interpolate(frame, [4 + i * 10, 12 + i * 10], [0, 1], clamp);
          const right = x < 1500;
          return (
            <g key={k} opacity={o}>
              <circle cx={x} cy={y} r={14 + 10 * pulse} fill="none" stroke={RED} strokeWidth={3} opacity={0.7} />
              <circle cx={x} cy={y} r={11} fill={RED} stroke="#fff" strokeWidth={3} />
              <text x={right ? x + 26 : x - 26} y={y + 12} textAnchor={right ? "start" : "end"} fill="#fff" fontFamily={headFont} fontWeight={700} fontSize={40} stroke="#000" strokeWidth={7} style={{ paintOrder: "stroke" }}>{NAMES[k]}</text>
            </g>
          );
        })}
        {dist && route ? <text x={mode === "world" ? (P(route[0])[0] + P(route[1])[0]) / 2 : Math.min(P(route[0])[0], P(route[1])[0]) - 60} y={mode === "world" ? (P(route[0])[1] + P(route[1])[1]) / 2 + 110 : (P(route[0])[1] + P(route[1])[1]) / 2 + 20} textAnchor={mode === "world" ? "middle" : "end"} stroke="#000" strokeWidth={8} style={{ paintOrder: "stroke" }} fill={Y_} fontFamily={headFont} fontWeight={700} fontSize={70} opacity={prog}>{dist}</text> : null}
      </svg>
    </AbsoluteFill>
  );
};
const Y_ = "#ffd23f";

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

const Pin: React.FC<{ x: number; y: number; label?: string }> = ({ x, y, label }) => {
  const frame = useCurrentFrame();
  const r = interpolate(frame % 40, [0, 40], [20, 90]);
  const o = interpolate(frame, [6, 14], [0, 1], clamp);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", opacity: o }}>
      <circle cx={x} cy={y} r={r} fill="none" stroke={RED} strokeWidth={5} opacity={interpolate(frame % 40, [0, 40], [1, 0])} />
      <circle cx={x} cy={y} r={16} fill={RED} stroke="#fff" strokeWidth={4} />
      {label ? <text x={x + 40} y={y - 30} fill="#fff" fontFamily={headFont} fontWeight={700} fontSize={48} style={{ paintOrder: "stroke" }} stroke="#000" strokeWidth={8}>{label}</text> : null}
    </svg>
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
      {s.pin ? <Pin x={s.pin[0]} y={s.pin[1]} label={s.pinLabel} /> : null}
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
      <div style={{ position: "absolute", top: 340, left: 0, right: 0, textAlign: "center", fontFamily: headFont, fontWeight: 700, fontSize: 170, color: "#fff", letterSpacing: 6, opacity: interpolate(frame, [6, 14], [0, 1], clamp) }}>COMING NEXT WEEK</div>
      <div style={{ position: "absolute", top: 580, left: 0, right: 0, textAlign: "center", fontFamily: typeFont, fontSize: 54, color: RED, opacity: interpolate(frame, [20, 30], [0, 1], clamp) }}>A NEW UNSOLVED MYSTERY</div>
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
