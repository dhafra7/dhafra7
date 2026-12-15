import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/inter";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/noto-kufi-arabic/400.css";
import "@fontsource/noto-kufi-arabic/600.css";
import Logo from "@/components/Logo";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Dhafra7: Al Dhafra Championship", template: "%s · Dhafra7" },
  description:
    "Seven emirate teams, one season, staged inside Al Dhafra's festivals. Live season table, judge scoring and a paid youth crew from the region.",
};

export const viewport: Viewport = { themeColor: "#0c0a08", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="inner">
            <Link href="/" className="brand" aria-label="Dhafra7 home">
              <Logo />
              <span className="word"><b>Dhafra7</b><span>Al Dhafra Championship</span></span>
            </Link>
            <Nav />
          </div>
        </header>
        {children}
        <footer className="footer">
          <div className="inner">
            <p>
              <span className="fname">Dhafra7 · Al Dhafra Championship</span>
              A season-long championship between teams from the seven emirates, staged inside Al Dhafra&apos;s established festivals
              and delivered by the people of the region. Milestone 3 working core, Tatweer Hackathon, Community track. Round 1 is a disclosed simulation.
            </p>
            <div className="links">
              <Link href="/join">Apply to compete</Link>
              <Link href="/season">Season calendar</Link>
              <Link href="/visit">Plan your visit</Link>
              <Link href="/about">About and FAQ</Link>
              <Link href="/contact">Contact us</Link>
              <Link href="/table">Standings</Link>
              <Link href="/overlay">Broadcast view</Link>
              <Link href="/register">Team selection</Link>
              <Link href="/crew">Youth crew</Link>
              <Link href="/feedback">Tester feedback</Link>
              <Link href="/judge">Judges</Link>
              <Link href="/organiser">Organiser</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
