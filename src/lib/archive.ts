import "server-only";
import { supabaseAdmin } from "./supabase";
import type { ArchiveEntry } from "./types";

const COLS = "id, created_at, template, title, opponent, season, player_name, competition, image_url";

export async function listFlyers(filter: { opponent?: string; season?: string; player?: string; limit?: number }) {
  const db = supabaseAdmin();
  if (!db) return { entries: [] as ArchiveEntry[], facets: { opponents: [], seasons: [], players: [] }, configured: false };
  let q = db.from("flyers").select(COLS).order("created_at", { ascending: false }).limit(filter.limit ?? 60);
  if (filter.opponent) q = q.eq("opponent", filter.opponent);
  if (filter.season) q = q.eq("season", filter.season);
  if (filter.player) q = q.eq("player_name", filter.player);
  const [{ data, error }, facets] = await Promise.all([q, db.from("flyers").select("opponent, season, player_name").limit(1000)]);
  if (error) throw error;
  const uniq = (k: "opponent" | "season" | "player_name") =>
    [...new Set((facets.data ?? []).map((r) => r[k] as string).filter(Boolean))].sort();
  return {
    entries: (data ?? []) as ArchiveEntry[],
    facets: { opponents: uniq("opponent"), seasons: uniq("season"), players: uniq("player_name") },
    configured: true,
  };
}

export async function getFlyer(id: string) {
  const db = supabaseAdmin();
  if (!db || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db.from("flyers").select(COLS).eq("id", id).maybeSingle();
  return (data as ArchiveEntry | null) ?? null;
}
