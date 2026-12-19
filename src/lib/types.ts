export type TemplateId = "preview" | "spotlight" | "matchday";
export type ThemeId = "home" | "navy" | "gold";

export interface TeamRef {
  id: number | null;
  name: string;
  short: string; // 3-letter code or short label
  logo: string | null;
}

export interface FixtureInfo {
  id: number | null;
  date: string; // ISO
  venue: string;
  competition: string;
  round: string; // "Regular Season - 28" or custom
  home: TeamRef;
  away: TeamRef;
}

export interface SquadPlayer {
  id: number;
  name: string;
  number: number | null;
  position: string;
  photo: string | null;
}

export interface StatTile {
  value: string;
  label: string;
}

export interface FormBar {
  label: string;
  pct: number; // 0..100
}

export interface CompRow {
  comp: string;
  apps: number;
  goals: number;
  assists: number;
  rating: string;
}

export interface SheetRow {
  label: string;
  value: string;
}

export interface Meeting {
  date: string;
  comp: string;
  home: string;
  away: string;
  score: string;
  result: "W" | "D" | "L";
}

export interface Lineup {
  team: string;
  formation: string;
  players: string[]; // last names
}

export interface RecordSplit {
  wins: number;
  draws: number;
  losses: number;
}

export interface Photo {
  url: string | null;
  credit: string; // "Photo: Jane Doe / Wikimedia Commons, CC BY-SA 4.0"
  /** "cutout" = transparent PNG anchored to the bottom; "cover" = regular photo filling the panel */
  fit: "cutout" | "cover";
  offsetX: number; // px nudge, -200..200
  scale: number; // 0.7..1.4
}

/** Everything a flyer needs. Built from live data, then fully editable in the studio. */
export interface FlyerData {
  template: TemplateId;
  theme: ThemeId;
  season: string; // "2026/27"
  fixture: FixtureInfo;
  kicker: string; // e.g. "MATCHDAY 17"
  player: {
    id: number | null;
    firstName: string;
    lastName: string;
    number: string;
    position: string;
  };
  photo: Photo;
  tiles: StatTile[]; // 4 HUD tiles
  bars: FormBar[]; // 3 bars
  h2hHeadline: string; // "3 goals in last 4 meetings"
  record: RecordSplit; // Arsenal perspective
  recordLabel: string; // "Last 20 meetings" / "All-time"
  compRows: CompRow[];
  sheet: SheetRow[];
  meetings: Meeting[];
  formArsenal: ("W" | "D" | "L")[];
  formOpponent: ("W" | "D" | "L")[];
  lineups: [Lineup, Lineup];
  lineupTitle: string;
  facts: StatTile[];
  footer: string;
  dataSource: string;
  isSample: boolean;
}

export interface ArchiveEntry {
  id: string;
  created_at: string;
  template: TemplateId;
  title: string;
  opponent: string;
  season: string;
  player_name: string;
  competition: string;
  image_url: string;
}

export interface VaultAsset {
  id: string;
  player_name: string;
  public_url: string;
  attribution: string;
  license: string;
  source_url: string | null;
}

export interface CommonsImage {
  title: string;
  thumb: string;
  full: string;
  width: number;
  height: number;
  artist: string;
  license: string;
  licenseUrl: string | null;
  pageUrl: string;
}
