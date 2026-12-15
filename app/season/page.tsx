import type { Metadata } from "next";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import RoundProgramme from "@/components/RoundProgramme";
import SeasonTimeline from "@/components/SeasonTimeline";
import { publicState } from "@/lib/api";
import "../home.css";
import "./season.css";

export const metadata: Metadata = { title: "Season calendar" };

export const revalidate = 10;

export default async function SeasonPage() {
  const { round, challenges } = await publicState();
  return (
    <main className="season-page">
      <header className="page-header">
        <p className="eyebrow">Season 1 · December 2026 to December 2027</p>
        <h1>Season calendar</h1>
        <p className="lead">
          Each round is at a festival in a different Al Dhafra town.
        </p>
      </header>

      {round && (
        <section className="season-round" aria-label="Round 1">
          <RoundProgramme round={round} challenges={challenges} />
        </section>
      )}

      <h2 className="season-all">All rounds</h2>
      <div className="season-legend" aria-label="Schedule status key">
        <span className="season-legend-item">
          <span className="badge final">Confirmed</span> Dates are fixed
        </span>
        <span className="season-legend-item">
          <span className="badge scheduled">Provisional</span> Dates may change
        </span>
        <span className="season-legend-item">
          <span className="badge reserve">Proposed</span> Needs a host
        </span>
        <span className="season-legend-item">
          <span className="badge simulation">Simulation</span> Test round
        </span>
      </div>

      <SeasonTimeline />

      <p className="notice season-footnote">
        Festivals share their dates a few months before. Until then, we use last year&apos;s dates.
      </p>

      <div className="actions season-actions">
        <Link className="btn" href="/join">Apply to compete <Arrow /></Link>
        <Link className="btn secondary" href="/visit">Plan your visit <Arrow /></Link>
      </div>
    </main>
  );
}
