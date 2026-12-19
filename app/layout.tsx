import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import Link from "next/link";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/noto-kufi-arabic/400.css";
import "@fontsource/noto-kufi-arabic/600.css";
import Arrow from "@/components/Arrow";
import { Wordmark } from "@/components/Logo";
import SiteHeader from "@/components/Nav";
import { anton, inter, interExt } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Dhafra7: Al Dhafra Championship", template: "%s · Dhafra7" },
  description:
    "Seven emirate teams compete at Al Dhafra's festivals all year. Local judges, a live leaderboard and paid work for young people.",
};

export const viewport: Viewport = { themeColor: "#2a0f06", width: "device-width", initialScale: 1 };

function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Dhafra7 home">
      <Wordmark />
    </Link>
  );
}

// Runs before the first paint: marks a device that holds a crew code or a fan pass, so their pages never draw
// the signed-out version first. Same storage keys as components/crewCode.ts and app/fan/FanPassMaker.tsx.
const RETURNING = `try{var d=document.documentElement;if(localStorage.getItem("seven.crewCode"))d.dataset.crew="";if(localStorage.getItem("dhafra7-fan-pass")||/[?&]code=/.test(location.search))d.dataset.fan=""}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${interExt.variable} ${anton.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: RETURNING }} />
        <a className="skip" href="#content">Skip to content</a>
        <SiteHeader><Brand /></SiteHeader>
        <div id="content" tabIndex={-1}>{children}</div>
        <footer className="site-footer">
          <div className="wrap">
            <nav className="footnav" aria-label="Footer">
              <div>
                <Brand />
                <p>Al Dhafra Championship<br /><span lang="ar" dir="rtl">بطولة الظفرة</span></p>
              </div>
              <div>
                <h2 className="label">Championship</h2>
                <Link href="/season">Season calendar</Link>
                <Link href="/table">Leaderboard</Link>
                <Link href="/visit">Plan your visit</Link>
                <Link href="/experience">Experience the Championship</Link>
                <Link href="/fan">Free fan pass</Link>
                <Link href="/about">About and FAQ</Link>
              </div>
              <div>
                <h2 className="label">Take part</h2>
                <Link href="/join">Apply to compete</Link>
                <Link href="/register">Team selection</Link>
                <Link href="/join/status">Check application</Link>
                <Link href="/crew">Youth crew</Link>
              </div>
              <div>
                <h2 className="label">Round tools</h2>
                <Link href="/judges">Try the demo</Link>
                <Link href="/judge">Judge screen</Link>
                <Link href="/cafe">Partner cafes</Link>
                <Link href="/organiser">Organiser</Link>
                <Link href="/overlay">Festival big screen</Link>
                <Link href="/feedback">Tester feedback</Link>
              </div>
            </nav>
            <div className="footnote">
              <span>Tatweer Hackathon, Community track &nbsp; / &nbsp; Round 1 is a test round.</span>
              <Link className="go" href="/contact">Contact us <Arrow /></Link>
            </div>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
