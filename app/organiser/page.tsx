"use client";
import { useState } from "react";
import { postJson } from "@/components/live";
import EmirateIcon from "@/components/EmirateIcon";
import { STATUS_LABEL } from "@/components/status";
import { EMIRATES, JOIN_CHALLENGES, type Application, type Challenge, type ChallengeResult, type CrewApplicant, type Feedback, type Judge, type RosterEntry, type Shift, type Team } from "@/lib/types";

interface Book {
  storage: string; teams: Team[]; challenges: Challenge[]; results: ChallengeResult[]; judges: Judge[];
  applicants: CrewApplicant[]; shifts: Shift[]; roster: RosterEntry[]; feedback: Feedback[]; applications: Application[];
}

// The organiser's season book: who applied to a team, who is registered, who is
// judging, who is on the crew and on which shift, what testers said. Also resets the simulation.
export default function OrganiserPage() {
  const [pin, setPin] = useState("");
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function act(action: string, extra: Record<string, string> = {}) {
    setError(null);
    const { ok, data } = await postJson<Book>("/api/organiser", { pin, action, ...extra });
    if (!ok) return setError(data.error ?? "Failed");
    setBook(data);
  }

  if (!book) {
    return (
      <main>
        <p className="eyebrow">Staff only</p>
        <h1>Organiser</h1>
        <form className="card" onSubmit={(e) => { e.preventDefault(); act("view"); }}>
          <label>Organiser PIN</label>
          <input inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} />
          {error && <p className="error">{error}</p>}
          <p><button className="btn">Open season book</button></p>
          <small>Demo PIN for the simulation: 7777.</small>
        </form>
      </main>
    );
  }

  const name = (id: string) => book.applicants.find((a) => a.id === id)?.name ?? id;
  const download = () => {
    const blob = new Blob([JSON.stringify(book, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `dhafra7-export-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  };

  return (
    <main>
      <p className="eyebrow">Organiser</p>
      <h1>Season book</h1>
      <p className="row">
        <button className="btn small secondary" onClick={() => act("view")}>Refresh</button>
        <button className="btn small secondary" onClick={download}>Export JSON</button>
        <button className="btn small danger" onClick={() => { if (confirm("Reset the simulation? All registrations, scores, crew and feedback will be wiped. Team applications are kept.")) act("reset"); }}>Reset simulation</button>
        <small>Storage: {book.storage}</small>
      </p>
      {error && <p className="error">{error}</p>}

      <h2>Team applications ({book.applications.length})</h2>
      <div className="card">
        <table>
          <thead><tr><th>Emirate</th><th className="num">Applications</th></tr></thead>
          <tbody>
            {EMIRATES.map((e) => (
              <tr key={e}><td>{e}</td><td className="num">{book.applications.filter((a) => a.emirate === e).length}</td></tr>
            ))}
          </tbody>
        </table>
        <p><small>Total {book.applications.length}, of which {book.applications.filter((a) => a.from === "survey").length} came from the survey.</small></p>
      </div>
      <div className="card">
        <table>
          <thead><tr><th>Emirate</th><th>Name</th><th>Contact</th><th>18+</th><th>Challenge</th><th>Source</th><th>Date</th></tr></thead>
          <tbody>
            {book.applications.map((a) => (
              <tr key={a.id}>
                <td>{a.emirate}</td>
                <td>{a.name}</td>
                <td><small>{a.whatsapp}{a.whatsapp && a.email && <br />}{a.email}</small></td>
                <td>{a.adult ? "Yes" : "No"}</td>
                <td><small>{JOIN_CHALLENGES.find((c) => c.id === a.challenge)?.en ?? "–"}</small></td>
                <td><small>{a.from || "direct"}</small></td>
                <td><small>{new Date(a.updatedAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" })}</small></td>
              </tr>
            ))}
            {book.applications.length === 0 && <tr><td colSpan={7} className="muted">No applications yet.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2>Teams</h2>
      <div className="card">
        <table>
          <thead><tr><th>Emirate</th><th>Team</th><th>Captain</th><th>Members</th><th></th></tr></thead>
          <tbody>
            {book.teams.map((t) => (
              <tr key={t.id}>
                <td><span className="team-line"><EmirateIcon emirate={t.emirate} />{t.emirate}</span></td>
                <td>{t.name}{t.placeholder && <> <span className="pill scheduled">placeholder</span></>}</td>
                <td>{t.captainName}<br /><small>{t.captainContact}</small></td>
                <td><small>{t.members.join(", ")}</small></td>
                <td>{!t.placeholder && <button className="btn small secondary" onClick={() => act("release-team", { teamId: t.id })}>Release</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Judges and challenges</h2>
      <div className="card">
        <table>
          <thead><tr><th>Challenge</th><th>Judge</th><th>PIN</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {book.challenges.map((c) => {
              const j = book.judges.find((x) => x.challengeIds.includes(c.id));
              return (
                <tr key={c.id}>
                  <td>C{c.order} {c.title}</td>
                  <td>{j?.name}<br /><small>{j?.role}</small></td>
                  <td><code>{j?.pin}</code></td>
                  <td><span className={`pill ${c.status}`}>{STATUS_LABEL[c.status]}</span></td>
                  <td>{c.status === "final" && <button className="btn small secondary" onClick={() => act("reopen-challenge", { challengeId: c.id })}>Reopen</button>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2>Youth crew ({book.applicants.length})</h2>
      <div className="card">
        <table>
          <thead><tr><th>Code</th><th>Name</th><th>Town</th><th>Roles</th><th>Status</th><th>Quiz</th></tr></thead>
          <tbody>
            {book.applicants.map((a) => (
              <tr key={a.id}>
                <td><code>{a.id}</code></td>
                <td>{a.name} ({a.age})<br /><small>{a.contact}</small></td>
                <td>{a.town}</td>
                <td><small>{a.rolesWanted.join(", ")}</small></td>
                <td><span className={`pill ${a.status}`}>{a.status}</span></td>
                <td>{a.quizScore ?? "–"}{a.certificateCode && <><br /><small>{a.certificateCode}</small></>}</td>
              </tr>
            ))}
            {book.applicants.length === 0 && <tr><td colSpan={6} className="muted">No applicants yet.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2>Roster</h2>
      {book.shifts.map((s) => {
        const rows = book.roster.filter((r) => r.shiftId === s.id);
        return (
          <div className="card" key={s.id}>
            <strong>{s.title}</strong> <span className="pill scheduled">{s.role}</span> · {new Date(s.startsAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" })} · {s.location}<br />
            <small>Check-in code for the shift lead: <code>{s.checkinCode}</code> · {rows.length}/{s.capacity} booked</small>
            <ul>
              {rows.map((r) => <li key={r.id}>{name(r.applicantId)} <small>({r.applicantId})</small> {r.checkedInAt ? <span className="pill checked-in">checked in {new Date(r.checkedInAt).toLocaleTimeString("en-GB", { timeZone: "Asia/Dubai" })}</span> : <span className="pill rostered">booked</span>}</li>)}
            </ul>
          </div>
        );
      })}

      <h2>Tester feedback ({book.feedback.length})</h2>
      {book.feedback.map((f) => (
        <div className="card" key={f.id}>
          <strong>{f.testerRole}</strong> · script {f.script} · completed: {f.completed}{f.minutes != null && <> · {f.minutes} min</>}<br />
          {f.confusing && <p><small><strong>Confusing:</strong> {f.confusing}</small></p>}
          {f.wouldUse && <p><small><strong>Would take part:</strong> {f.wouldUse}</small></p>}
          {f.missing && <p><small><strong>Missing:</strong> {f.missing}</small></p>}
          {f.quote && <p><em>&ldquo;{f.quote}&rdquo;</em></p>}
          <small className="muted">{new Date(f.submittedAt).toLocaleString("en-GB", { timeZone: "Asia/Dubai" })}</small>
        </div>
      ))}
      {book.feedback.length === 0 && <p className="muted">No feedback yet.</p>}
    </main>
  );
}
