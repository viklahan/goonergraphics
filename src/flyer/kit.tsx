/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */
import type { CSSProperties, ReactNode } from "react";
import type { FixtureInfo, FlyerData, RecordSplit, TeamRef, ThemeId } from "@/lib/types";

export const W = 1080;
export const H = 1350;
export const FOOT = 84;

export const F = {
  display: "Anton",
  head: "Oswald",
  ui: "Inter",
  mono: "JBMono",
};

export interface Palette {
  g0: string; g1: string; g2: string;
  glow: string;
  red: string; redHi: string; gold: string; hi: string;
  text: string; dim: string; line: string;
  glass: string; foot: string; footLabel: string;
  win: string; draw: string; loss: string;
}

const base = {
  red: "#db0007", redHi: "#ff3b3b", gold: "#c9a96a", hi: "#ffd98a",
  text: "#f6f4f1", dim: "rgba(246,244,241,0.64)", line: "rgba(246,244,241,0.14)",
  glass: "rgba(10,11,18,0.58)", foot: "#120108", footLabel: "#c9a96a",
  win: "#ffd98a", draw: "#ed6c49", loss: "#db0007",
};

export const PALETTES: Record<ThemeId, Palette> = {
  home: { ...base, g0: "#26030e", g1: "#690011", g2: "#ad000c", glow: "rgba(255,60,40,0.42)" },
  navy: { ...base, g0: "#020817", g1: "#0b1f4a", g2: "#063672", glow: "rgba(80,130,255,0.30)", foot: "#020817", glass: "rgba(2,8,23,0.6)" },
  gold: { ...base, g0: "#0b0906", g1: "#2a1f0a", g2: "#4a3609", glow: "rgba(255,200,90,0.28)", foot: "#0b0906", red: "#c9a96a", redHi: "#ffd98a", gold: "#e8c77a" },
};

export const flex = (s: CSSProperties = {}): CSSProperties => ({ display: "flex", ...s });

