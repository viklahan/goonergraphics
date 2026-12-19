import "server-only";

const buckets = new Map<string, { n: number; reset: number }>();

/** Best-effort per-instance rate limit (protects quota and storage from casual abuse). */
export function rateLimit(req: Request, key: string, max: number, windowMs = 60_000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const k = `${key}:${ip}`;
  const now = Date.now();
  const b = buckets.get(k);
  if (!b || b.reset < now) {
    buckets.set(k, { n: 1, reset: now + windowMs });
    return true;
  }
  b.n++;
  return b.n <= max;
}

export const json = (data: unknown, status = 200) => Response.json(data, { status });
export const fail = (message: string, status = 400) => Response.json({ error: message }, { status });
export const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Unexpected error");
