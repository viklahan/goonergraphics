import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env, hasSupabase } from "./env";

let client: SupabaseClient | null = null;

/** Service-role client. Only ever used inside route handlers / server code. */
export function supabaseAdmin(): SupabaseClient | null {
  if (!hasSupabase()) return null;
  if (!client) {
    client = createClient(env.supabaseUrl, env.supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export const BUCKET_FLYERS = "flyers";
export const BUCKET_MEDIA = "player-media";
