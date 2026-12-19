import type { Metadata } from "next";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import SmoothDetails from "@/components/SmoothDetails";
import { BENEFITS, FAQ, WHO_PAYS } from "@/lib/content";
import { getT } from "@/lib/i18n/server";
import "./about.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("About and FAQ") };
}

export default async function AboutPage() {
  const t = await getT();
  return (
    <main className="about-page">
      <header className="page-header">
        <p className="eyebrow">{t("About Dhafra7")}</p>
        <h1>{t("Why Dhafra7 exists")}</h1>
        <p className="lead">
          {t("Many people visit Al Dhafra for its festivals, then go home. Dhafra7 gives them a reason to come back. Their own emirate has a team to cheer for, all year. Local people judge and run every round. They get paid for it.")}
        </p>
      </header>

      <section className="section">
        <div className="section-head split">
          <div>
            <p className="eyebrow">{t("Who in Al Dhafra gains")}</p>
            <h2>{t("Who benefits")}</h2>
          </div>
          <p>
            {t("The money from each round stays with local people.")}
          </p>
        </div>
        <div className="about-benefits">
          {BENEFITS.map((b, i) => (
            <article className="about-benefit" key={b.who}>
              <h3>
                <span className="step">{String(i + 1).padStart(2, "0")}</span>
                {t(b.who)}
              </h3>
              <p>{t(b.gain)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section about-status">
        <div className="about-two">
          <div>
            <h2>{t("Who pays")}</h2>
            <ul>{WHO_PAYS.map((l) => <li key={l}>{t(l)}</li>)}</ul>
          </div>
          <div>
            <h2>{t("What works today")}</h2>
            <ul>
              <li>{t("Apply to compete, and team selection.")}</li>
              <li>{t("Judges score on a phone. The leaderboard updates live.")}</li>
              <li>{t("Youth crew course, shifts and check-in.")}</li>
            </ul>
          </div>
          <div>
            <h2>{t("What we still need")}</h2>
            <ul>
              <li>{t("Each festival must agree to host a round.")}</li>
              <li>{t("Sponsors for the teams.")}</li>
              <li>{t("A first real round. Round 1 on this site is a test.")}</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">{t("Questions")}</p>
            <h2>{t("Frequently asked")}</h2>
          </div>
          <Link className="go" href="/contact">{t("Ask a question")} <Arrow /></Link>
        </div>
        <div className="about-faq">
          {FAQ.map(([q, a]) => (
            <SmoothDetails
              key={q}
              summary={
                <>
                  <span>{t(q)}</span>
                  <span className="faq-icon" aria-hidden="true" />
                </>
              }
            >
              <p>{t(a)}</p>
            </SmoothDetails>
          ))}
        </div>
      </section>

      <div className="actions">
        <Link className="btn" href="/season">{t("See the season")} <Arrow /></Link>
        <Link className="btn secondary" href="/visit">{t("Plan your visit")} <Arrow /></Link>
      </div>
    </main>
  );
}
