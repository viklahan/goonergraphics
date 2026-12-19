import type { NextRequest } from "next/server";
import { assembleFlyer } from "@/lib/assemble";
import { errMsg, fail, json } from "@/lib/http";
import type { TemplateId } from "@/lib/types";

const TEMPLATES: TemplateId[] = ["preview", "spotlight", "matchday"];

/** Assemble editable flyer data for a fixture + player. */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const template = (sp.get("template") ?? "preview") as TemplateId;
  if (!TEMPLATES.includes(template)) return fail("Unknown template");
  const fixtureId = Number(sp.get("fixtureId")) || undefined;
  const playerId = Number(sp.get("playerId")) || undefined;
  try {
    return json(await assembleFlyer({ template, fixtureId, playerId }));
  } catch (e) {
    return fail(errMsg(e), 500);
  }
}
