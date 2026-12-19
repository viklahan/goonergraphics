/** European season start year for a date (season runs Jul -> Jun). */
export function seasonYear(d = new Date()): number {
  return d.getUTCMonth() >= 6 ? d.getUTCFullYear() : d.getUTCFullYear() - 1;
}
export function seasonLabel(year: number): string {
  return `${year}/${String((year + 1) % 100).padStart(2, "0")}`;
}

const SHORT: Record<string, string> = {
  Arsenal: "ARS", "Aston Villa": "AVL", Bournemouth: "BOU", Brentford: "BRE", Brighton: "BHA", Burnley: "BUR",
  Chelsea: "CHE", "Crystal Palace": "CRY", Everton: "EVE", Fulham: "FUL", "Leeds": "LEE", Liverpool: "LIV",
  "Manchester City": "MCI", "Manchester United": "MUN", Newcastle: "NEW", "Nottingham Forest": "NFO",
  Sunderland: "SUN", Tottenham: "TOT", "West Ham": "WHU", Wolves: "WOL",
};
export function shortName(name: string): string {
  return SHORT[name] ?? name.replace(/[^A-Za-z ]/g, "").slice(0, 3).toUpperCase();
}

/** "Regular Season - 17" -> "MATCHDAY 17"; other rounds are upper-cased as-is. */
export function kickerFromRound(round: string): string {
  const m = round.match(/Regular Season\s*-\s*(\d+)/i);
  if (m) return `MATCHDAY ${m[1]}`;
  return round.toUpperCase();
}

export function lastName(full: string): string {
  const parts = full.trim().split(/\s+/);
  return parts.length > 1 ? parts.slice(1).join(" ") : full;
}
