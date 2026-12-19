import "server-only";
import { apiFootball, type RawFixture, type RawLineup, type RawPlayerStats, type RawSquad } from "./apiFootball";
import { cached } from "./cache";
import { env } from "./env";
import { seasonYear, shortName, lastName } from "./season";
import type { CompRow, FixtureInfo, FormBar, Lineup, Meeting, RecordSplit, SheetRow, SquadPlayer, StatTile, TeamRef } from "./types";

const team = (t: { id: number; name: string; logo: string }): TeamRef => ({ id: t.id, name: t.name, short: shortName(t.name), logo: t.logo });

export function mapFixture(f: RawFixture): FixtureInfo {
  const venue = [f.fixture.venue.name, f.fixture.venue.city].filter(Boolean).join(", ");
  return {
    id: f.fixture.id,
    date: f.fixture.date,
    venue: f.fixture.venue.name ?? venue,
    competition: f.league.name,
    round: f.league.round,
    home: team(f.teams.home),
    away: team(f.teams.away),
  };
}

/** Next N Arsenal fixtures (all competitions). One upstream call per 24h. */
export async function upcomingFixtures(n = 5) {
  const r = await cached(`fixtures:next:${env.teamId}:${n}`, () => apiFootball<RawFixture>("/fixtures", { team: env.teamId, next: n }));
  return { ...r, data: r.data.map(mapFixture) };
}

export async function squad() {
  const r = await cached(`squad:${env.teamId}`, () => apiFootball<RawSquad>("/players/squads", { team: env.teamId }));
  const players: SquadPlayer[] = (r.data[0]?.players ?? []).map((p) => ({ id: p.id, name: p.name, number: p.number, position: p.position, photo: p.photo }));
  players.sort((a, b) => (a.number ?? 99) - (b.number ?? 99));
  return { ...r, data: players };
}

export async function playerSeason(id: number, season = seasonYear()) {
  return cached(`player:${id}:${season}`, () => apiFootball<RawPlayerStats>("/players", { id, season }));
}

const n = (v: number | null | undefined) => v ?? 0;
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0);

/** Season totals across all competitions (Arsenal spells only), mapped to flyer blocks. */
export function summarisePlayer(raw: RawPlayerStats | undefined) {
  const stats = (raw?.statistics ?? []).filter((s) => s.team.id === env.teamId && n(s.games.appearences) > 0);
  const sum = (f: (s: RawPlayerStats["statistics"][number]) => number | null | undefined) => stats.reduce((a, s) => a + n(f(s)), 0);

  const apps = sum((s) => s.games.appearences);
  const minutes = sum((s) => s.games.minutes);
  const goals = sum((s) => s.goals.total);
  const assists = sum((s) => s.goals.assists);
  const keyPasses = sum((s) => s.passes.key);
  const shots = sum((s) => s.shots.total);
  const shotsOn = sum((s) => s.shots.on);
  const duels = sum((s) => s.duels.total);
  const duelsWon = sum((s) => s.duels.won);
  const dribbles = sum((s) => s.dribbles.attempts);
  const dribblesWon = sum((s) => s.dribbles.success);
  const tackles = sum((s) => s.tackles.total);
  const interceptions = sum((s) => s.tackles.interceptions);
  const foulsDrawn = sum((s) => s.fouls.drawn);

  // API-Football reports pass accuracy per competition as a percentage; weight it by passes attempted.
  let accWeighted = 0, accPasses = 0;
  for (const s of stats) {
    const acc = Number(s.passes.accuracy ?? 0);
    const tot = n(s.passes.total);
    if (acc > 0 && acc <= 100 && tot > 0) { accWeighted += acc * tot; accPasses += tot; }
  }
  const passAcc = accPasses ? Math.round(accWeighted / accPasses) : 0;

  const ratings = stats.filter((s) => s.games.rating).map((s) => ({ r: Number(s.games.rating), w: n(s.games.appearences) }));
  const rw = ratings.reduce((a, x) => a + x.w, 0);
  const avgRating = rw ? (ratings.reduce((a, x) => a + x.r * x.w, 0) / rw).toFixed(2) : "–";
  const per90 = (v: number) => (minutes ? ((v / minutes) * 90).toFixed(1) : "0.0");

  const tiles: StatTile[] = [
    { value: String(goals), label: "Goals" },
    { value: String(assists), label: "Assists" },
    { value: per90(keyPasses), label: "Key passes / 90" },
    { value: minutes.toLocaleString("en-GB"), label: "Minutes" },
  ];
  const bars: FormBar[] = [
    { label: "Pass accuracy", pct: passAcc },
    { label: "Dribble success", pct: pct(dribblesWon, dribbles) },
    { label: "Duels won", pct: pct(duelsWon, duels) },
  ];
  const compRows: CompRow[] = stats.map((s) => ({
    comp: s.league.name,
    apps: n(s.games.appearences),
    goals: n(s.goals.total),
    assists: n(s.goals.assists),
    rating: s.games.rating ? Number(s.games.rating).toFixed(2) : "–",
  }));
  const sheet: SheetRow[] = [
    { label: "Appearances", value: String(apps) },
    { label: "Starts", value: String(sum((s) => s.games.lineups)) },
    { label: "Minutes", value: minutes.toLocaleString("en-GB") },
    { label: "Goals + assists", value: String(goals + assists) },
    { label: "Shots (on target)", value: `${shots} (${shotsOn})` },
    { label: "Key passes", value: String(keyPasses) },
    { label: "Pass accuracy", value: `${passAcc}%` },
    { label: "Dribbles completed", value: `${dribblesWon}/${dribbles}` },
    { label: "Duels won", value: `${duelsWon}/${duels}` },
    { label: "Tackles + interceptions", value: String(tackles + interceptions) },
    { label: "Fouls drawn", value: String(foulsDrawn) },
    { label: "Average rating", value: avgRating },
  ];
  const summary: StatTile[] = [
    { value: String(apps), label: "Apps" },
    { value: minutes.toLocaleString("en-GB"), label: "Minutes" },
    { value: String(goals), label: goals === 1 ? "Goal" : "Goals" },
    { value: String(assists), label: assists === 1 ? "Assist" : "Assists" },
  ];
  const first = stats[0];
  return {
    firstName: raw?.player.firstname?.split(" ")[0] ?? "",
    lastName: raw?.player.lastname ?? "",
    number: first?.games.number != null ? String(first.games.number) : "",
    position: first?.games.position ?? "",
    tiles, bars, compRows, sheet, summary, hasData: stats.length > 0,
  };
}

