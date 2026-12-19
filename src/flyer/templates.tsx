/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */
import type { FlyerData } from "@/lib/types";
import {
  Backdrop, BottomShade, Crest, Donut, DonutLegend, F, FOOT, Footer, Glass, H, Label, NumberChip, PALETTES, PlayerPanel,
  ResultChip, Rule, SampleStamp, SegBar, W, fitSize, flex, metaLine, type Palette,
} from "./kit";

const HEADER = 196;

function MatchHeader({ d, p }: { d: FlyerData; p: Palette }) {
  const fx = d.fixture;
  return (
    <div style={flex({ position: "absolute", left: 0, top: 22, width: W, height: HEADER - 22, alignItems: "center", justifyContent: "space-between", padding: "0 48px" })}>
      <Crest team={fx.home} size={104} p={p} />
      <div style={flex({ flexDirection: "column", alignItems: "center", flex: 1, padding: "0 20px" })}>
        <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 20, letterSpacing: 8, color: p.gold }}>
          {`${fx.home.short}  V  ${fx.away.short}`}
        </div>
        <div style={{ fontFamily: F.display, fontSize: fitSize(d.kicker, 700, 88, 48), color: p.text, lineHeight: 1.05, letterSpacing: 2 }}>{d.kicker}</div>
        <div style={{ fontFamily: F.head, fontWeight: 500, fontSize: 19, letterSpacing: 2, color: p.dim, textAlign: "center" }}>{metaLine(fx)}</div>
      </div>
      <Crest team={fx.away} size={104} p={p} />
    </div>
  );
}

/** The spec's "Pick & Generate" matchday preview: player cutout + season HUD + head-to-head. */
export function PreviewFlyer({ d }: { d: FlyerData }) {
  const p = PALETTES[d.theme];
  const bodyTop = HEADER;
  const bodyH = H - FOOT - bodyTop;
  const RX = 556;
  const RW = W - RX - 44;
  const opp = d.fixture.home.id === 42 ? d.fixture.away : d.fixture.home;
  return (
    <div style={flex({ position: "relative", width: W, height: H, color: p.text, fontFamily: F.ui })}>
      <Backdrop p={p} />
      <div style={flex({ position: "absolute", left: 48, top: HEADER - 2, width: W - 96, height: 2, backgroundColor: "rgba(201,169,106,0.55)" })} />
      <MatchHeader d={d} p={p} />
      <PlayerPanel d={d} p={p} width={540} height={bodyH} top={bodyTop} />
      <BottomShade p={p} height={420} />

      {/* Name block over the photo */}
      <div style={flex({ position: "absolute", left: 44, top: bodyTop + bodyH - 250, width: 500, flexDirection: "column" })}>
        <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 34, letterSpacing: 8, color: p.gold, textTransform: "uppercase" }}>{d.player.firstName}</div>
        <div style={{ fontFamily: F.display, fontSize: fitSize(d.player.lastName, 480, 120, 56), lineHeight: 1, color: p.text, textTransform: "uppercase", textShadow: "0 6px 40px rgba(0,0,0,0.6)" }}>
          {d.player.lastName}
        </div>
        <div style={flex({ alignItems: "center", marginTop: 12 })}>
          <NumberChip n={d.player.number} p={p} size={38} />
          <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 21, letterSpacing: 3, color: p.text, marginLeft: 14, textTransform: "uppercase" }}>{d.player.position}</div>
        </div>
      </div>

      {/* Right column */}
      <div style={flex({ position: "absolute", left: RX, top: bodyTop + 26, width: RW, flexDirection: "column" })}>
        <Label p={p} note={d.season}>Player spotlight</Label>
        <div style={flex({ flexWrap: "wrap", marginTop: 16, justifyContent: "space-between" })}>
          {d.tiles.slice(0, 4).map((t, i) => (
            <div key={i} style={flex({ flexDirection: "column", width: (RW - 14) / 2, height: 150, marginBottom: 14, padding: "16px 20px", backgroundColor: p.glass, border: `1.5px solid ${p.line}`, borderLeft: `4px solid ${p.red}`, backgroundImage: "linear-gradient(180deg, rgba(246,244,241,0.07) 0%, rgba(0,0,0,0) 45%)" })}>
              <div style={{ fontFamily: F.display, fontSize: fitSize(t.value, (RW - 14) / 2 - 40, 76, 40), lineHeight: 1.05, color: p.text }}>{t.value}</div>
              <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 15, letterSpacing: 3, color: p.dim, textTransform: "uppercase", marginTop: 6 }}>{t.label}</div>
            </div>
          ))}
        </div>
        <Rule p={p} />
        <Label p={p}>Form & radar</Label>
        <div style={flex({ flexDirection: "column", marginTop: 16 })}>
          {d.bars.slice(0, 3).map((b, i) => <SegBar key={i} label={b.label} pct={b.pct} p={p} />)}
        </div>
        <Rule p={p} />
        <Label p={p} note={d.recordLabel}>{`Head-to-head vs ${opp.short}`}</Label>
        <div style={flex({ alignItems: "center", marginTop: 18 })}>
          <Donut rec={d.record} p={p} size={150} />
          <div style={flex({ marginLeft: 28 })}><DonutLegend rec={d.record} p={p} opp={opp.short} /></div>
        </div>
        {d.h2hHeadline ? (
          <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 22, letterSpacing: 1, color: p.hi, marginTop: 16, textTransform: "uppercase" }}>{d.h2hHeadline}</div>
        ) : null}
      </div>

      <SampleStamp d={d} p={p} />
      <Footer d={d} p={p} label={d.footer} />
    </div>
  );
}

