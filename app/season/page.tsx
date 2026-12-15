import type { Metadata } from "next";
import Link from "next/link";
import SeasonTimeline from "@/components/SeasonTimeline";

export const metadata: Metadata = { title: "Season calendar" };

export default function SeasonPage() {
  return (
    <main>
      <p className="eyebrow">Season 1 · December 2026 to December 2027</p>
      <h1>Season calendar</h1>
      <p className="lead">
        Every round is held inside a festival Al Dhafra already runs, so the stage, the crowd and the facilities are already there.
        Rounds move from town to town, from Liwa to Madinat Zayed, Dalma Island and Al Sila, so the whole region gets visitors.
      </p>
      <SeasonTimeline />
      <p className="muted"><small>
        Round 1 dates are confirmed. Later round dates are provisional: each festival publishes its dates nearer the time, so we show the window expected from its last edition and will fix the round weekend once the festival confirms.
        Round 2 is a proposal to fill the spring, when no large Al Dhafra festival runs.
      </small></p>
      <p className="row"><Link className="btn" href="/join">Apply to compete</Link><Link className="btn secondary" href="/visit">Plan your visit</Link></p>
    </main>
  );
}