function resultFor(f: RawFixture, teamId: number): "W" | "D" | "L" {
  const home = f.teams.home.id === teamId;
  const gf = n(home ? f.goals.home : f.goals.away);
  const ga = n(home ? f.goals.away : f.goals.home);
  return gf > ga ? "W" : gf < ga ? "L" : "D";
}

/** Head-to-head between Arsenal and an opponent: record over the meetings returned, plus last 5. */
export async function headToHead(opponentId: number, last = 20) {
  const r = await cached(`h2h:${env.teamId}-${opponentId}:${last}`, () =>
    apiFootball<RawFixture>("/fixtures/headtohead", { h2h: `${env.teamId}-${opponentId}`, last }),
  );
  const played = r.data.filter((f) => f.goals.home != null && f.goals.away != null);
  played.sort((a, b) => b.fixture.date.localeCompare(a.fixture.date));
  const record: RecordSplit = { wins: 0, draws: 0, losses: 0 };
  for (const f of played) {
    const res = resultFor(f, env.teamId);
    if (res === "W") record.wins++; else if (res === "D") record.draws++; else record.losses++;
  }
  const meetings: Meeting[] = played.slice(0, 5).map((f) => ({
    date: f.fixture.date.slice(0, 10),
    comp: f.league.name,
    home: shortName(f.teams.home.name),
    away: shortName(f.teams.away.name),
    score: `${f.goals.home}–${f.goals.away}`,
    result: resultFor(f, env.teamId),
  }));
  return { ...r, data: { record, meetings, count: played.length } };
}

/** Last 5 results for a team, oldest first, plus the id of its most recent fixture. */
export async function recentForm(teamId: number) {
  const r = await cached(`form:${teamId}`, () => apiFootball<RawFixture>("/fixtures", { team: teamId, last: 5 }));
  const sorted = [...r.data].sort((a, b) => a.fixture.date.localeCompare(b.fixture.date));
  return { ...r, data: { form: sorted.map((f) => resultFor(f, teamId)), lastFixtureId: sorted.at(-1)?.fixture.id ?? null } };
}

/** Starting XI each team used in a given fixture. Cached for 7 days (lineups never change). */
export async function fixtureLineups(fixtureId: number) {
  const r = await cached(`lineups:${fixtureId}`, () => apiFootball<RawLineup>("/fixtures/lineups", { fixture: fixtureId }), 7 * 24 * 3600 * 1000);
  return {
    ...r,
    data: r.data.map((l): Lineup & { teamId: number } => ({
      teamId: l.team.id,
      team: l.team.name,
      formation: l.formation ?? "",
      players: l.startXI.map((p) => lastName(p.player.name)),
    })),
  };
}
