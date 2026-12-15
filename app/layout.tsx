import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Inter, Montserrat, Noto_Kufi_Arabic } from "next/font/google";
import Logo from "@/components/Logo";
import Nav from "@/components/Nav";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Montserrat({ subsets: ["latin"], weight: ["600", "700", "800", "900"], variable: "--font-display-face", display: "swap" });
const arabic = Noto_Kufi_Arabic({ subsets: ["arabic"], weight: ["400", "600"], variable: "--font-arabic", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Dhafra7: Al Dhafra Championship", template: "%s · Dhafra7" },
  description:
    "Seven emirate teams, one season, staged inside Al Dhafra's festivals. Live season table, judge scoring and a paid youth crew from the region.",
};

export const viewport: Viewport = { themeColor: "#0c0a08", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable} ${arabic.variable}`}>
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
              <Link href="/join">Join</Link>
              <Link href="/table">Standings</Link>
              <Link href="/overlay">Broadcast view</Link>
              <Link href="/register">Register a team</Link>
              <Link href="/crew">Youth crew</Link>
              <Link href="/judge">Judges</Link>
              <Link href="/feedback">Tester feedback</Link>
              <Link href="/organiser">Organiser</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
