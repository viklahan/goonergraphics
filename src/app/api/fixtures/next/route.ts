import { connection } from "next/server";
import { hasApiFootball } from "@/lib/env";
import { upcomingFixtures } from "@/lib/football";
import { errMsg, fail, json } from "@/lib/http";
import { SAMPLE_FIXTURES } from "@/lib/sample";

/** Upcoming Arsenal fixtures. Served from the Supabase cache; refreshed from API-Football at most once per 24h. */
export async function GET() {
  await connection();
  if (!hasApiFootball()) return json({ fixtures: SAMPLE_FIXTURES, source: "sample", fetchedAt: null });
  try {
    const r = await upcomingFixtures(5);
    return json({ fixtures: r.data, source: r.source, fetchedAt: r.fetchedAt });
  } catch (e) {
    return fail(errMsg(e), 502);
  }
}
