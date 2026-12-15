"use client";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { TeamMascot } from "@/components/EmirateIcon";
import SimBanner from "@/components/SimBanner";
import Standings, { hasFinalResults } from "@/components/Standings";
import { useLiveState } from "@/components/live";
import { STATUS_LABEL } from "@/components/status";
import { formatRaw } from "@/lib/scoring";
import "./table.css";

export default function TablePage() {
  const { state, error } = useLiveState(3000);

  if (error) {
    return (
      <main className="table-page">
        <header className="page-header">
          <p className="eyebrow">Season 2026–27 · Live</p>
          <h1>Standings</h1>
        </header>
        <p className="error" role="alert">{error}</p>
      </main>
    );
  }

  if (!state) {
    return (
      <main className="table-page">
        <header className="page-header">
          <p className="eyebrow">Season 2026–27 · Live</p>
          <h1>Standings</h1>
        </header>
        <p className="table-loading">Loading live standings…</p>
      </main>
    );
  }

  const teamById = (id: string) => state.teams.find((t) => t.id === id);
  const updatedTime = new Date(state.generatedAt).toLocaleTimeString("en-GB", {
    timeZone: "Asia/Dubai",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <main className="table-page">
      <header className="page-header">
        <p className="eyebrow">
          Season 2026–27{state.round ? ` · ${state.round.name}` : ""}
        </p>
        <div className="table-head-row">
          <h1>Standings</h1>
          <div className="table-live-meta">
            <span className="table-live-dot">Updates every 3 seconds</span>
            <span>Last update {updatedTime} UAE time</span>
          </div>
        </div>
      </header>

      <SimBanner />

      <section className="table-board-sheet" aria-label="Season standings table">
        <div className="table-wrap">
          <Standings standings={state.standings} challenges={state.challenges} />
        </div>
        <div className="table-board-foot">
          <p>
            {hasFinalResults(state.standings)
              ? "C1 to C3 are the three challenges of this round. Only final results count toward points; provisional results are shown below but score nothing yet."
              : "No final results yet. C1 to C3 are the three challenges of this round. Only final results count toward points; provisional results are shown below but score nothing yet."}
          </p>
          <Link className="go" href="/overlay">Broadcast view <Arrow diagonal /></Link>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Challenge results</h2>
          <span className="label">7 pts for 1st · 1 pt for 7th</span>
        </div>

        <div className="table-challenges">
          {state.challenges.map((c) => {
            const r = state.results.find((x) => x.challengeId === c.id);
            const isFinal = c.status === "final";
            const isProvisional = c.status === "live";

            return (
              <article className="table-challenge" key={c.id}>
                <div className="table-challenge-head">
                  <div className="table-challenge-title">
                    <span className="step">C{c.order}</span>
                    <div>
                      <span className="label">{c.type}</span>
                      <h3>{c.title}</h3>
                    </div>
                  </div>
                  <span className={`badge ${c.status}`}>{STATUS_LABEL[c.status]}</span>
                </div>

                <div className="table-challenge-meta">
                  <span><strong>Judge:</strong> {c.judgeRole}</span>
                  <span><strong>Unit:</strong> {c.unit}</span>
                </div>

                {r ? (
                  <>
                    <div className="table-wrap">
                      <table className="table-challenge-table" aria-label={`C${c.order} ${c.title} results`}>
                        <thead>
                          <tr>
                            <th scope="col" className="pos-col">Place</th>
                            <th scope="col">Team</th>
                            <th scope="col" className="num">Result</th>
                            <th scope="col" className="num pts-col">Pts</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[...r.entries]
                            .sort((a, b) => a.rank - b.rank)
                            .map((e) => {
                              const t = teamById(e.teamId);
                              return (
                                <tr key={e.teamId} className={isFinal && e.rank === 1 && e.points > 0 ? "is-leader" : undefined}>
                                  <td className="pos-col">{e.rank}</td>
                                  <td>
                                    {t ? (
                                      <span className="team-line">
                                        <TeamMascot emirate={t.emirate} size={28} />
                                        <span>
                                          <strong>{t.emirate}</strong>
                                          <span className="team-sub">{t.name}</span>
                                        </span>
                                      </span>
                                    ) : (
                                      e.teamId
                                    )}
                                  </td>
                                  <td className="num">{formatRaw(c.scoringMode, e.raw)}</td>
                                  <td className="num pts-col">{isProvisional ? `${e.points}*` : e.points}</td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                    <div className="table-challenge-foot">
                      <span>
                        Entered by {r.enteredBy} at{" "}
                        {new Date(r.enteredAt).toLocaleTimeString("en-GB", {
                          timeZone: "Asia/Dubai",
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}{" "}
                        UAE time.
                      </span>
                      {isProvisional && <span>* Provisional — does not count toward standings until published as Final.</span>}
                    </div>
                  </>
                ) : (
                  <p className="table-challenge-empty">No results yet.</p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
