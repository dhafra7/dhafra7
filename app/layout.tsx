import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource/noto-kufi-arabic/400.css";
import "@fontsource/noto-kufi-arabic/600.css";
import "@fontsource/noto-kufi-arabic/700.css";
import LangProvider from "@/components/LangProvider";
import SiteHeader from "@/components/Nav";
import { SiteBrand, SiteFooter, SkipLink } from "@/components/SiteChrome";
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

// Runs before the first paint: marks a device that holds a crew code or a fan pass, so their pages never draw
// the signed-out version first. Same storage keys as components/crewCode.ts and app/fan/FanPassMaker.tsx.
const RETURNING = `try{var d=document.documentElement;if(localStorage.getItem("seven.crewCode"))d.dataset.crew="";if(localStorage.getItem("dhafra7-fan-pass")||/[?&]code=/.test(location.search))d.dataset.fan=""}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} dir={dirOf(lang)} className={`${inter.variable} ${interExt.variable} ${anton.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: RETURNING }} />
        <LangProvider lang={lang}>
        <SkipLink />
        <SiteHeader><SiteBrand /></SiteHeader>
        <div id="content" tabIndex={-1}>{children}</div>
        <SiteFooter />
        </LangProvider>
        <Analytics />
      </body>
    </html>
  );
}
