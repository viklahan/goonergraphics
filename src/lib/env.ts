import "server-only";

/** Server-side configuration. Every integration is optional: the app falls back to sample data. */
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  apiFootballKey: process.env.API_FOOTBALL_KEY ?? "",
  /** "apisports" (direct, v3.football.api-sports.io) or "rapidapi" */
  apiFootballProvider: (process.env.API_FOOTBALL_PROVIDER ?? "apisports") as "apisports" | "rapidapi",
  teamId: Number(process.env.ARSENAL_TEAM_ID ?? 42),
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
};

export const hasSupabase = () => Boolean(env.supabaseUrl && env.supabaseServiceKey);
export const hasApiFootball = () => Boolean(env.apiFootballKey);
