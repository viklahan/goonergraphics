import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import "./globals.css";

const display = localFont({ src: "./fonts/Anton-Regular.ttf", variable: "--font-display", display: "swap" });
const head = localFont({ src: "./fonts/Oswald-600.ttf", variable: "--font-head", display: "swap" });
const ui = localFont({
  src: [
    { path: "./fonts/Inter-400.ttf", weight: "400" },
    { path: "./fonts/Inter-600.ttf", weight: "600" },
  ],
  variable: "--font-ui",
  display: "swap",
});
const mono = localFont({ src: "./fonts/JetBrainsMono-400.ttf", variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "GoonerGraphics Studio", template: "%s · GoonerGraphics" },
  description: "Pick a fixture and a player, and generate a matchday flyer for r/Gunners in one click.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
};

export const viewport: Viewport = { themeColor: "#080c18" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${head.variable} ${ui.variable} ${mono.variable}`}>
      <body>
        <header className="topbar">
          <Link href="/" className="brand" aria-label="GoonerGraphics Studio home">
            GOONER<span>GRAPHICS</span> <small>STUDIO</small>
          </Link>
          <nav className="topnav" aria-label="Main">
            <Link href="/">Studio</Link>
            <Link href="/archive">Archive</Link>
          </nav>
        </header>
        {children}
        <footer className="sitefoot">
          Unofficial fan graphics. Not affiliated with Arsenal FC. Data: API-Football. Photos: Wikimedia Commons contributors under their stated licences.
        </footer>
      </body>
    </html>
  );
}
