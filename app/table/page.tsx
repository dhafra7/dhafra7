"use client";
import SimBanner from "@/components/SimBanner";
import Standings from "@/components/Standings";
import { useLiveState } from "@/components/live";
import { formatRaw } from "@/lib/scoring";
import EmirateIcon from "@/components/EmirateIcon";
import { STATUS_LABEL } from "@/components/status";

export default function TablePage() {
  const { state, error } = useLiveState(3000);
  if (error) return <main><p className="error">{error}</p></main>;
  if (!state) return <main><p>Loading…</p></main>;
  const teamName = (id: string) => state.teams.find((t) => t.id === id);
  return (
    <main>
      <p className="eyebrow">Season 2026–27 · Live</p>
      <h1>Standings</h1>
      <SimBanner />
      <div className="card">
        <Standings standings={state.standings} challenges={state.challenges} />
        <p><small>Updates every 3 seconds. Last update {new Date(state.generatedAt).toLocaleTimeString("en-GB", { timeZone: "Asia/Dubai" })} UAE time. C1 to C3 are the three challenges of this round. Only final results count toward points; provisional results are shown below but score nothing yet.</small></p>
      </div>
      <h2 style={{ marginTop: 40 }}>Challenge results</h2>
      {state.challenges.map((c) => {
        const r = state.results.find((x) => x.challengeId === c.id);
        return (
          <div className="card" key={c.id}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <strong>C{c.order}. {c.title}</strong>
              <span className={`pill ${c.status}`}>{STATUS_LABEL[c.status]}</span>
            </div>
            <small>{c.judgeRole} · {c.unit}</small>
            {r ? (
              <table style={{ marginTop: 8 }}>
                <thead><tr><th>Place</th><th>Team</th><th className="num">Result</th><th className="num">Pts</th></tr></thead>
                <tbody>
                  {[...r.entries].sort((a, b) => a.rank - b.rank).map((e) => (
                    <tr key={e.teamId}>
                      <td>{e.rank}</td>
                      <td>{(() => { const t = teamName(e.teamId); return t ? <span className="team-line"><EmirateIcon emirate={t.emirate} /><span><b>{t.emirate}</b> <small style={{ display: "inline" }}>{t.name}</small></span></span> : e.teamId; })()}</td>
                      <td className="num">{formatRaw(c.scoringMode, e.raw)}</td>
                      <td className="num"><strong>{e.points}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="muted">No results yet.</p>
            )}
            {r && <small>Entered by {r.enteredBy} at {new Date(r.enteredAt).toLocaleTimeString()}.</small>}
          </div>
        );
      })}
    </main>
  );
}
