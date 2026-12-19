import { getFlyer } from "@/lib/archive";
import { fail, json } from "@/lib/http";

export async function GET(_req: Request, ctx: RouteContext<"/api/flyers/[id]">) {
  const { id } = await ctx.params;
  const entry = await getFlyer(id);
  return entry ? json(entry) : fail("Not found", 404);
}
