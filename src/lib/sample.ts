import type { FlyerData, FixtureInfo, SquadPlayer } from "./types";

/**
 * Placeholder content shown when no API-Football key is configured.
 * It is clearly flagged (isSample) and stamped "SAMPLE DATA" on the flyer: never real stats.
 */
export const SAMPLE_FIXTURES: FixtureInfo[] = [
  {
    id: null,
    date: "2026-12-27T17:30:00+00:00",
    venue: "Emirates Stadium",
    competition: "Premier League",
    round: "Regular Season - 18",
    home: { id: 42, name: "Arsenal", short: "ARS", logo: null },
    away: { id: null, name: "Opponent FC", short: "OPP", logo: null },
  },
];

export const SAMPLE_SQUAD: SquadPlayer[] = [
  { id: -1, name: "Sample Player", number: 7, position: "Attacker", photo: null },
];

export function sampleFlyer(): FlyerData {
  return {
    template: "preview",
    theme: "home",
    season: "2026/27",
    fixture: SAMPLE_FIXTURES[0],
    kicker: "MATCHDAY 18",
    player: { id: null, firstName: "Sample", lastName: "Player", number: "7", position: "Forward · Right wing" },
    photo: { url: null, credit: "", fit: "cutout", offsetX: 0, scale: 1 },
    tiles: [
      { value: "0", label: "Goals" },
      { value: "0", label: "Assists" },
      { value: "0.0", label: "Key passes / 90" },
      { value: "0", label: "Minutes" },
    ],
    bars: [
      { label: "Pass accuracy", pct: 50 },
      { label: "Dribble success", pct: 50 },
      { label: "Duels won", pct: 50 },
    ],
    h2hHeadline: "Add a head-to-head line",
    record: { wins: 1, draws: 1, losses: 1 },
    recordLabel: "Last 3 meetings",
    compRows: [{ comp: "Premier League", apps: 0, goals: 0, assists: 0, rating: "–" }],
    sheet: [
      { label: "Appearances", value: "0" },
      { label: "Minutes", value: "0" },
      { label: "Goals + assists", value: "0" },
    ],
    meetings: [
      { date: "SAMPLE", comp: "PL", home: "ARS", away: "OPP", score: "1-0", result: "W" },
      { date: "SAMPLE", comp: "PL", home: "OPP", away: "ARS", score: "0-0", result: "D" },
      { date: "SAMPLE", comp: "PL", home: "ARS", away: "OPP", score: "0-1", result: "L" },
    ],
    formArsenal: ["W", "D", "L", "W", "W"],
    formOpponent: ["L", "D", "W", "L", "D"],
    lineups: [
      { team: "Arsenal", formation: "4-3-3", players: ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven"] },
      { team: "Opponent FC", formation: "4-2-3-1", players: ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven"] },
    ],
    lineupTitle: "Predicted line-ups",
    facts: [
      { value: "0", label: "Add a stat" },
      { value: "0", label: "Add a stat" },
      { value: "0", label: "Add a stat" },
    ],
    footer: "r/Gunners Matchday Preview",
    dataSource: "SAMPLE DATA · connect API-Football for live stats",
    isSample: true,
  };
}
