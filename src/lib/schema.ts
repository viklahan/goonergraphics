import { z } from "zod";

const s = (max = 120) => z.string().max(max);
const team = z.object({ id: z.number().int().nullable(), name: s(60), short: s(6), logo: s(2000).nullable() });
const result = z.enum(["W", "D", "L"]);
const tile = z.object({ value: s(16), label: s(40) });

/** Validates flyer payloads coming from the browser before they reach the renderer. */
export const flyerSchema = z.object({
  template: z.enum(["preview", "spotlight", "matchday"]),
  theme: z.enum(["home", "navy", "gold"]),
  season: s(12),
  fixture: z.object({ id: z.number().int().nullable(), date: s(40), venue: s(80), competition: s(60), round: s(60), home: team, away: team }),
  kicker: s(40),
  player: z.object({ id: z.number().int().nullable(), firstName: s(40), lastName: s(40), number: s(4), position: s(40) }),
  photo: z.object({
    url: z.string().max(8_000_000).nullable(),
    credit: s(240),
    fit: z.enum(["cutout", "cover"]),
    offsetX: z.number().min(-300).max(300),
    scale: z.number().min(0.5).max(1.6),
  }),
  tiles: z.array(tile).max(4),
  bars: z.array(z.object({ label: s(30), pct: z.number().min(0).max(100) })).max(3),
  h2hHeadline: s(80),
  record: z.object({ wins: z.number().int().min(0).max(999), draws: z.number().int().min(0).max(999), losses: z.number().int().min(0).max(999) }),
  recordLabel: s(40),
  compRows: z.array(z.object({ comp: s(40), apps: z.number().int().min(0), goals: z.number().int().min(0), assists: z.number().int().min(0), rating: s(6) })).max(6),
  sheet: z.array(z.object({ label: s(40), value: s(20) })).max(12),
  meetings: z.array(z.object({ date: s(12), comp: s(40), home: s(6), away: s(6), score: s(10), result })).max(5),
  formArsenal: z.array(result).max(5),
  formOpponent: z.array(result).max(5),
  lineups: z.tuple([
    z.object({ team: s(40), formation: s(12), players: z.array(s(24)).max(11) }),
    z.object({ team: s(40), formation: s(12), players: z.array(s(24)).max(11) }),
  ]),
  lineupTitle: s(40),
  facts: z.array(tile.extend({ label: s(60) })).max(3),
  footer: s(80),
  dataSource: s(120),
  isSample: z.boolean(),
});
