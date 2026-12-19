"use client";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { Wordmark } from "@/components/Logo";
import { useT } from "@/components/LangProvider";

export function SkipLink() {
  const t = useT();
  return <a className="skip" href="#content">{t("Skip to content")}</a>;
}

export function SiteBrand() {
  const t = useT();
  return (
    <Link href="/" prefetch={true} className="brand" aria-label={t("Dhafra7 home")}>
      <Wordmark />
    </Link>
  );
}

export function SiteFooter() {
  const t = useT();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <nav className="footnav" aria-label={t("Footer")}>
          <div>
            <SiteBrand />
            {t.lang === "ar"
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
  );
}
