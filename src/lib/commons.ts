import "server-only";
import { cached } from "./cache";
import type { CommonsImage } from "./types";
import { env } from "./env";

const UA = `GoonerGraphics/1.0 (fan graphics generator; ${env.appUrl})`;

const strip = (html: string | undefined) =>
  (html ?? "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/\s+/g, " ").trim();

/** Licences that allow reuse in a fan graphic with attribution. */
const ALLOWED = /^(CC BY(-SA)? [\d.]+|CC0|Public domain|PD)/i;

interface RawPage {
  title: string;
  imageinfo?: {
    url: string; thumburl?: string; width: number; height: number; descriptionurl: string; mime: string;
    extmetadata?: Record<string, { value: string } | undefined>;
  }[];
}

/** Search Wikimedia Commons for freely licensed photos (results cached 24h). */
export async function searchCommons(query: string, limit = 24) {
  const q = query.trim().slice(0, 120);
  return cached(`commons:${q.toLowerCase()}:${limit}`, async () => {
    const url = new URL("https://commons.wikimedia.org/w/api.php");
    const params: Record<string, string> = {
      action: "query", format: "json", formatversion: "2", generator: "search",
      gsrsearch: `filetype:bitmap ${q}`, gsrnamespace: "6", gsrlimit: String(limit),
      prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: "1400",
      iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl|Credit",
    };
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    const res = await fetch(url, { headers: { "User-Agent": UA }, cache: "no-store" });
    if (!res.ok) throw new Error(`Wikimedia Commons search failed (HTTP ${res.status})`);
    const json = (await res.json()) as { query?: { pages?: RawPage[] } };
    const out: CommonsImage[] = [];
    for (const p of json.query?.pages ?? []) {
      const ii = p.imageinfo?.[0];
      if (!ii || !/^image\/(jpeg|png|webp)$/.test(ii.mime)) continue;
      const license = strip(ii.extmetadata?.LicenseShortName?.value);
      if (!ALLOWED.test(license)) continue;
      out.push({
        title: p.title.replace(/^File:/, ""),
        thumb: ii.thumburl ?? ii.url,
        full: ii.thumburl ?? ii.url,
        width: ii.width,
        height: ii.height,
        artist: strip(ii.extmetadata?.Artist?.value) || "Unknown author",
        license,
        licenseUrl: ii.extmetadata?.LicenseUrl?.value ?? null,
        pageUrl: ii.descriptionurl,
      });
    }
    return out;
  });
}

export function attribution(img: Pick<CommonsImage, "artist" | "license">) {
  return `Photo: ${img.artist} / Wikimedia Commons, ${img.license}`;
}
