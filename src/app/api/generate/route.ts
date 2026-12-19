import { renderFlyer } from "@/flyer/render";
import { fail, rateLimit } from "@/lib/http";
import { flyerSchema } from "@/lib/schema";
import type { FlyerData } from "@/lib/types";

/** POST flyer JSON -> 1080x1350 PNG stream. */
export async function POST(req: Request) {
  if (!rateLimit(req, "generate", 40)) return fail("Too many renders, slow down a little.", 429);
  const body = await req.json().catch(() => null);
  const parsed = flyerSchema.safeParse(body);
  if (!parsed.success) return fail(`Invalid flyer data: ${parsed.error.issues[0]?.path.join(".")} ${parsed.error.issues[0]?.message}`);
  try {
    // Buffer the image so rendering errors surface here instead of mid-stream.
    const png = await (await renderFlyer(parsed.data as FlyerData)).arrayBuffer();
    return new Response(png, { headers: { "Content-Type": "image/png", "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("render failed", e);
    return fail("Rendering failed", 500);
  }
}
