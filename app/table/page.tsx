"use client";
import SimBanner from "@/components/SimBanner";
import Standings from "@/components/Standings";
import { useLiveState } from "@/components/live";
import { formatRaw } from "@/lib/scoring";

export default function TablePage() {
  const { state, error } = useLiveState(3000);
  if (error) return <main><p className="error">{error}</p></main>;
  if (!state) return <main><p>Loading…</p></main>;
  const teamName = (id: string) => state.teams.find((t) => t.id === id);
  return (
    <main>
      <h1>Season table</h1>
      <SimBanner />
      <div className="card">
        <Standings standings={state.standings} challenges={state.challenges} />
        <p><small>Updates every 3 seconds. Last update {new Date(state.generatedAt).toLocaleTimeString()}. C1 to C3 are the round&apos;s challenges; only published (final) challenges count.</small></p>
      </div>
      <h2>Challenge results</h2>
      {state.challenges.map((c) => {
        const r = state.results.find((x) => x.challengeId === c.id);
        return (
          <div className="card" key={c.id}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <strong>C{c.order}. {c.title}</strong>
              <span className={`pill ${c.status}`}>{c.status === "live" ? "provisional" : c.status}</span>
            </div>
            <small>{c.judgeRole} · {c.unit}</small>
            {r ? (
              <table style={{ marginTop: 8 }}>
                <thead><tr><th>Place</th><th>Team</th><th className="num">Result</th><th className="num">Pts</th></tr></thead>
                <tbody>
                  {[...r.entries].sort((a, b) => a.rank - b.rank).map((e) => (
                    <tr key={e.teamId}>
                      <td>{e.rank}</td>
                      <td>{teamName(e.teamId)?.emirate} <small>{teamName(e.teamId)?.name}</small></td>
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
