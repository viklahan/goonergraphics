import type { NextRequest } from "next/server";
import { renderFlyer } from "@/flyer/render";
import { listFlyers } from "@/lib/archive";
import { errMsg, fail, json, rateLimit } from "@/lib/http";
import { flyerSchema } from "@/lib/schema";
import { BUCKET_FLYERS, supabaseAdmin } from "@/lib/supabase";
import type { FlyerData } from "@/lib/types";

/** Community archive: list with filters (opponent, season, player). */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  try {
    return json(await listFlyers({ opponent: sp.get("opponent") ?? undefined, season: sp.get("season") ?? undefined, player: sp.get("player") ?? undefined }));
  } catch (e) {
    return fail(errMsg(e), 500);
  }
}

/**
 * Save a flyer to the archive. The server re-renders the PNG from the validated data,
 * so only images this app produced ever land in the public bucket.
 */
export async function POST(req: Request) {
  if (!rateLimit(req, "archive", 6)) return fail("Too many saves, try again in a minute.", 429);
  const db = supabaseAdmin();
  if (!db) return fail("Supabase is not configured, so the archive is unavailable.", 503);
  const parsed = flyerSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Invalid flyer data");
  const d = parsed.data as FlyerData;
  if (d.isSample) return fail("Sample flyers can't be saved to the community archive.");

  try {
    const png = new Uint8Array(await (await renderFlyer(d)).arrayBuffer());
    const id = crypto.randomUUID();
    const path = `${d.season.replace("/", "-")}/${id}.png`;
    const up = await db.storage.from(BUCKET_FLYERS).upload(path, png, { contentType: "image/png" });
    if (up.error) throw up.error;
    const imageUrl = db.storage.from(BUCKET_FLYERS).getPublicUrl(path).data.publicUrl;
    const arsenalHome = d.fixture.home.short === "ARS" || d.fixture.home.id === 42;
    const opponent = (arsenalHome ? d.fixture.away : d.fixture.home).name;
    const playerName = d.template === "matchday" ? "" : `${d.player.firstName} ${d.player.lastName}`.trim();
    const title = d.template === "matchday" ? `${d.fixture.home.short} v ${d.fixture.away.short} · ${d.kicker}` : `${playerName} · ${d.kicker}`;
    // Inline photos (data URLs) are not stored in the JSON; the rendered PNG already contains them.
    const stored = { ...d, photo: { ...d.photo, url: d.photo.url?.startsWith("data:") ? null : d.photo.url } };
    const { data, error } = await db
      .from("flyers")
      .insert({ id, template: d.template, title, opponent, season: d.season, player_name: playerName, competition: d.fixture.competition, image_path: path, image_url: imageUrl, data: stored })
      .select("id, image_url")
      .single();
    if (error) throw error;
    return json(data, 201);
  } catch (e) {
    return fail(errMsg(e), 500);
  }
}
