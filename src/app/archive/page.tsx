import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import FlyerActions from "@/components/FlyerActions";
import { listFlyers } from "@/lib/archive";

export const metadata: Metadata = {
  title: "Community archive",
  description: "Every flyer the r/Gunners community has saved from GoonerGraphics Studio.",
};

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.slice(0, 80) || undefined;

export default function ArchivePage({ searchParams }: { searchParams: SP }) {
  return (
    <main className="page">
      <h1>COMMUNITY ARCHIVE</h1>
      <p className="lede">Flyers saved from the Studio. Filter by opponent, season or player, then grab the PNG or share the link.</p>
      <Suspense fallback={<p className="note">Loading the archive…</p>}>
        <Archive searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Archive({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const filter = { opponent: one(sp.opponent), season: one(sp.season), player: one(sp.player) };
  let result: Awaited<ReturnType<typeof listFlyers>>;
  try {
    result = await listFlyers(filter);
  } catch (e) {
    return <p className="note warn">Couldn&apos;t load the archive: {(e as Error).message}</p>;
  }
  if (!result.configured) {
    return (
      <p className="empty">
        The archive needs Supabase. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>SUPABASE_SERVICE_ROLE_KEY</code>, run the migration, and saved flyers will show up here.
      </p>
    );
  }
  const { entries, facets } = result;
  const sel = (name: "opponent" | "season" | "player", label: string, opts: string[], value?: string) => (
    <label className="field">
      <span>{label}</span>
      <select className="select" name={name} defaultValue={value ?? ""}>
        <option value="">All</option>
        {opts.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
  return (
    <>
      <form className="filters" method="get" action="/archive">
        {sel("opponent", "Opponent", facets.opponents, filter.opponent)}
        {sel("season", "Season", facets.seasons, filter.season)}
        {sel("player", "Player", facets.players, filter.player)}
        <button className="btn primary" type="submit">Filter</button>
        {(filter.opponent || filter.season || filter.player) && <Link className="btn" href="/archive">Clear</Link>}
      </form>
      {entries.length === 0 ? (
        <p className="empty">No flyers match yet. Make one in the <Link href="/">Studio</Link> and hit “Save to community archive”.</p>
      ) : (
        <div className="gallery">
          {entries.map((f) => (
            <article className="card" key={f.id}>
              <Link href={`/flyer/${f.id}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.image_url} alt={f.title} loading="lazy" width={1080} height={1350} />
              </Link>
              <div className="info">
                <span className="t">{f.title}</span>
                <span className="s">{[f.season, f.competition, f.player_name].filter(Boolean).join(" · ")}</span>
                <span className="s">{new Date(f.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" })}</span>
              </div>
              <FlyerActions id={f.id} url={f.image_url} title={f.title} />
            </article>
          ))}
        </div>
      )}
    </>
  );
}
