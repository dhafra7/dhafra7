import type { Metadata } from "next";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import SeasonTimeline from "@/components/SeasonTimeline";
import "./season.css";

export const metadata: Metadata = { title: "Season calendar" };

export default function SeasonPage() {
  return (
    <main className="season-page">
      <header className="page-header">
        <p className="eyebrow">Season 1 · December 2026 to December 2027</p>
        <h1>Season calendar</h1>
        <p className="lead">
          Every round is held inside a festival Al Dhafra already runs, so the stage, the crowd and the facilities are already there.
          Rounds move from town to town, from Liwa to Madinat Zayed, Dalma Island and Al Sila, so the whole region gets visitors.
        </p>
      </header>

      <div className="season-legend" aria-label="Schedule status key">
        <span className="season-legend-item">
          <span className="badge final">Confirmed festival</span> Competition weekend &amp; festival dates fixed
        </span>
        <span className="season-legend-item">
          <span className="badge scheduled">Provisional</span> Expected from last edition
        </span>
        <span className="season-legend-item">
          <span className="badge reserve">Proposed · needs host</span> Open spring slot
        </span>
        <span className="season-legend-item">
          <span className="badge simulation">Simulation</span> Disclosed test fixture
        </span>
      </div>

      <SeasonTimeline />

      <p className="notice season-footnote">
        Round 1 dates are confirmed. Later round dates are provisional: each festival publishes its dates nearer the time, so we show the window expected from its last edition and will fix the round weekend once the festival confirms.
        Round 2 is a proposal to fill the spring, when no large Al Dhafra festival runs.
      </p>

      <div className="actions season-actions">
        <Link className="btn" href="/join">Apply to compete <Arrow /></Link>
        <Link className="btn secondary" href="/visit">Plan your visit <Arrow /></Link>
      </div>
    </main>
  );
}
