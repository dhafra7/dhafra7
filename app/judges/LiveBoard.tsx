"use client";
import Arrow from "@/components/Arrow";
import MiniBoard from "@/components/MiniBoard";
import { hasFinalResults } from "@/components/Standings";
import { useLiveState } from "@/components/live";
import { useT } from "@/components/LangProvider";

// The season standings, refreshed while the page is open, so a published score shows up here too.
export default function LiveBoard() {
  const t = useT();
  const { state, error } = useLiveState(3000);
  const ranked = !!state && hasFinalResults(state.standings);
  return (
    <aside className="judges-board" aria-labelledby="live-board">
      <header>
        <div>
          <p className="eyebrow">{t("Live board")}</p>
          <h3 id="live-board">{t("Season standings")}</h3>
        </div>
        {state && !error && <span>{t("Updates every 3s")}</span>}
      </header>
      {error && <p className="judges-board-status" role="alert">{t(error)}</p>}
      {!state && !error && <p className="judges-board-status">{t("Loading the standings…")}</p>}
      {state && !ranked && <p className="judges-board-status">{t("Waiting for the first result")}</p>}
      {state && <MiniBoard standings={state.standings} ranked={ranked} />}
      <footer>
        <a className="go" href="/table" target="_blank" rel="noopener">{t("Leaderboard")} <Arrow diagonal /></a>
        <a className="go" href="/overlay" target="_blank" rel="noopener">{t("Festival big screen")} <Arrow diagonal /></a>
      </footer>
    </aside>
  );
}