/** Player-only card: every season stat across all competitions on one page. */
export function SpotlightFlyer({ d }: { d: FlyerData }) {
  const p = PALETTES[d.theme];
  const bodyH = H - FOOT;
  const RX = 540;
  const RW = W - RX - 44;
  return (
    <div style={flex({ position: "relative", width: W, height: H, color: p.text, fontFamily: F.ui })}>
      <Backdrop p={p} pitch={false} />
      <PlayerPanel d={d} p={p} width={520} height={bodyH} top={0} />
      <BottomShade p={p} height={460} />
      <div style={flex({ position: "absolute", left: 44, top: 70, flexDirection: "column" })}>
        <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 24, letterSpacing: 7, color: p.gold }}>PLAYER SPOTLIGHT</div>
        <div style={flex({ width: 64, height: 3, backgroundColor: p.gold, marginTop: 10 })} />
      </div>
      <div style={flex({ position: "absolute", left: 44, top: bodyH - 270, width: 470, flexDirection: "column" })}>
        <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 36, letterSpacing: 8, color: p.gold, textTransform: "uppercase" }}>{d.player.firstName}</div>
        <div style={{ fontFamily: F.display, fontSize: fitSize(d.player.lastName, 460, 130, 56), lineHeight: 1, color: p.text, textTransform: "uppercase", textShadow: "0 6px 40px rgba(0,0,0,0.6)" }}>{d.player.lastName}</div>
        <div style={flex({ alignItems: "center", marginTop: 12 })}>
          <NumberChip n={d.player.number} p={p} size={40} />
          <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 22, letterSpacing: 3, color: p.text, marginLeft: 14, textTransform: "uppercase" }}>{d.player.position}</div>
        </div>
      </div>

      <div style={flex({ position: "absolute", left: RX, top: 56, width: RW, flexDirection: "column" })}>
        <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 19, letterSpacing: 5, color: p.gold }}>{`${d.season} · ALL COMPETITIONS`}</div>
        <div style={{ fontFamily: F.display, fontSize: 60, lineHeight: 1.1, color: p.text }}>SEASON SO FAR</div>
        <div style={flex({ marginTop: 22, justifyContent: "space-between" })}>
          {d.tiles.slice(0, 4).map((t, i) => (
            <div key={i} style={flex({ flexDirection: "column", flex: 1, paddingLeft: i ? 14 : 0, borderLeft: i ? `1px solid ${p.line}` : "none" })}>
              <div style={flex({ height: 72, alignItems: "flex-end" })}>
                <div style={{ fontFamily: F.display, fontSize: fitSize(t.value, RW / 4 - 20, 66, 34), lineHeight: 1.05, color: i === 2 || i === 3 ? p.hi : p.text }}>{t.value}</div>
              </div>
              <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 14, letterSpacing: 3, color: p.dim, textTransform: "uppercase", marginTop: 4 }}>{t.label}</div>
            </div>
          ))}
        </div>
        <Rule p={p} />
        <Label p={p} note="Apps · G · A · Rating">By competition</Label>
        <div style={flex({ flexDirection: "column", marginTop: 12 })}>
          {d.compRows.slice(0, 5).map((r, i) => (
            <div key={i} style={flex({ alignItems: "center", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid rgba(246,244,241,0.08)` })}>
              <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 19, letterSpacing: 1, color: p.text, textTransform: "uppercase", maxWidth: 260 }}>{r.comp}</div>
              <div style={{ fontFamily: F.mono, fontSize: 18, color: p.hi }}>{`${r.apps} · ${r.goals} · ${r.assists} · ${r.rating}`}</div>
            </div>
          ))}
        </div>
        <Rule p={p} />
        <Label p={p}>The full sheet</Label>
        <div style={flex({ flexDirection: "column", marginTop: 10 })}>
          {d.sheet.slice(0, 12).map((r, i) => (
            <div key={i} style={flex({ justifyContent: "space-between", padding: "7px 0", borderBottom: `1px solid rgba(246,244,241,0.08)` })}>
              <div style={{ fontFamily: F.head, fontWeight: 500, fontSize: 17, letterSpacing: 2, color: p.text, textTransform: "uppercase" }}>{r.label}</div>
              <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 18, color: p.hi }}>{r.value}</div>
            </div>
          ))}
        </div>
      </div>
      <SampleStamp d={d} p={p} />
      <Footer d={d} p={p} label={d.footer} />
    </div>
  );
}

/** Team matchday card: last meetings, form, rivalry donut, line-ups and numbers. */
export function MatchdayFlyer({ d }: { d: FlyerData }) {
  const p = PALETTES[d.theme];
  const fx = d.fixture;
  const arsenalHome = fx.home.id === 42 || fx.home.short === "ARS";
  const opp = arsenalHome ? fx.away : fx.home;
  const ars = arsenalHome ? fx.home : fx.away;
  const L = 44;
  const CW = W - 2 * L;
  return (
    <div style={flex({ position: "relative", width: W, height: H, color: p.text, fontFamily: F.ui })}>
      <Backdrop p={p} />
      {d.photo.url ? (
        <div style={flex({ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" })}>
          <img src={d.photo.url} width={W} height={H} style={{ objectFit: "cover", opacity: 0.55 }} />
          <div style={flex({ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", backgroundImage: "linear-gradient(180deg, rgba(6,7,12,0.78) 0%, rgba(6,7,12,0.42) 28%, rgba(6,7,12,0.6) 62%, rgba(6,7,12,0.92) 100%)" })} />
        </div>
      ) : null}

      {/* Header */}
      <div style={flex({ position: "absolute", left: 0, top: 40, width: W, flexDirection: "column", alignItems: "center" })}>
        <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 22, letterSpacing: 8, color: p.gold }}>{d.kicker}</div>
        <div style={flex({ alignItems: "center", marginTop: 6 })}>
          <Crest team={fx.home} size={96} p={p} />
          <div style={{ fontFamily: F.display, fontSize: 112, lineHeight: 1.05, color: p.text, margin: "0 30px" }}>{`${fx.home.short} v ${fx.away.short}`}</div>
          <Crest team={fx.away} size={96} p={p} />
        </div>
        <div style={{ fontFamily: F.head, fontWeight: 500, fontSize: 20, letterSpacing: 2, color: p.dim }}>{metaLine(fx)}</div>
      </div>

      {/* Row 1 */}
      <div style={flex({ position: "absolute", left: L, top: 300, width: CW, justifyContent: "space-between" })}>
        <Glass p={p} title="Last 5 meetings" style={{ width: CW / 2 - 12, height: 420 }}>
          {d.meetings.length ? (
            d.meetings.slice(0, 5).map((m, i) => (
              <div key={i} style={flex({ alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: i < 4 ? "1px solid rgba(246,244,241,0.08)" : "none" })}>
                <div style={flex({ flexDirection: "column", width: 120 })}>
                  <div style={{ fontFamily: F.mono, fontSize: 14, color: p.dim }}>{m.date}</div>
                  <div style={{ fontFamily: F.head, fontWeight: 500, fontSize: 12, letterSpacing: 1, color: p.dim, textTransform: "uppercase" }}>{m.comp.slice(0, 18)}</div>
                </div>
                <div style={{ fontFamily: F.display, fontSize: 30, color: p.text, flex: 1, textAlign: "center" }}>{`${m.home}  ${m.score}  ${m.away}`}</div>
                <ResultChip r={m.result} p={p} size={32} />
              </div>
            ))
          ) : (
            <div style={{ fontFamily: F.head, fontSize: 18, color: p.dim }}>No previous meetings found.</div>
          )}
        </Glass>
        <Glass p={p} title="Form & rivalry" note="Last 5" style={{ width: CW / 2 - 12, height: 420 }}>
          {[{ t: ars, f: d.formArsenal }, { t: opp, f: d.formOpponent }].map((row, i) => (
            <div key={i} style={flex({ alignItems: "center", justifyContent: "space-between", marginBottom: 14 })}>
              <div style={{ fontFamily: F.display, fontSize: 30, color: p.text, width: 80 }}>{row.t.short}</div>
              <div style={flex({})}>
                {row.f.slice(-5).map((r, j) => <div key={j} style={flex({ marginLeft: 8 })}><ResultChip r={r} p={p} size={38} /></div>)}
              </div>
            </div>
          ))}
          <div style={flex({ width: "100%", height: 1, backgroundColor: p.line, margin: "8px 0 16px" })} />
          <div style={flex({ alignItems: "center" })}>
            <Donut rec={d.record} p={p} size={140} thickness={20} />
            <div style={flex({ flexDirection: "column", marginLeft: 22 })}>
              <div style={{ fontFamily: F.head, fontWeight: 600, fontSize: 13, letterSpacing: 3, color: p.gold, marginBottom: 8 }}>{d.recordLabel.toUpperCase()}</div>
              <DonutLegend rec={d.record} p={p} opp={opp.short} />
            </div>
          </div>
        </Glass>
      </div>

      {/* Row 2: line-ups */}
      <Glass p={p} title={d.lineupTitle} style={{ position: "absolute", left: L, top: 744, width: CW, height: 230 }}>
        <div style={flex({ justifyContent: "space-between" })}>
          {d.lineups.map((l, i) => (
            <div key={i} style={flex({ flexDirection: "column", width: CW / 2 - 50 })}>
              <div style={flex({ alignItems: "baseline", marginBottom: 8 })}>
                <div style={{ fontFamily: F.head, fontWeight: 700, fontSize: 20, letterSpacing: 2, color: p.gold, textTransform: "uppercase" }}>{l.team}</div>
                <div style={{ fontFamily: F.mono, fontSize: 16, color: p.dim, marginLeft: 12 }}>{l.formation}</div>
              </div>
              <div style={flex({ flexWrap: "wrap" })}>
                {l.players.slice(0, 11).map((n, j) => (
                  <div key={j} style={{ fontFamily: F.head, fontWeight: 500, fontSize: 19, color: p.text, marginRight: 14, marginBottom: 4, textTransform: "uppercase" }}>{n}</div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Glass>

      {/* Row 3: numbers */}
      <Glass p={p} title="By the numbers" style={{ position: "absolute", left: L, top: 994, width: CW, height: 236 }}>
        <div style={flex({})}>
          {d.facts.slice(0, 3).map((f, i) => (
            <div key={i} style={flex({ flexDirection: "column", flex: 1, paddingLeft: i ? 22 : 0, borderLeft: i ? `1px solid ${p.line}` : "none" })}>
              <div style={{ fontFamily: F.display, fontSize: fitSize(f.value, 260, 72, 36), lineHeight: 1.05, color: p.hi }}>{f.value}</div>
              <div style={{ fontFamily: F.head, fontWeight: 500, fontSize: 17, letterSpacing: 1, color: p.text, textTransform: "uppercase", maxWidth: 280 }}>{f.label}</div>
            </div>
          ))}
        </div>
      </Glass>

      <SampleStamp d={d} p={p} />
      <Footer d={d} p={p} label={d.footer} />
    </div>
  );
}
