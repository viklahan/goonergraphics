import { connection } from "next/server";
import { hasApiFootball } from "@/lib/env";
import { squad } from "@/lib/football";
import { errMsg, fail, json } from "@/lib/http";
import { SAMPLE_SQUAD } from "@/lib/sample";

export async function GET() {
  await connection();
  if (!hasApiFootball()) return json({ players: SAMPLE_SQUAD, source: "sample", fetchedAt: null });
  try {
    const r = await squad();
    return json({ players: r.data, source: r.source, fetchedAt: r.fetchedAt });
  } catch (e) {
    return fail(errMsg(e), 502);
  }
}
