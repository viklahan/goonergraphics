"use client";
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from "react";
import { PhotoPicker } from "./PhotoPicker";
import { copyPng, downloadBlob, pngToA4Pdf, slugify } from "@/lib/client-export";
import type { FixtureInfo, FlyerData, SquadPlayer, TemplateId, ThemeId } from "@/lib/types";

const TEMPLATES: { id: TemplateId; label: string }[] = [
  { id: "preview", label: "Preview" },
  { id: "spotlight", label: "Spotlight" },
  { id: "matchday", label: "Matchday" },
];
const THEMES: { id: ThemeId; label: string }[] = [
  { id: "home", label: "Home red" },
  { id: "navy", label: "Navy" },
  { id: "gold", label: "Black & gold" },
];

const fmtFixture = (f: FixtureInfo) => {
  const d = new Date(f.date);
  const when = Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/London" });
  return `${f.home.name} v ${f.away.name} · ${f.competition} · ${when}`;
};

// "label, value" lines <-> arrays, for the quick text editors
const toLines = <T,>(rows: T[], f: (r: T) => (string | number)[]) => rows.map((r) => f(r).join(", ")).join("\n");
const fromLines = (s: string) => s.split("\n").map((l) => l.split(",").map((x) => x.trim())).filter((r) => r.some(Boolean));

