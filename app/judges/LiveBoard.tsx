"use client";
import Arrow from "@/components/Arrow";
import MiniBoard from "@/components/MiniBoard";
import { hasFinalResults } from "@/components/Standings";
import { useLiveState } from "@/components/live";

// The season standings, refreshed while the page is open, so a published score shows up here too.
export default function LiveBoard() {
  const { state, error } = useLiveState(3000);
  const ranked = !!state && hasFinalResults(state.standings);
  return (
    <aside className="judges-board" aria-labelledby="live-board">
      <header>
        <div>
          <p className="eyebrow">Live board</p>
          <h3 id="live-board">Season standings</h3>
        </div>
        {state && !error && <span>Updates every 3s</span>}
      </header>
      {error && <p className="judges-board-status" role="alert">{error}</p>}
      {!state && !error && <p className="judges-board-status">Loading the standings…</p>}
      {state && !ranked && <p className="judges-board-status">Waiting for the first result</p>}
      {state && <MiniBoard standings={state.standings} ranked={ranked} />}
      <footer>
        <a className="go" href="/table" target="_blank" rel="noopener">Leaderboard <Arrow diagonal /></a>
        <a className="go" href="/overlay" target="_blank" rel="noopener">Festival big screen <Arrow diagonal /></a>
      </footer>
    </aside>
  );
}
