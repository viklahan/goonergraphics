import { connection } from "next/server";
import { hasApiFootball, hasSupabase } from "@/lib/env";

export async function GET() {
  await connection();
  return Response.json({ apiFootball: hasApiFootball(), supabase: hasSupabase() });
}