/** Layered background: diagonal gradient, warm glow, floodlight beams and pitch-box lines. */
export function Backdrop({ p, pitch = true }: { p: Palette; pitch?: boolean }) {
  return (
    <div style={flex({ position: "absolute", left: 0, top: 0, width: W, height: H })}>
      <div style={flex({ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", backgroundImage: `linear-gradient(135deg, ${p.g0} 0%, ${p.g1} 55%, ${p.g2} 100%)` })} />
      <div style={flex({ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", backgroundImage: `radial-gradient(circle at 82% 16%, ${p.glow} 0%, rgba(0,0,0,0) 55%)` })} />
      <div style={flex({ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", backgroundImage: "linear-gradient(115deg, rgba(0,0,0,0) 30%, rgba(255,200,180,0.06) 34%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 58%, rgba(255,200,180,0.05) 62%, rgba(0,0,0,0) 67%)" })} />
      {pitch ? <div style={flex({ position: "absolute", left: 640, top: -2, width: 400, height: 180, border: `2px solid ${p.line}` })} /> : null}
      {pitch ? <div style={flex({ position: "absolute", left: 740, top: -2, width: 200, height: 66, border: `2px solid ${p.line}` })} /> : null}
      <div style={flex({ position: "absolute", left: 0, top: 0, width: W, height: 6, backgroundColor: p.red })} />
    </div>
  );
}

export function Label({ children, p, note, size = 18 }: { children: ReactNode; p: Palette; note?: string; size?: number }) {
  return (
    <div style={flex({ alignItems: "center", justifyContent: "space-between", width: "100%" })}>
      <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: size, letterSpacing: 4, color: p.gold, textTransform: "uppercase" }}>{children}</div>
      {note ? <div style={{ fontFamily: F.head, fontWeight: 500, fontSize: size - 4, letterSpacing: 2, color: p.dim, textTransform: "uppercase" }}>{note}</div> : null}
    </div>
  );
}

export function Rule({ p }: { p: Palette }) {
  return <div style={flex({ width: "100%", height: 2, backgroundColor: p.gold, opacity: 0.55, margin: "18px 0" })} />;
}

export function Glass({ p, title, note, children, style }: { p: Palette; title?: string; note?: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={flex({
        flexDirection: "column",
        position: "relative",
        backgroundColor: p.glass,
        backgroundImage: "linear-gradient(180deg, rgba(246,244,241,0.07) 0%, rgba(0,0,0,0) 40%)",
        border: `1.5px solid ${p.line}`,
        borderLeft: `4px solid ${p.red}`,
        padding: "22px 26px",
        ...style,
      })}
    >
      {title ? <div style={flex({ marginBottom: 14 })}><Label p={p} note={note}>{title}</Label></div> : null}
      {children}
    </div>
  );
}

export function Crest({ team, size, p }: { team: TeamRef; size: number; p: Palette }) {
  if (team.logo) return <img src={team.logo} width={size} height={size} style={{ objectFit: "contain" }} />;
  return (
    <div
      style={flex({
        width: size, height: size, borderRadius: size, border: `3px solid ${p.gold}`, alignItems: "center", justifyContent: "center",
        fontFamily: F.display, fontSize: size * 0.34, color: p.text, backgroundColor: "rgba(0,0,0,0.25)",
      })}
    >
      {team.short}
    </div>
  );
}

export function ResultChip({ r, p, size = 30 }: { r: "W" | "D" | "L"; p: Palette; size?: number }) {
  const bg = r === "W" ? "#22a861" : r === "D" ? p.gold : "#e0242b";
  return (
    <div style={flex({ width: size, height: size, alignItems: "center", justifyContent: "center", backgroundColor: bg, color: r === "D" ? "#1a0408" : "#fff", fontFamily: F.head, fontWeight: 700, fontSize: size * 0.55 })}>
      {r}
    </div>
  );
}

/** Small donut: wins · draws · losses from Arsenal's perspective. */
export function Donut({ rec, p, size = 150, thickness = 22 }: { rec: RecordSplit; p: Palette; size?: number; thickness?: number }) {
  const total = rec.wins + rec.draws + rec.losses;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const segs = [
    { v: rec.wins, color: p.win },
    { v: rec.draws, color: p.draw },
    { v: rec.losses, color: p.loss },
  ];
  let offset = 0;
  const arcs = segs.map((s, i) => {
    const len = total ? (s.v / total) * c : 0;
    const el = (
      <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeWidth={thickness}
        strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    );
    offset += len;
    return el;
  });
  return (
    <div style={flex({ position: "relative", width: size, height: size, alignItems: "center", justifyContent: "center" })}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: "absolute", left: 0, top: 0 }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(246,244,241,0.1)" strokeWidth={thickness} />
        {total ? arcs : null}
      </svg>
      <div style={flex({ flexDirection: "column", alignItems: "center" })}>
        <div style={{ fontFamily: F.display, fontSize: size * 0.27, color: p.text, lineHeight: 1 }}>{String(total)}</div>
        <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 12, letterSpacing: 2, color: p.dim }}>PLAYED</div>
      </div>
    </div>
  );
}

export function DonutLegend({ rec, p, opp }: { rec: RecordSplit; p: Palette; opp: string }) {
  const item = (color: string, v: number, t: string) => (
    <div style={flex({ alignItems: "center", marginBottom: 8 })}>
      <div style={flex({ width: 14, height: 14, backgroundColor: color, marginRight: 10 })} />
      <div style={{ fontFamily: F.display, fontSize: 30, color: p.text, width: 46 }}>{String(v)}</div>
      <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 15, letterSpacing: 2, color: p.dim }}>{t}</div>
    </div>
  );
  return (
    <div style={flex({ flexDirection: "column" })}>
      {item(p.win, rec.wins, "ARSENAL WINS")}
      {item(p.draw, rec.draws, "DRAWS")}
      {item(p.loss, rec.losses, `${opp.toUpperCase()} WINS`)}
    </div>
  );
}

/** Ten-segment bar ("■■■■■■■■□□") with the percentage on the right. */
export function SegBar({ label, pct, p }: { label: string; pct: number; p: Palette }) {
  const filled = Math.round(Math.max(0, Math.min(100, pct)) / 10);
  return (
    <div style={flex({ flexDirection: "column", marginBottom: 14 })}>
      <div style={flex({ justifyContent: "space-between", marginBottom: 6 })}>
        <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 17, letterSpacing: 2, color: p.text, textTransform: "uppercase" }}>{label}</div>
        <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 18, color: p.hi }}>{`${Math.round(pct)}%`}</div>
      </div>
      <div style={flex({})}>
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} style={flex({ flex: 1, height: 16, marginRight: i < 9 ? 5 : 0, backgroundColor: i < filled ? (i >= 8 ? p.hi : p.red) : "rgba(246,244,241,0.12)" })} />
        ))}
      </div>
    </div>
  );
}

export function Footer({ d, p, label }: { d: FlyerData; p: Palette; label: string }) {
  const credits = [d.dataSource, d.photo.url ? d.photo.credit : ""].filter(Boolean).join(" · ");
  return (
    <div style={flex({ position: "absolute", left: 0, top: H - FOOT, width: W, height: FOOT, backgroundColor: p.foot, borderTop: `4px solid ${p.red}`, alignItems: "center", padding: "0 40px" })}>
      <div style={flex({ flexDirection: "column", flex: 1, overflow: "hidden" })}>
        <div style={{ fontFamily: F.head, fontWeight: 700, fontSize: 14, letterSpacing: 4, color: p.footLabel }}>{label.toUpperCase()}</div>
        <div style={{ fontFamily: F.mono, fontSize: 13, color: p.text, opacity: 0.85, marginTop: 4, lineClamp: 2, maxWidth: 760 }}>{credits || " "}</div>
      </div>
      <div style={flex({ alignItems: "center" })}>
        <div style={{ fontFamily: F.display, fontSize: 26, color: p.text, letterSpacing: 1 }}>GOONER</div>
        <div style={{ fontFamily: F.display, fontSize: 26, color: p.red === p.gold ? p.hi : p.redHi, letterSpacing: 1 }}>GRAPHICS</div>
      </div>
    </div>
  );
}

