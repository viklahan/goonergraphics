import "server-only";
import { ImageResponse } from "next/og";
import { inlineImage } from "@/lib/images";
import type { FlyerData } from "@/lib/types";
import { loadFonts } from "./fonts";
import { H, W } from "./kit";
import { MatchdayFlyer, PreviewFlyer, SpotlightFlyer } from "./templates";

/** Render a flyer to a 1080x1350 PNG response. */
export async function renderFlyer(input: FlyerData, headers?: Record<string, string>) {
  const [fonts, photo, home, away] = await Promise.all([
    loadFonts(),
    inlineImage(input.photo.url),
    inlineImage(input.fixture.home.logo),
    inlineImage(input.fixture.away.logo),
  ]);
  const d: FlyerData = {
    ...input,
    photo: { ...input.photo, url: photo },
    fixture: { ...input.fixture, home: { ...input.fixture.home, logo: home }, away: { ...input.fixture.away, logo: away } },
  };
  const el = d.template === "spotlight" ? <SpotlightFlyer d={d} /> : d.template === "matchday" ? <MatchdayFlyer d={d} /> : <PreviewFlyer d={d} />;
  return new ImageResponse(el, { width: W, height: H, fonts, headers });
}
