"use client";
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useState } from "react";
import { blobToDataUrl, shrinkPng } from "@/lib/client-export";
import type { CommonsImage, Photo, VaultAsset } from "@/lib/types";

type Mode = "vault" | "commons" | "upload";

interface Props {
  playerName: string;
  playerId: number | null;
  photo: Photo;
  supabaseOn: boolean;
  onChange: (p: Photo) => void;
  notify: (msg: string) => void;
}

interface Pending { blob: Blob; credit: string; license: string; sourceUrl: string | null }

export function PhotoPicker({ playerName, playerId, photo, supabaseOn, onChange, notify }: Props) {
  const [mode, setMode] = useState<Mode>(supabaseOn ? "vault" : "commons");
  const [vault, setVault] = useState<VaultAsset[]>([]);
  const [results, setResults] = useState<CommonsImage[]>([]);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<CommonsImage | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [upload, setUpload] = useState<{ blob: Blob; url: string } | null>(null);
  const [uploadCredit, setUploadCredit] = useState("");

  // Reset the search box when the selected player changes (state adjusted during render, no effect needed).
  const [queryFor, setQueryFor] = useState<string | null>(null);
  if (queryFor !== playerName) {
    setQueryFor(playerName);
    setQuery(playerName ? `${playerName} Arsenal` : "Arsenal F.C.");
  }

  const fetchVault = useCallback(
    (): Promise<VaultAsset[]> =>
      fetch(`/api/vault?player=${encodeURIComponent(playerName)}`)
        .then(async (r) => (r.ok ? ((await r.json()).assets ?? []) : []))
        .catch(() => []),
    [playerName],
  );
  const loadVault = useCallback(() => {
    if (supabaseOn && playerName) void fetchVault().then(setVault);
  }, [fetchVault, playerName, supabaseOn]);

  useEffect(() => {
    if (!supabaseOn || !playerName) return;
    let live = true;
    fetchVault().then((a) => { if (live) setVault(a); });
    return () => { live = false; };
  }, [fetchVault, playerName, supabaseOn]);

  async function search(e?: React.FormEvent) {
    e?.preventDefault();
    if (!query.trim()) return;
    setBusy("Searching Wikimedia Commons…");
    try {
      const r = await fetch(`/api/photos/search?q=${encodeURIComponent(query)}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setResults(j.images);
      if (!j.images.length) notify("No freely licensed photos found. Try a different search.");
    } catch (err) {
      notify(`Search failed: ${(err as Error).message}`);
    } finally {
      setBusy(null);
    }
  }

  /** Runs the ONNX background-removal model in the browser (WebAssembly). */
  async function cutout(source: Blob | string, credit: string, license: string, sourceUrl: string | null) {
    setBusy("Removing background in your browser… the first run downloads the model (~40 MB)");
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const out = await removeBackground(source, {
        output: { format: "image/png" },
        progress: (key: string, cur: number, total: number) => {
          if (key.startsWith("fetch") && total) setBusy(`Downloading model… ${Math.round((cur / total) * 100)}%`);
          else if (key.startsWith("compute")) setBusy("Isolating the player…");
        },
      });
      const small = await shrinkPng(out);
      onChange({ ...photo, url: await blobToDataUrl(small), credit, fit: "cutout", offsetX: 0, scale: 1 });
      setPending({ blob: small, credit, license, sourceUrl });
    } catch (err) {
      notify(`Background removal failed: ${(err as Error).message}`);
    } finally {
      setBusy(null);
    }
  }

  async function saveToVault() {
    if (!pending) return;
    setBusy("Saving cutout to the Media Vault…");
    try {
      const fd = new FormData();
      fd.set("file", new File([pending.blob], "cutout.png", { type: "image/png" }));
      fd.set("player_name", playerName);
      if (playerId) fd.set("player_id", String(playerId));
      fd.set("attribution", pending.credit);
      fd.set("license", pending.license);
      if (pending.sourceUrl) fd.set("source_url", pending.sourceUrl);
      const r = await fetch("/api/vault", { method: "POST", body: fd });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      onChange({ ...photo, url: j.asset.public_url, credit: pending.credit, fit: "cutout" });
      setPending(null);
      notify("Saved to the Media Vault. Next time it loads instantly.");
      loadVault();
    } catch (err) {
      notify(`Save failed: ${(err as Error).message}`);
    } finally {
      setBusy(null);
    }
  }

  const creditFor = (img: CommonsImage) => `Photo: ${img.artist} / Wikimedia Commons, ${img.license}`;

  return (
    <div className="flex flex-col gap-3">
      <div className="seg gold" role="group" aria-label="Photo source">
        {(["vault", "commons", "upload"] as Mode[]).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>
            {m === "vault" ? "Vault" : m === "commons" ? "Wikimedia" : "Upload"}
          </button>
        ))}
      </div>

      {mode === "vault" && (
        <>
          {!supabaseOn && <p className="note">Connect Supabase to keep a vault of pre-clipped cutouts.</p>}
          {supabaseOn && !vault.length && <p className="note">No saved cutouts for {playerName || "this player"} yet. Find one on Wikimedia, remove the background and save it here.</p>}
          {vault.length > 0 && (
            <div className="thumbs">
              {vault.map((a) => (
                <button key={a.id} type="button" className="checker" aria-pressed={photo.url === a.public_url} title={a.attribution}
                  onClick={() => onChange({ ...photo, url: a.public_url, credit: a.attribution, fit: "cutout" })}>
                  <img src={a.public_url} alt={`${a.player_name} cutout`} style={{ objectFit: "contain" }} />
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {mode === "commons" && (
        <>
          <form onSubmit={search} className="flex gap-2">
            <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search Wikimedia Commons" />
            <button className="btn" type="submit" disabled={!!busy}>Search</button>
          </form>
          {results.length > 0 && (
            <div className="thumbs" style={{ maxHeight: 300, overflowY: "auto" }}>
              {results.map((img) => (
                <button key={img.pageUrl} type="button" aria-pressed={picked?.pageUrl === img.pageUrl} title={`${img.title}\n${creditFor(img)}`} onClick={() => setPicked(img)}>
                  <img src={img.thumb} alt={img.title} loading="lazy" />
                </button>
              ))}
            </div>
          )}
          {picked && (
            <div className="flex flex-col gap-2">
              <p className="meta">
                {creditFor(picked)} · <a href={picked.pageUrl} target="_blank" rel="noreferrer">source</a>
              </p>
              <div className="grid2">
                <button className="btn primary" type="button" disabled={!!busy} onClick={() => cutout(picked.full, creditFor(picked), picked.license, picked.pageUrl)}>
                  Cut out player<small>background removal</small>
                </button>
                <button className="btn" type="button" disabled={!!busy} onClick={() => { onChange({ ...photo, url: picked.full, credit: creditFor(picked), fit: "cover", offsetX: 0, scale: 1 }); setPending(null); }}>
                  Use full photo<small>no cutout</small>
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {mode === "upload" && (
        <>
          <label className="field">
            <span>Your own photo (JPG, PNG or WebP). Only use images you have the right to use.</span>
            <input className="input" type="file" accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (f.size > 15 * 1024 * 1024) return notify("That file is over 15 MB.");
                setUpload({ blob: f, url: URL.createObjectURL(f) });
              }} />
          </label>
          <label className="field">
            <span>Photo credit (shown in the footer)</span>
            <input className="input" value={uploadCredit} placeholder="Photo: your name" onChange={(e) => setUploadCredit(e.target.value)} />
          </label>
          {upload && (
            <div className="grid2">
              <button className="btn primary" type="button" disabled={!!busy} onClick={() => cutout(upload.blob, uploadCredit || "Photo: uploaded by user", "Own photo", null)}>
                Cut out player<small>background removal</small>
              </button>
              <button className="btn" type="button" disabled={!!busy}
                onClick={async () => { onChange({ ...photo, url: await blobToDataUrl(await shrinkPng(upload.blob, 1600).catch(() => upload.blob)), credit: uploadCredit, fit: "cover", offsetX: 0, scale: 1 }); }}>
                Use as is<small>full photo</small>
              </button>
            </div>
          )}
        </>
      )}

      {busy && <p className="note" role="status">{busy}</p>}
      {pending && supabaseOn && (
        <button className="btn" type="button" disabled={!!busy} onClick={saveToVault}>Save cutout to vault<small>with attribution</small></button>
      )}

      {photo.url && (
        <div className="flex flex-col gap-2">
          <div className="grid2">
            <label className="field"><span>Shift left / right</span>
              <input type="range" min={-200} max={200} value={photo.offsetX} onChange={(e) => onChange({ ...photo, offsetX: Number(e.target.value) })} />
            </label>
            <label className="field"><span>Size</span>
              <input type="range" min={0.7} max={1.4} step={0.02} value={photo.scale} onChange={(e) => onChange({ ...photo, scale: Number(e.target.value) })} />
            </label>
          </div>
          <label className="field"><span>Credit line</span>
            <input className="input" value={photo.credit} maxLength={240} onChange={(e) => onChange({ ...photo, credit: e.target.value })} />
          </label>
          <button className="btn" type="button" onClick={() => { onChange({ ...photo, url: null, credit: "" }); setPending(null); }}>Remove photo</button>
        </div>
      )}
    </div>
  );
}
