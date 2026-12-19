import "server-only";
import { env } from "./env";

export class ApiFootballError extends Error {}

/** Thin API-Football v3 client. Supports direct API-Sports keys and RapidAPI keys. */
export async function apiFootball<T = unknown>(path: string, params: Record<string, string | number>): Promise<T[]> {
  if (!env.apiFootballKey) throw new ApiFootballError("API_FOOTBALL_KEY is not set");
  const rapid = env.apiFootballProvider === "rapidapi";
  const base = rapid ? "https://api-football-v1.p.rapidapi.com/v3" : "https://v3.football.api-sports.io";
  const url = new URL(base + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));

  const headers: Record<string, string> = rapid
    ? { "x-rapidapi-key": env.apiFootballKey, "x-rapidapi-host": "api-football-v1.p.rapidapi.com" }
    : { "x-apisports-key": env.apiFootballKey };

  const res = await fetch(url, { headers, cache: "no-store" });
  if (!res.ok) throw new ApiFootballError(`API-Football ${path} failed with HTTP ${res.status}`);
  const json = (await res.json()) as { errors?: unknown; response?: T[] };

  // API-Football reports plan/quota problems as HTTP 200 with a non-empty `errors` field.
  const errors = json.errors;
  const hasErrors = Array.isArray(errors) ? errors.length > 0 : errors && typeof errors === "object" && Object.keys(errors).length > 0;
  if (hasErrors) throw new ApiFootballError(`API-Football ${path}: ${JSON.stringify(errors)}`);
  return json.response ?? [];
}

// ---- Raw response shapes (only the fields we use) ----

export interface RawTeam { id: number; name: string; logo: string; winner?: boolean | null }
export interface RawFixture {
  fixture: { id: number; date: string; venue: { name: string | null; city: string | null }; status: { short: string } };
  league: { id: number; name: string; round: string; season: number; logo: string };
  teams: { home: RawTeam; away: RawTeam };
  goals: { home: number | null; away: number | null };
}
export interface RawSquad { team: { id: number; name: string }; players: { id: number; name: string; number: number | null; position: string; photo: string }[] }
export interface RawPlayerStats {
  player: { id: number; name: string; firstname: string; lastname: string; photo: string };
  statistics: {
    team: { id: number; name: string };
    league: { id: number | null; name: string; season: number };
    games: { appearences: number | null; lineups: number | null; minutes: number | null; number: number | null; position: string; rating: string | null };
    shots: { total: number | null; on: number | null };
    goals: { total: number | null; assists: number | null };
    passes: { total: number | null; key: number | null; accuracy: number | string | null };
    tackles: { total: number | null; blocks: number | null; interceptions: number | null };
    duels: { total: number | null; won: number | null };
    dribbles: { attempts: number | null; success: number | null };
    fouls: { drawn: number | null; committed: number | null };
    cards: { yellow: number | null; red: number | null };
  }[];
}
export interface RawLineup {
  team: { id: number; name: string };
  formation: string | null;
  startXI: { player: { id: number; name: string; number: number; pos: string } }[];
}