export function SampleStamp({ d, p }: { d: FlyerData; p: Palette }) {
  if (!d.isSample) return null;
  return (
    <div style={flex({ position: "absolute", left: W - 210, top: H - FOOT - 40, padding: "4px 12px", backgroundColor: "rgba(0,0,0,0.55)", border: `2px solid ${p.hi}`, color: p.hi, fontFamily: F.head, fontWeight: 700, fontSize: 14, letterSpacing: 4 })}>
      SAMPLE DATA
    </div>
  );
}

const LONDON = "Europe/London";
export function kickoff(fx: FixtureInfo) {
  const d = new Date(fx.date);
  if (Number.isNaN(d.getTime())) return { day: "", time: "" };
  const day = new Intl.DateTimeFormat("en-GB", { timeZone: LONDON, weekday: "short", day: "numeric", month: "short" }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: LONDON, hour: "2-digit", minute: "2-digit", timeZoneName: "short" }).format(d);
  return { day, time };
}

export function metaLine(fx: FixtureInfo) {
  const { day, time } = kickoff(fx);
  return [fx.competition, fx.venue, [day, time].filter(Boolean).join(", ")].filter(Boolean).join("  •  ").toUpperCase();
}

/** Fit a surname into a width by shrinking the font (Anton is ~0.5em per glyph). */
export function fitSize(text: string, maxWidth: number, max: number, min = 40) {
  const est = text.length * 0.47;
  return Math.max(min, Math.min(max, Math.floor(maxWidth / Math.max(est, 1))));
}

/** Player photo/cutout with lighting, anchored to the bottom of a panel. */
export function PlayerPanel({ d, p, width, height, top }: { d: FlyerData; p: Palette; width: number; height: number; top: number }) {
  const ph = d.photo;
  const scale = ph.scale || 1;
  const imgH = Math.round(height * 0.98 * scale);
  return (
    <div style={flex({ position: "absolute", left: 0, top, width, height, overflow: "hidden" })}>
      <div style={flex({ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", backgroundImage: `radial-gradient(ellipse at 50% 62%, ${p.glow} 0%, rgba(0,0,0,0) 60%)` })} />
      <div style={flex({ position: "absolute", left: 0, top: 0, width, height, backgroundImage: "radial-gradient(ellipse 30% 70% at 50% 0%, rgba(255,240,230,0.13) 0%, rgba(0,0,0,0) 100%)" })} />
      {ph.url ? (
        ph.fit === "cover" ? (
          <img src={ph.url} width={width} height={height} style={{ position: "absolute", left: ph.offsetX, top: 0, objectFit: "cover", width: width, height }} />
        ) : (
          <img src={ph.url} width={width} height={imgH} style={{ position: "absolute", left: ph.offsetX, top: height - imgH, objectFit: "contain", objectPosition: "center bottom", width, height: imgH }} />
        )
      ) : (
        <Silhouette width={width} height={height} p={p} />
      )}
    </div>
  );
}

function Silhouette({ width, height, p }: { width: number; height: number; p: Palette }) {
  const cx = width / 2;
  return (
    <div style={flex({ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" })}>
      <div style={flex({ position: "absolute", left: cx - 70, top: height * 0.2, width: 140, height: 160, borderRadius: 80, backgroundColor: "rgba(0,0,0,0.35)" })} />
      <div style={flex({ position: "absolute", left: cx - 190, top: height * 0.34, width: 380, height: height * 0.7, borderRadius: 160, backgroundColor: "rgba(0,0,0,0.35)" })} />
      <div style={flex({ position: "absolute", left: 40, top: height * 0.12, width: width - 80, justifyContent: "center", fontFamily: F.head, fontWeight: 600, fontSize: 18, letterSpacing: 4, color: p.dim })}>
        ADD A PLAYER PHOTO
      </div>
    </div>
  );
}

export function NumberChip({ n, p, size = 40 }: { n: string; p: Palette; size?: number }) {
  if (!n) return null;
  return (
    <div style={flex({ backgroundColor: p.red, padding: "2px 12px", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontWeight: 700, fontSize: size * 0.62, color: "#fff", height: size })}>
      {`#${n}`}
    </div>
  );
}

/** Full-width shade above the footer: grounds the cutout and keeps the name legible. */
export function BottomShade({ p, height = 460 }: { p: Palette; height?: number }) {
  return <div style={flex({ position: "absolute", left: 0, top: H - FOOT - height, width: W, height, backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0) 0%, ${p.foot}d9 100%)` })} />;
}
