"use client";

import { useState } from "react";
import { Download, Link2, FileText } from "lucide-react";
import { downloadBlob, pngToA4Pdf, slugify } from "@/lib/client-export";

export default function FlyerActions({ id, url, title, pdf = false }: { id: string; url: string; title: string; pdf?: boolean }) {
  const [msg, setMsg] = useState("");
  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 1800);
  };
  const fetchPng = async () => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Download failed (${res.status})`);
    return res.blob();
  };
  const name = slugify(title) || `flyer-${id.slice(0, 8)}`;
  return (
    <div className="acts">
      <button className="btn" type="button" onClick={async () => {
        try { downloadBlob(await fetchPng(), `${name}.png`); } catch (e) { flash((e as Error).message); }
      }}><Download size={13} aria-hidden /> PNG</button>
      {pdf && (
        <button className="btn" type="button" onClick={async () => {
          try { downloadBlob(await pngToA4Pdf(await fetchPng()), `${name}.pdf`); } catch (e) { flash((e as Error).message); }
        }}><FileText size={13} aria-hidden /> A4 PDF</button>
      )}
      <button className="btn" type="button" onClick={async () => {
        try {
          await navigator.clipboard.writeText(`${location.origin}/flyer/${id}`);
          flash("Link copied");
        } catch { flash("Copy blocked by browser"); }
      }}><Link2 size={13} aria-hidden /> Copy link</button>
      <span className="actmsg" role="status">{msg}</span>
    </div>
  );
}
