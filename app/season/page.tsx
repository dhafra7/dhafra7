import type { Metadata } from "next";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import RoundProgramme from "@/components/RoundProgramme";
import SeasonTimeline from "@/components/SeasonTimeline";
import { publicState } from "@/lib/api";
import { getT } from "@/lib/i18n/server";
import "./programme.css";
import "./season.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("Season calendar") };
}

export const revalidate = 10;

export default async function SeasonPage() {
  const { round, challenges } = await publicState();
  const t = await getT();
  return (
    <main className="season-page">
      <header className="page-header">
        <p className="eyebrow">{t("Proposed season, December 2026 to December 2027")}</p>
        <h1>{t("Season calendar")}</h1>
        <p className="lead">
          {t("Each round is at a festival that already happens in Al Dhafra. This is a plan. Each festival must agree first.")}
        </p>
      </header>

      {round && (
        <section className="season-current" aria-label={t("Round 1")}>
          <RoundProgramme round={round} challenges={challenges} />
        </section>
      )}

      <h2 className="season-all">{t("All rounds")}</h2>
      <div className="season-legend" aria-label={t("Schedule status key")}>
        <span className="season-legend-item">
          <span className="badge final">{t("Festival dates confirmed")}</span> {t("The festival's dates are fixed. Our round is not confirmed yet.")}
        </span>
        <span className="season-legend-item">
          <span className="badge scheduled">{t("Not confirmed yet")}</span> {t("Dates may change")}
        </span>
        <span className="season-legend-item">
          <span className="badge simulation">{t("Simulation")}</span> {t("Test round")}
        </span>
      </div>

      <SeasonTimeline />

      <p className="notice season-footnote">
        {t("Festivals share their dates a few months before. Until then, we use last year's dates.")}
      </p>

      <div className="actions season-actions">
        <Link className="btn" href="/join">{t("Apply to compete")} <Arrow /></Link>
        <Link className="btn secondary" href="/visit">{t("Plan your visit")} <Arrow /></Link>
      </div>
    </main>
  );
}
