"use client";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import MiniBoard from "@/components/MiniBoard";
import { TeamMascot } from "@/components/EmirateIcon";
import { hasFinalResults } from "@/components/Standings";
import { useLiveState } from "@/components/live";
import { useT } from "@/components/LangProvider";
import { TEAM_COLOR } from "@/lib/brand";
import { EMIRATES, type Standing } from "@/lib/types";

const emptyStandings: Standing[] = [...EMIRATES].sort((a, b) => a.localeCompare(b)).map((emirate, i) => ({
  teamId: `t${EMIRATES.indexOf(emirate) + 1}`,
  emirate,
  teamName: `Team ${emirate}`,
  points: 0,
  firsts: 0,
  seconds: 0,
  perChallenge: {},
  position: 0,
}));

export default function HomeBoard() {
  const t = useT();
  const { state } = useLiveState(5000);
  const standings = state?.standings ?? emptyStandings;
  const ranked = hasFinalResults(standings);
  return (
    <>
      <aside className="home-board-card hero-in" aria-label={t("Live leaderboard")}>
        <header>
          <b>{state?.round?.name ? t(state.round.name) : t("Round 1: Liwa")}</b>
          <span className="home-board-live"><i />{t("Live")}</span>
        </header>
        <p>{t("Test round. Teams and scores are simulated.")}</p>
        <MiniBoard standings={standings} ranked={ranked} />
        <footer>
          {ranked ? (
            <Link className="go" href="/table">{t("Full leaderboard")} <Arrow /></Link>
          ) : (
            <>
              <span>{t("No results yet.")}</span>
              <Link className="go" href="/judges">{t("Publish the first one")} <Arrow /></Link>
            </>
          )}
        </footer>
      </aside>
      <aside className="home-board-strip hero-in" aria-label={t("Live leaderboard")}>
        <div aria-hidden="true">
          {standings.map((s) => (
            <span key={s.teamId} style={{ background: TEAM_COLOR[s.emirate] }}><TeamMascot emirate={s.emirate} size={20} /></span>
          ))}
        </div>
        <Link className="go" href="/table">{t("Seven teams, one live table")} <Arrow /></Link>
      </aside>
    </>
  );
}
