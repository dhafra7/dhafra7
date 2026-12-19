"use client";
import { useState, type CSSProperties } from "react";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { TeamMascot } from "@/components/EmirateIcon";
import { EMIRATE_CODE, TEAM_COLOR, TEAM_GLOW, TEAM_MASCOT_LABEL } from "@/lib/brand";
import { EMIRATES, EMIRATE_ARABIC, type Emirate } from "@/lib/types";
import { useT } from "@/components/LangProvider";
import { emirateName } from "@/lib/i18n";

const teamVars = (e: Emirate) => ({ "--team": TEAM_COLOR[e], "--team-glow": TEAM_GLOW[e] }) as CSSProperties;

// The seven emirate teams as a row of crests. Picking one fills the spotlight bar below with that team's links.
export default function EmirateShowcase({ eyebrow, text }: { eyebrow: string; text: string }) {
  const [selected, setSelected] = useState<Emirate>("Abu Dhabi");
  const t = useT();
  return (
    <section className="home-teams on-dark" id="teams" aria-labelledby="teams-title">
      <div className="wrap">
        <div className="home-teams-head" data-reveal="">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2 id="teams-title">{t("Meet the seven teams")}</h2>
            <p>{text}</p>
          </div>
          <Link className="go" href="/table">{t("Live leaderboard")} <Arrow /></Link>
        </div>
        <ul className="home-team-grid" role="list" data-reveal="">
          {EMIRATES.map((e) => (
            <li key={e}>
              <button
                type="button"
                className="home-team-card"
                data-active={selected === e ? "true" : undefined}
                style={teamVars(e)}
                onClick={() => setSelected(e)}
                aria-pressed={selected === e}
                aria-label={t("Team {emirate}", { emirate: emirateName(e, t.lang) })}
              >
                <span className="home-team-crest"><TeamMascot emirate={e} size={38} /></span>
                <span className="home-team-code">{EMIRATE_CODE[e]}</span>
                <span className="home-team-name">{emirateName(e, t.lang)}</span>
                {t.lang === "ar" ? <span className="home-team-ar" lang="en" dir="ltr">{e}</span> : <span className="home-team-ar" lang="ar" dir="rtl">{EMIRATE_ARABIC[e]}</span>}
                <span className="home-team-mascot">{t(TEAM_MASCOT_LABEL[e])}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="home-spotlight" style={teamVars(selected)} aria-live="polite">
          <div className="home-spotlight-team" key={selected}>
            <span className="home-spotlight-crest"><TeamMascot emirate={selected} size={56} /></span>
            <div className="home-spotlight-id">
              <strong>{t("Team {emirate}", { emirate: emirateName(selected, t.lang) })}</strong>
              <span>
                {t.lang === "ar" ? <span lang="en" dir="ltr">{selected}</span> : <span lang="ar" dir="rtl">{EMIRATE_ARABIC[selected]}</span>}
                {" / "}{t(TEAM_MASCOT_LABEL[selected])}<span className="home-spotlight-code"> / <bdi>{EMIRATE_CODE[selected]}</bdi></span>
              </span>
            </div>
          </div>
          <div className="home-spotlight-actions">
            <Link className="btn light" href="/fan">{t("Get a fan pass")} <Arrow /></Link>
            <Link className="btn ghost" href="/join">{t("Apply for {emirate}", { emirate: emirateName(selected, t.lang) })} <Arrow /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