export function Studio() {
  const [status, setStatus] = useState<{ apiFootball: boolean; supabase: boolean } | null>(null);
  const [fixtures, setFixtures] = useState<FixtureInfo[]>([]);
  const [squad, setSquad] = useState<SquadPlayer[]>([]);
  const [template, setTemplate] = useState<TemplateId>("preview");
  const [theme, setTheme] = useState<ThemeId>("home");
  const [fixtureId, setFixtureId] = useState<number | null>(null);
  const [playerId, setPlayerId] = useState<number | null>(null);
  const [flyer, setFlyer] = useState<FlyerData | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [png, setPng] = useState<{ blob: Blob; url: string; ms: number } | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [jsonDraft, setJsonDraft] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ id: string; image_url: string } | null>(null);
  const renderSeq = useRef(0);

  const notify = useCallback((m: string) => {
    setToast(m);
    window.setTimeout(() => setToast((t) => (t === m ? null : t)), 4200);
  }, []);

  // Boot: integrations, fixtures, squad
  useEffect(() => {
    (async () => {
      try {
        const [s, f, q] = await Promise.all([fetch("/api/status"), fetch("/api/fixtures/next"), fetch("/api/squad")]);
        setStatus(await s.json());
        const fj = await f.json();
        const qj = await q.json();
        if (!f.ok) setWarnings((w) => [...w, `Fixtures: ${fj.error}`]);
        if (!q.ok) setWarnings((w) => [...w, `Squad: ${qj.error}`]);
        setFixtures(fj.fixtures ?? []);
        setSquad(qj.players ?? []);
        setFixtureId(fj.fixtures?.[0]?.id ?? null);
        setPlayerId(qj.players?.find((p: SquadPlayer) => p.number === 7)?.id ?? qj.players?.[0]?.id ?? null);
      } catch {
        setWarnings(["Could not reach the server."]);
      }
    })();
  }, []);

  const render = useCallback(async (d: FlyerData) => {
    const seq = ++renderSeq.current;
    setRendering(true);
    const t0 = performance.now();
    try {
      const r = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `HTTP ${r.status}`);
      const blob = await r.blob();
      if (seq !== renderSeq.current) return; // a newer render superseded this one
      setPng((old) => {
        if (old) URL.revokeObjectURL(old.url);
        return { blob, url: URL.createObjectURL(blob), ms: Math.round(performance.now() - t0) };
      });
    } catch (e) {
      if (seq === renderSeq.current) notify(`Render failed: ${(e as Error).message}`);
    } finally {
      if (seq === renderSeq.current) setRendering(false);
    }
  }, [notify]);

  // Debounced re-render while editing
  useEffect(() => {
    if (!flyer) return;
    const t = window.setTimeout(() => void render(flyer), 450);
    return () => window.clearTimeout(t);
  }, [flyer, render]);

  async function generate() {
    setLoading("Loading match data…");
    setSaved(null);
    try {
      const qs = new URLSearchParams({ template });
      if (fixtureId) qs.set("fixtureId", String(fixtureId));
      if (playerId && template !== "matchday") qs.set("playerId", String(playerId));
      const r = await fetch(`/api/flyer-data?${qs}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      const next: FlyerData = { ...j.flyer, theme };
      // Keep the chosen photo when only the template or fixture changes for the same player.
      if (flyer && flyer.player.id === next.player.id && flyer.photo.url) next.photo = flyer.photo;
      setWarnings(j.warnings ?? []);
      setFlyer(next);
    } catch (e) {
      notify(`Could not load data: ${(e as Error).message}`);
    } finally {
      setLoading(null);
    }
  }

  const patch = (p: Partial<FlyerData>) => setFlyer((f) => (f ? { ...f, ...p } : f));
  const fileBase = flyer
    ? slugify(`${flyer.template}-${flyer.fixture.home.short}-v-${flyer.fixture.away.short}-${flyer.template === "matchday" ? "" : flyer.player.lastName}`)
    : "flyer";

  async function exportPdf() {
    if (!png) return;
    try {
      downloadBlob(await pngToA4Pdf(png.blob), `${fileBase}-a4.pdf`);
    } catch (e) {
      notify(`PDF export failed: ${(e as Error).message}`);
    }
  }

  async function saveArchive() {
    if (!flyer) return;
    setLoading("Saving to the archive…");
    try {
      const r = await fetch("/api/flyers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(flyer) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setSaved(j);
      notify("Saved to the community archive.");
    } catch (e) {
      notify(`Save failed: ${(e as Error).message}`);
    } finally {
      setLoading(null);
    }
  }

  const player = squad.find((p) => p.id === playerId);
  const playerName = flyer && flyer.template !== "matchday" && flyer.player.lastName ? `${flyer.player.firstName} ${flyer.player.lastName}`.trim() : player?.name ?? "";

  return (
    <main className="studio">
      <section className="stage" aria-label="Preview">
        <div className="frame">
          {png ? <img src={png.url} alt="Generated flyer preview" /> : (
            <div className="empty">
              <div>
                <p style={{ font: "400 34px/1 var(--display)", color: "var(--text)", margin: "0 0 10px" }}>PICK &amp; GENERATE</p>
                <p style={{ margin: 0 }}>Choose a template, a fixture and a player, then hit Generate flyer.</p>
              </div>
            </div>
          )}
          {(rendering || loading) && <div className="busy" role="status">{loading ?? "Rendering…"}</div>}
        </div>
        <p className="meta">1080 × 1350 · 4:5{png ? ` · rendered in ${png.ms} ms` : ""}</p>
      </section>

      <aside className="rail" aria-label="Flyer editor">
        <div className="rail-scroll">
          {status && !status.apiFootball && <p className="note warn">No API-Football key is configured, so the studio runs on sample placeholders. Add <code>API_FOOTBALL_KEY</code> for live fixtures and stats.</p>}
          {warnings.map((w, i) => <p key={i} className="note">{w}</p>)}

          <div>
            <p className="legend">Template</p>
            <div className="seg" role="group" aria-label="Template">
              {TEMPLATES.map((t) => (
                <button key={t.id} type="button" aria-pressed={template === t.id} onClick={() => setTemplate(t.id)}>{t.label}</button>
              ))}
            </div>
          </div>

          <label className="field"><span>Fixture</span>
            <select className="select" value={fixtureId ?? ""} onChange={(e) => setFixtureId(Number(e.target.value) || null)}>
              {fixtures.map((f, i) => <option key={f.id ?? i} value={f.id ?? ""}>{fmtFixture(f)}</option>)}
            </select>
          </label>

          {template !== "matchday" && (
            <label className="field"><span>Player</span>
              <select className="select" value={playerId ?? ""} onChange={(e) => setPlayerId(Number(e.target.value) || null)}>
                {squad.map((p) => <option key={p.id} value={p.id}>{p.number != null ? `#${p.number} ` : ""}{p.name} · {p.position}</option>)}
              </select>
            </label>
          )}

          <label className="field"><span>Kit</span>
            <select className="select" value={theme} onChange={(e) => { const v = e.target.value as ThemeId; setTheme(v); patch({ theme: v }); }}>
              {THEMES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </label>

          <button className="btn primary" type="button" onClick={generate} disabled={!!loading}>
            Generate flyer<small>fixture + player → 1080×1350</small>
          </button>

          {flyer && (
            <>
              <details className="sec" open>
                <summary>Photo</summary>
                <div className="body">
                  <PhotoPicker playerName={playerName} playerId={flyer.player.id} photo={flyer.photo} supabaseOn={!!status?.supabase}
                    onChange={(photo) => patch({ photo })} notify={notify} />
                </div>
              </details>

              <details className="sec">
                <summary>Match header</summary>
                <div className="body">
                  <div className="grid2">
                    <label className="field"><span>Kicker</span><input className="input" value={flyer.kicker} maxLength={40} onChange={(e) => patch({ kicker: e.target.value })} /></label>
                    <label className="field"><span>Competition</span><input className="input" value={flyer.fixture.competition} maxLength={60} onChange={(e) => patch({ fixture: { ...flyer.fixture, competition: e.target.value } })} /></label>
                    <label className="field"><span>Venue</span><input className="input" value={flyer.fixture.venue} maxLength={80} onChange={(e) => patch({ fixture: { ...flyer.fixture, venue: e.target.value } })} /></label>
                    <label className="field"><span>Kick-off (ISO)</span><input className="input" value={flyer.fixture.date} maxLength={40} onChange={(e) => patch({ fixture: { ...flyer.fixture, date: e.target.value } })} /></label>
                    <label className="field"><span>Home code</span><input className="input" value={flyer.fixture.home.short} maxLength={6} onChange={(e) => patch({ fixture: { ...flyer.fixture, home: { ...flyer.fixture.home, short: e.target.value.toUpperCase() } } })} /></label>
                    <label className="field"><span>Away code</span><input className="input" value={flyer.fixture.away.short} maxLength={6} onChange={(e) => patch({ fixture: { ...flyer.fixture, away: { ...flyer.fixture.away, short: e.target.value.toUpperCase() } } })} /></label>
                  </div>
                </div>
              </details>

              {flyer.template !== "matchday" && (
                <details className="sec">
                  <summary>Player</summary>
                  <div className="body grid2">
                    <label className="field"><span>First name</span><input className="input" value={flyer.player.firstName} maxLength={40} onChange={(e) => patch({ player: { ...flyer.player, firstName: e.target.value } })} /></label>
                    <label className="field"><span>Surname</span><input className="input" value={flyer.player.lastName} maxLength={40} onChange={(e) => patch({ player: { ...flyer.player, lastName: e.target.value } })} /></label>
                    <label className="field"><span>Shirt number</span><input className="input" value={flyer.player.number} maxLength={4} onChange={(e) => patch({ player: { ...flyer.player, number: e.target.value } })} /></label>
                    <label className="field"><span>Position</span><input className="input" value={flyer.player.position} maxLength={40} onChange={(e) => patch({ player: { ...flyer.player, position: e.target.value } })} /></label>
                  </div>
                </details>
              )}

              {flyer.template !== "matchday" && (
                <details className="sec">
                  <summary>{flyer.template === "spotlight" ? "Summary numbers" : "Season stats HUD"}</summary>
                  <div className="body grid2">
                    {flyer.tiles.map((t, i) => (
                      <div key={i} className="flex flex-col gap-1">
                        <input className="input" aria-label={`Stat ${i + 1} value`} value={t.value} maxLength={16} onChange={(e) => patch({ tiles: flyer.tiles.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} />
                        <input className="input" aria-label={`Stat ${i + 1} label`} value={t.label} maxLength={40} onChange={(e) => patch({ tiles: flyer.tiles.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                      </div>
                    ))}
                  </div>
                </details>
              )}

              {flyer.template === "preview" && (
                <details className="sec">
                  <summary>Form bars &amp; head-to-head</summary>
                  <div className="body">
                    {flyer.bars.map((b, i) => (
                      <div key={i} className="grid2">
                        <input className="input" aria-label={`Bar ${i + 1} label`} value={b.label} maxLength={30} onChange={(e) => patch({ bars: flyer.bars.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                        <input className="input" aria-label={`Bar ${i + 1} percent`} type="number" min={0} max={100} value={b.pct} onChange={(e) => patch({ bars: flyer.bars.map((x, j) => (j === i ? { ...x, pct: Math.max(0, Math.min(100, Number(e.target.value))) } : x)) })} />
                      </div>
                    ))}
                    <label className="field"><span>Head-to-head line</span><input className="input" value={flyer.h2hHeadline} maxLength={80} onChange={(e) => patch({ h2hHeadline: e.target.value })} /></label>
                    <RecordEditor flyer={flyer} patch={patch} />
                  </div>
                </details>
              )}

              {flyer.template === "spotlight" && (
                <details className="sec">
                  <summary>Competitions &amp; stat sheet</summary>
                  <div className="body">
                    <label className="field"><span>By competition: comp, apps, goals, assists, rating</span>
                      <textarea className="textarea" defaultValue={toLines(flyer.compRows, (r) => [r.comp, r.apps, r.goals, r.assists, r.rating])} key={`c-${JSON.stringify(flyer.compRows)}`}
                        onBlur={(e) => patch({ compRows: fromLines(e.target.value).slice(0, 6).map((r) => ({ comp: r[0] ?? "", apps: Number(r[1]) || 0, goals: Number(r[2]) || 0, assists: Number(r[3]) || 0, rating: (r[4] ?? "–").slice(0, 6) })) })} />
                    </label>
                    <label className="field"><span>Stat sheet: label, value (up to 12 lines)</span>
                      <textarea className="textarea" rows={8} defaultValue={toLines(flyer.sheet, (r) => [r.label, r.value])} key={`s-${JSON.stringify(flyer.sheet)}`}
                        onBlur={(e) => patch({ sheet: fromLines(e.target.value).slice(0, 12).map((r) => ({ label: r[0] ?? "", value: r.slice(1).join(", ") })) })} />
                    </label>
                  </div>
                </details>
              )}

              {flyer.template === "matchday" && (
                <details className="sec">
                  <summary>Line-ups, rivalry &amp; numbers</summary>
                  <div className="body">
                    <label className="field"><span>Line-up title</span><input className="input" value={flyer.lineupTitle} maxLength={40} onChange={(e) => patch({ lineupTitle: e.target.value })} /></label>
                    {flyer.lineups.map((l, i) => (
                      <div key={i} className="flex flex-col gap-2">
                        <div className="grid2">
                          <input className="input" aria-label="Team" value={l.team} maxLength={40} onChange={(e) => patch({ lineups: flyer.lineups.map((x, j) => (j === i ? { ...x, team: e.target.value } : x)) as FlyerData["lineups"] })} />
                          <input className="input" aria-label="Formation" value={l.formation} maxLength={12} onChange={(e) => patch({ lineups: flyer.lineups.map((x, j) => (j === i ? { ...x, formation: e.target.value } : x)) as FlyerData["lineups"] })} />
                        </div>
                        <textarea className="textarea" aria-label={`${l.team} XI (one name per line or comma separated)`} defaultValue={l.players.join(", ")} key={`l-${i}-${l.players.join("|")}`}
                          onBlur={(e) => patch({ lineups: flyer.lineups.map((x, j) => (j === i ? { ...x, players: e.target.value.split(/[,\n]/).map((s) => s.trim()).filter(Boolean).slice(0, 11) } : x)) as FlyerData["lineups"] })} />
                      </div>
                    ))}
                    <RecordEditor flyer={flyer} patch={patch} />
                    <p className="legend" style={{ marginTop: 6 }}>By the numbers</p>
                    {flyer.facts.map((f, i) => (
                      <div key={i} className="grid2">
                        <input className="input" aria-label={`Fact ${i + 1} value`} value={f.value} maxLength={16} onChange={(e) => patch({ facts: flyer.facts.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} />
                        <input className="input" aria-label={`Fact ${i + 1} text`} value={f.label} maxLength={60} onChange={(e) => patch({ facts: flyer.facts.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                      </div>
                    ))}
                  </div>
                </details>
              )}

              <details className="sec">
                <summary>Footer</summary>
                <div className="body">
                  <label className="field"><span>Footer label</span><input className="input" value={flyer.footer} maxLength={80} onChange={(e) => patch({ footer: e.target.value })} /></label>
                  <label className="field"><span>Data credit</span><input className="input" value={flyer.dataSource} maxLength={120} onChange={(e) => patch({ dataSource: e.target.value })} /></label>
                </div>
              </details>

              <details className="sec">
                <summary>Advanced · edit as JSON</summary>
                <div className="body">
                  <textarea className="textarea" rows={14} value={jsonDraft ?? flyerJson(flyer)} onChange={(e) => setJsonDraft(e.target.value)} spellCheck={false} />
                  <button className="btn" type="button" onClick={() => {
                    try {
                      const parsed = JSON.parse(jsonDraft ?? flyerJson(flyer)) as FlyerData;
                      if (parsed.photo?.url === "(inline image)") parsed.photo.url = flyer.photo.url;
                      setFlyer(parsed);
                      setJsonDraft(null);
                    } catch { notify("That JSON doesn't parse."); }
                  }}>Apply JSON</button>
                </div>
              </details>
            </>
          )}
        </div>

        <div className="exportbar">
          <button className="btn primary wide" type="button" disabled={!png || rendering} onClick={() => png && downloadBlob(png.blob, `${fileBase}.png`)}>
            Download for Reddit / socials<small>PNG · 1080 × 1350</small>
          </button>
          <button className="btn" type="button" disabled={!png || rendering} onClick={exportPdf}>Printable flyer<small>A4 PDF</small></button>
          <button className="btn" type="button" disabled={!png || rendering} onClick={async () => { try { await copyPng(png!.blob); notify("Image copied to clipboard."); } catch { notify("Your browser blocked clipboard access. Use Download instead."); } }}>
            Copy image<small>clipboard</small>
          </button>
          <button className="btn wide" type="button" disabled={!flyer || !status?.supabase || flyer.isSample || !!loading} onClick={saveArchive}
            title={!status?.supabase ? "Connect Supabase to enable the archive" : flyer?.isSample ? "Sample flyers can't be archived" : undefined}>
            Save to community archive<small>{status?.supabase ? "public gallery" : "needs Supabase"}</small>
          </button>
          {saved && (
            <p className="meta wide">Saved. <a href={`/flyer/${saved.id}`}>Open its page</a> or <button type="button" className="underline" onClick={async () => { await navigator.clipboard.writeText(`${location.origin}/flyer/${saved.id}`); notify("Link copied."); }}>copy link</button>.</p>
          )}
        </div>
      </aside>
      {toast && <div className="toast" role="status">{toast}</div>}
    </main>
  );
}

function RecordEditor({ flyer, patch }: { flyer: FlyerData; patch: (p: Partial<FlyerData>) => void }) {
  const set = (k: "wins" | "draws" | "losses", v: string) => patch({ record: { ...flyer.record, [k]: Math.max(0, Math.min(999, Math.floor(Number(v) || 0))) } });
  return (
    <div className="flex flex-col gap-2">
      <label className="field"><span>Record label (donut)</span><input className="input" value={flyer.recordLabel} maxLength={40} onChange={(e) => patch({ recordLabel: e.target.value })} /></label>
      <div className="grid3">
        <label className="field"><span>Arsenal wins</span><input className="input" type="number" min={0} value={flyer.record.wins} onChange={(e) => set("wins", e.target.value)} /></label>
        <label className="field"><span>Draws</span><input className="input" type="number" min={0} value={flyer.record.draws} onChange={(e) => set("draws", e.target.value)} /></label>
        <label className="field"><span>Their wins</span><input className="input" type="number" min={0} value={flyer.record.losses} onChange={(e) => set("losses", e.target.value)} /></label>
      </div>
    </div>
  );
}

function flyerJson(flyer: FlyerData) {
  const url = flyer.photo.url?.startsWith("data:") ? "(inline image)" : flyer.photo.url;
  return JSON.stringify({ ...flyer, photo: { ...flyer.photo, url } }, null, 2);
}
