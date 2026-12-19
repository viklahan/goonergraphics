import type { NextRequest } from "next/server";
import { connection } from "next/server";
import { errMsg, fail, json, rateLimit } from "@/lib/http";
import { BUCKET_MEDIA, supabaseAdmin } from "@/lib/supabase";
import type { VaultAsset } from "@/lib/types";

const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** List pre-clipped player cutouts in the Media Vault (optionally for one player). */
export async function GET(req: NextRequest) {
  await connection();
  const db = supabaseAdmin();
  if (!db) return json({ assets: [], configured: false });
  const player = req.nextUrl.searchParams.get("player");
  let q = db.from("player_assets").select("id, player_name, public_url, attribution, license, source_url").order("created_at", { ascending: false }).limit(60);
  if (player) q = q.eq("player_slug", slug(player));
  const { data, error } = await q;
  if (error) return fail(error.message, 500);
  return json({ assets: (data ?? []) as VaultAsset[], configured: true });
}

/** Save a transparent cutout (PNG) with its CC attribution. */
export async function POST(req: Request) {
  if (!rateLimit(req, "vault", 10)) return fail("Too many uploads", 429);
  const db = supabaseAdmin();
  if (!db) return fail("Supabase is not configured", 503);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const playerName = String(form?.get("player_name") ?? "").trim().slice(0, 60);
  const attribution = String(form?.get("attribution") ?? "").trim().slice(0, 240);
  const license = String(form?.get("license") ?? "").trim().slice(0, 40);
  const sourceUrl = String(form?.get("source_url") ?? "").trim().slice(0, 500) || null;
  const playerId = Number(form?.get("player_id")) || null;
  if (!(file instanceof File) || !playerName) return fail("file and player_name are required");
  if (file.size > 5 * 1024 * 1024) return fail("Cutout must be under 5 MB");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (!isPng) return fail("Cutouts must be PNG files");
  if (sourceUrl && !/^https:\/\//.test(sourceUrl)) return fail("source_url must be https");

  try {
    const path = `${slug(playerName)}/${crypto.randomUUID()}.png`;
    const up = await db.storage.from(BUCKET_MEDIA).upload(path, bytes, { contentType: "image/png", upsert: false });
    if (up.error) throw up.error;
    const publicUrl = db.storage.from(BUCKET_MEDIA).getPublicUrl(path).data.publicUrl;
    const { data, error } = await db
      .from("player_assets")
      .insert({ player_name: playerName, player_slug: slug(playerName), api_player_id: playerId, storage_path: path, public_url: publicUrl, attribution, license, source_url: sourceUrl })
      .select("id, player_name, public_url, attribution, license, source_url")
      .single();
    if (error) throw error;
    return json({ asset: data as VaultAsset }, 201);
  } catch (e) {
    return fail(errMsg(e), 500);
  }
}
