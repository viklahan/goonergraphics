import "server-only";
import { fixtureLineups, headToHead, playerSeason, recentForm, summarisePlayer, upcomingFixtures } from "./football";
import { env, hasApiFootball } from "./env";
import { sampleFlyer } from "./sample";
import { kickerFromRound, seasonLabel, seasonYear } from "./season";
import type { TemplateId } from "./types";

/**
 * Builds a complete, editable FlyerData for a fixture + player from cached API-Football data.
 * Each block degrades on its own: a failed call leaves the placeholder and is reported in `warnings`.
 */
export async function assembleFlyer(opts: { template: TemplateId; fixtureId?: number; playerId?: number }) {
  const flyer = sampleFlyer();
  flyer.template = opts.template;
  const warnings: string[] = [];
  if (!hasApiFootball()) {
    if (opts.template === "spotlight") {
      flyer.tiles = [{ value: "0", label: "Apps" }, { value: "0", label: "Minutes" }, { value: "0", label: "Goals" }, { value: "0", label: "Assists" }];
      flyer.footer = "r/Gunners Player Spotlight";
    }
    return { flyer, warnings };
  }
  flyer.isSample = false;
  const year = seasonYear();
  flyer.season = seasonLabel(year);
  flyer.dataSource = "Data: API-Football";
  flyer.h2hHeadline = "";

  // Fixture
  try {
    const { data } = await upcomingFixtures(5);
    const fx = data.find((f) => f.id === opts.fixtureId) ?? data[0];
    if (fx) {
      flyer.fixture = fx;
      flyer.kicker = kickerFromRound(fx.round);
    } else warnings.push("No upcoming Arsenal fixtures returned.");
  } catch (e) {
    warnings.push(`Fixture: ${(e as Error).message}`);
  }

  const fx = flyer.fixture;
  const arsenalHome = fx.home.id === env.teamId;
  const opponent = arsenalHome ? fx.away : fx.home;

  // Player season (all competitions)
  if (opts.playerId && opts.playerId > 0) {
    try {
      const { data } = await playerSeason(opts.playerId, year);
      const s = summarisePlayer(data[0]);
      if (!s.hasData) warnings.push("No Arsenal appearances for this player in the current season yet.");
      flyer.player = { id: opts.playerId, firstName: s.firstName, lastName: s.lastName, number: s.number, position: s.position };
      flyer.tiles = s.tiles;
      flyer.bars = s.bars;
      flyer.compRows = s.compRows.length ? s.compRows : flyer.compRows;
      flyer.sheet = s.sheet;
      if (opts.template === "spotlight") flyer.tiles = s.summary;
    } catch (e) {
      warnings.push(`Player stats: ${(e as Error).message}`);
    }
  }

  // Head to head + form + lineups
  if (opponent.id) {
    try {
      const { data } = await headToHead(opponent.id, 20);
      flyer.record = data.record;
      flyer.recordLabel = `Last ${data.count} meetings`;
      flyer.meetings = data.meetings;
      flyer.h2hHeadline = `${data.record.wins}W ${data.record.draws}D ${data.record.losses}L in the last ${data.count} vs ${opponent.name}`;
    } catch (e) {
      warnings.push(`Head-to-head: ${(e as Error).message}`);
    }
    if (opts.template === "matchday") {
      try {
        const [a, o] = await Promise.all([recentForm(env.teamId), recentForm(opponent.id)]);
        flyer.formArsenal = a.data.form;
        flyer.formOpponent = o.data.form;
        const lineups = await Promise.all(
          [a.data.lastFixtureId, o.data.lastFixtureId].map((id) => (id ? fixtureLineups(id) : Promise.resolve(null))),
        );
        const ars = lineups[0]?.data.find((l) => l.teamId === env.teamId);
        const opp = lineups[1]?.data.find((l) => l.teamId === opponent.id);
        if (ars && opp) {
          flyer.lineups = [ars, opp];
          flyer.lineupTitle = "Last starting XIs";
        } else warnings.push("Line-ups from the last match were not available. Edit them by hand.");
        const total = flyer.record.wins + flyer.record.draws + flyer.record.losses;
        flyer.facts = [
          { value: String(flyer.record.wins), label: `Arsenal wins in the last ${total}` },
          { value: String(a.data.form.filter((r) => r === "W").length), label: "Arsenal wins in last 5" },
          { value: String(o.data.form.filter((r) => r === "W").length), label: `${opponent.short} wins in last 5` },
        ];
      } catch (e) {
        warnings.push(`Form / line-ups: ${(e as Error).message}`);
      }
    }
  }

  flyer.footer = opts.template === "spotlight" ? "r/Gunners Player Spotlight" : "r/Gunners Matchday Preview";
  return { flyer, warnings };
}
