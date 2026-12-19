import type { NextRequest } from "next/server";
import { searchCommons } from "@/lib/commons";
import { errMsg, fail, json, rateLimit } from "@/lib/http";

/** Freely licensed photos from Wikimedia Commons (CC BY / CC BY-SA / CC0 / PD only). */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q) return fail("Missing q");
  if (!rateLimit(req, "commons", 30)) return fail("Too many searches", 429);
  try {
    const r = await searchCommons(q);
    return json({ images: r.data });
  } catch (e) {
    return fail(errMsg(e), 502);
  }
}
