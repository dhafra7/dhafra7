import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import Link from "next/link";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/noto-kufi-arabic/400.css";
import "@fontsource/noto-kufi-arabic/600.css";
import "@fontsource/noto-kufi-arabic/700.css";
import Arrow from "@/components/Arrow";
import { Wordmark } from "@/components/Logo";
import LangProvider from "@/components/LangProvider";
import SiteHeader from "@/components/Nav";
import { dirOf } from "@/lib/i18n";
import { getLang, getT } from "@/lib/i18n/server";
import { anton, inter, interExt } from "./fonts";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: { default: t("Dhafra7: Al Dhafra Championship"), template: "%s · Dhafra7" },
    description: t("Seven emirate teams compete at Al Dhafra's festivals all year. Local judges, a live leaderboard and paid work for young people."),
  };
}

export const viewport: Viewport = { themeColor: "#2a0f06", width: "device-width", initialScale: 1 };

function Brand({ label }: { label: string }) {
  return (
    <Link href="/" className="brand" aria-label={label}>
      <Wordmark />
    </Link>
  );
}

// Runs before the first paint: marks a device that holds a crew code or a fan pass, so their pages never draw
// the signed-out version first. Same storage keys as components/crewCode.ts and app/fan/FanPassMaker.tsx.
const RETURNING = `try{var d=document.documentElement;if(localStorage.getItem("seven.crewCode"))d.dataset.crew="";if(localStorage.getItem("dhafra7-fan-pass")||/[?&]code=/.test(location.search))d.dataset.fan=""}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const t = await getT();
  const home = t("Dhafra7 home");
  return (
    <html lang={lang} dir={dirOf(lang)} className={`${inter.variable} ${interExt.variable} ${anton.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: RETURNING }} />
        <LangProvider lang={lang}>
        <a className="skip" href="#content">{t("Skip to content")}</a>
        <SiteHeader><Brand label={home} /></SiteHeader>
        <div id="content" tabIndex={-1}>{children}</div>
        <footer className="site-footer">
          <div className="wrap">
            <nav className="footnav" aria-label={t("Footer")}>
              <div>
                <Brand label={home} />
                {lang === "ar"
                  ? <p>بطولة الظفرة<br /><span lang="en" dir="ltr">Al Dhafra Championship</span></p>
                  : <p>Al Dhafra Championship<br /><span lang="ar" dir="rtl">بطولة الظفرة</span></p>}
              </div>
              <div>
                <h2 className="label">{t("Championship")}</h2>
                <Link href="/season">{t("Season calendar")}</Link>
                <Link href="/table">{t("Leaderboard")}</Link>
                <Link href="/visit">{t("Plan your visit")}</Link>
                <Link href="/experience">{t("Experience the Championship")}</Link>
                <Link href="/fan">{t("Free fan pass")}</Link>
                <Link href="/about">{t("About and FAQ")}</Link>
              </div>
              <div>
                <h2 className="label">{t("Take part")}</h2>
                <Link href="/join">{t("Apply to compete")}</Link>
                <Link href="/register">{t("Team selection")}</Link>
                <Link href="/join/status">{t("Check application")}</Link>
                <Link href="/crew">{t("Youth crew")}</Link>
              </div>
              <div>
                <h2 className="label">{t("Round tools")}</h2>
                <Link href="/judges">{t("Try the demo")}</Link>
                <Link href="/judge">{t("Judge screen")}</Link>
                <Link href="/cafe">{t("Partner cafes")}</Link>
                <Link href="/organiser">{t("Organiser")}</Link>
                <Link href="/overlay">{t("Festival big screen")}</Link>
                <Link href="/feedback">{t("Tester feedback")}</Link>
              </div>
            </nav>
            <div className="footnote">
              <span>{t("Tatweer Hackathon, Community track")} &nbsp; / &nbsp; {t("Round 1 is a test round.")}</span>
              <Link className="go" href="/contact">{t("Contact us")} <Arrow /></Link>
            </div>
          </div>
        </footer>
        </LangProvider>
        <Analytics />
      </body>
    </html>
  );
}
