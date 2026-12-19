import "server-only";
import { env } from "./env";

const MAX_BYTES = 6 * 1024 * 1024;

/** Only these hosts may be fetched by the renderer (prevents SSRF through user-supplied URLs). */
function allowedHost(u: URL) {
  const hosts = ["upload.wikimedia.org", "media.api-sports.io", "media-1.api-sports.io", "media-2.api-sports.io", "media-3.api-sports.io", "media-4.api-sports.io"];
  if (env.supabaseUrl) hosts.push(new URL(env.supabaseUrl).host);
  return u.protocol === "https:" && hosts.includes(u.host);
}

export function isAllowedImageUrl(url: string) {
  if (url.startsWith("data:image/")) return true;
  try {
    return allowedHost(new URL(url));
  } catch {
    return false;
  }
}

/** Fetch a remote image once and inline it as a data URL so Satori never fetches arbitrary URLs. */
export async function inlineImage(url: string | null): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith("data:image/")) return /^data:image\/(png|jpeg|webp);base64,/.test(url) ? url : null;
  if (!isAllowedImageUrl(url)) return null;
  try {
    const res = await fetch(url, { headers: { "User-Agent": `GoonerGraphics/1.0 (${env.appUrl})` }, cache: "force-cache" });
    if (!res.ok) return null;
    const type = res.headers.get("content-type") ?? "";
    if (!/^image\/(png|jpeg|webp)/.test(type)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength > MAX_BYTES) return null;
    return `data:${type.split(";")[0]};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}
