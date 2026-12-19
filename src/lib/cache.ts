import "server-only";
import { supabaseAdmin } from "./supabase";

const DAY = 24 * 60 * 60 * 1000;
const memory = new Map<string, { at: number; payload: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

export interface Cached<T> {
  data: T;
  fetchedAt: string;
  source: "cache" | "live" | "stale";
}

/**
 * Read-through cache backed by the Supabase `api_cache` table (memory fallback).
 * Fresh rows are served for `ttlMs` (24h default). If the upstream call fails and
 * a stale row exists, the stale row is served instead of an error.
 */
export async function cached<T>(key: string, fetcher: () => Promise<T>, ttlMs = DAY): Promise<Cached<T>> {
  const db = supabaseAdmin();
  let stale: { at: number; payload: T } | null = null;

  const mem = memory.get(key);
  if (mem) {
    if (Date.now() - mem.at < ttlMs) return { data: mem.payload as T, fetchedAt: new Date(mem.at).toISOString(), source: "cache" };
    stale = mem as { at: number; payload: T };
  }

  if (db) {
    const { data } = await db.from("api_cache").select("payload, fetched_at").eq("key", key).maybeSingle();
    if (data) {
      const at = new Date(data.fetched_at as string).getTime();
      memory.set(key, { at, payload: data.payload });
      if (Date.now() - at < ttlMs) return { data: data.payload as T, fetchedAt: data.fetched_at as string, source: "cache" };
      stale = { at, payload: data.payload as T };
    }
  }

  // De-duplicate concurrent upstream calls for the same key (protects the daily quota).
  let p = inflight.get(key) as Promise<T> | undefined;
  if (!p) {
    p = fetcher().finally(() => inflight.delete(key));
    inflight.set(key, p);
  }

  try {
    const fresh = await p;
    const now = new Date();
    memory.set(key, { at: now.getTime(), payload: fresh });
    if (db) {
      await db.from("api_cache").upsert({ key, payload: fresh as object, fetched_at: now.toISOString() });
    }
    return { data: fresh, fetchedAt: now.toISOString(), source: "live" };
  } catch (err) {
    if (stale) return { data: stale.payload, fetchedAt: new Date(stale.at).toISOString(), source: "stale" };
    throw err;
  }
}
