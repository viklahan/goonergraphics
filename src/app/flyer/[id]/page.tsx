import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import FlyerActions from "@/components/FlyerActions";
import { getFlyer } from "@/lib/archive";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const f = await getFlyer(id).catch(() => null);
  if (!f) return { title: "Flyer not found" };
  return {
    title: f.title,
    description: [f.season, f.competition, f.player_name].filter(Boolean).join(" · "),
    openGraph: { title: f.title, images: [{ url: f.image_url, width: 1080, height: 1350 }] },
    twitter: { card: "summary_large_image", title: f.title, images: [f.image_url] },
  };
}

export default function FlyerPage({ params }: Props) {
  return (
    <main className="page">
      <Suspense fallback={<p className="note">Loading flyer…</p>}>
        <Flyer params={params} />
      </Suspense>
    </main>
  );
}

async function Flyer({ params }: Props) {
  const { id } = await params;
  const f = await getFlyer(id);
  if (!f) notFound();
  return (
    <div className="share">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={f.image_url} alt={f.title} width={1080} height={1350} />
      <div>
        <h1>{f.title}</h1>
        <p className="lede">{[f.season, f.competition, f.player_name].filter(Boolean).join(" · ")}</p>
        <div className="card">
          <FlyerActions id={f.id} url={f.image_url} title={f.title} pdf />
        </div>
        <p className="note"><Link href="/archive">← Back to the archive</Link> · <Link href="/">Make your own</Link></p>
      </div>
    </div>
  );
}
