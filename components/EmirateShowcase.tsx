"use client";
import { useState, type CSSProperties } from "react";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { TeamMascot } from "@/components/EmirateIcon";
import { EMIRATE_CODE, TEAM_COLOR, TEAM_GLOW, TEAM_MASCOT_LABEL } from "@/lib/brand";
import { EMIRATES, EMIRATE_ARABIC, type Emirate } from "@/lib/types";

const teamVars = (e: Emirate) => ({ "--team": TEAM_COLOR[e], "--team-glow": TEAM_GLOW[e] }) as CSSProperties;

// Interactive showcase of the seven emirate teams, with a spotlight bar for the selected one.
export default function EmirateShowcase({ id, eyebrow, text }: { id?: string; eyebrow: string; text: string }) {
  const [selected, setSelected] = useState<Emirate>("Abu Dhabi");
  return (
    <section className="home-teams on-dark" id={id} aria-labelledby="teams-title">
      <div className="wrap">
        <div className="home-teams-head" data-reveal>
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2 id="teams-title">Meet the seven teams</h2>
            <p className="home-chapter-text">{text}</p>
          </div>
          <Link className="go" href="/table">Live leaderboard <Arrow /></Link>
        </div>
        <ul className="home-team-grid" role="list" data-reveal style={{ transitionDelay: "80ms" }}>
          {EMIRATES.map((e) => (
            <li key={e}>
              <button
                type="button"
                className="home-team-card"
                data-active={selected === e ? "true" : undefined}
                style={teamVars(e)}
                onClick={() => setSelected(e)}
                aria-pressed={selected === e}
                aria-label={`Team ${e}`}
              >
                <span className="home-team-crest"><TeamMascot emirate={e} size={38} /></span>
                <span className="home-team-code">{EMIRATE_CODE[e]}</span>
                <span className="home-team-name">{e}</span>
                <span className="home-team-ar" lang="ar" dir="rtl">{EMIRATE_ARABIC[e]}</span>
                <span className="home-team-mascot">{TEAM_MASCOT_LABEL[e]}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="home-spotlight" key={selected} style={teamVars(selected)} aria-live="polite">
          <span className="home-spotlight-crest"><TeamMascot emirate={selected} size={56} /></span>
          <div className="home-spotlight-id">
            <strong>Team {selected}</strong>
            <span>
              <span lang="ar" dir="rtl">{EMIRATE_ARABIC[selected]}</span>
              {" / "}{TEAM_MASCOT_LABEL[selected]} / {EMIRATE_CODE[selected]}
            </span>
          </div>
          <div className="home-spotlight-actions">
            <Link className="btn light" href="/fan">Get free fan pass <Arrow /></Link>
            <Link className="btn hero-ghost" href="/join">Apply for {selected} <Arrow /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
