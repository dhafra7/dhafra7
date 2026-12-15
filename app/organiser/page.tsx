"use client";
import { useState } from "react";
import { postJson } from "@/components/live";
import EmirateIcon from "@/components/EmirateIcon";
import { STATUS_LABEL } from "@/components/status";
import { AVAILABILITY, EMIRATES, FITNESS, JOIN_CHALLENGES, SQUAD_MAX, SQUAD_MIN, STRENGTHS, type Application, type Challenge, type ChallengeResult, type CrewApplicant, type ContactMessage, type Feedback, type Judge, type RosterEntry, type Shift, type Team } from "@/lib/types";

interface Book {
  storage: string; teams: Team[]; challenges: Challenge[]; results: ChallengeResult[]; judges: Judge[];
  applicants: CrewApplicant[]; shifts: Shift[]; roster: RosterEntry[]; feedback: Feedback[]; applications: Application[]; messages: ContactMessage[];
}

// The organiser's season book: who applied to a team, who is registered, who is
// judging, who is on the crew and on which shift, what testers said. Also resets the simulation.
export default function OrganiserPage() {
  const [pin, setPin] = useState("");
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function openDoc(docId: string) {
    const { ok, data } = await postJson<{ name: string; type: string; data: string }>("/api/organiser", { pin, action: "doc", docId });
    if (!ok) return;
    const bytes = Uint8Array.from(atob(data.data), (c) => c.charCodeAt(0));
    window.open(URL.createObjectURL(new Blob([bytes], { type: data.type })), "_blank", "noopener");
  }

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

      <h2>Team selection ({book.applications.length} applications)</h2>
      <p className="muted">
        Shortlist people for a trial, then select {SQUAD_MIN} to {SQUAD_MAX} per emirate and make one of them captain.
        Announcing the squad puts it in the standings. {book.applications.filter((a) => a.from === "survey").length} applications came from the survey.
      </p>
      {EMIRATES.map((e) => {
        const apps = book.applications.filter((a) => a.emirate === e);
        const picked = apps.filter((a) => a.status === "selected");
        const hasCaptain = picked.some((a) => a.captain);
        const team = book.teams.find((t) => t.emirate === e);
        return (
          <div className="card squad-board" key={e}>
            <div className="head">
              <h3><EmirateIcon emirate={e} />{e}</h3>
              <small>
                {apps.length} applied · {apps.filter((a) => a.status === "shortlisted").length} shortlisted · {picked.length}/{SQUAD_MAX} selected
                {team && !team.placeholder && <> · <span className="sel-status selected">Announced: {team.name}</span></>}
              </small>
            </div>
            {apps.length === 0 ? <p className="muted"><small>No applications yet.</small></p> : (
              <table>
                <thead><tr><th>Applicant</th><th>Strengths and fit</th><th>Why them</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {apps.map((a) => {
                    const st = a.status ?? "applied";
                    return (
                      <tr key={a.id}>
                        <td><b>{a.name}</b>{a.age ? ` (${a.age})` : ""}{a.captain && <> <span className="pill final">Captain</span></>}<br /><small>{a.town || "–"}<br />{a.whatsapp}{a.whatsapp && a.email && <br />}{a.email}<br />{a.gender === "female" ? "Female" : a.gender === "male" ? "Male" : ""}{a.gender ? " · " : ""}{a.id} · {a.from || "direct"}</small>
                          {(a.docs?.length || a.docLink) ? <div className="doc-open">{(a.docs ?? []).map((d) => <button key={d.id} type="button" className="link-btn" onClick={() => openDoc(d.id)}>{d.name}</button>)}{a.docLink && <a href={a.docLink} target="_blank" rel="noopener noreferrer nofollow">Link</a>}</div> : null}</td>
                        <td><small>
                          {(a.strengths ?? []).map((s) => (s === "other" && a.strengthOther ? `Other: ${a.strengthOther}` : STRENGTHS.find((x) => x.id === s)?.en)).join(", ") || "–"}<br />
                          Fitness: {FITNESS.find((x) => x.id === a.fitness)?.en ?? "–"}<br />
                          Rounds: {AVAILABILITY.find((x) => x.id === a.availability)?.en ?? "–"}<br />
                          Wants: {JOIN_CHALLENGES.find((c) => c.id === a.challenge)?.en ?? "–"}
                        </small></td>
                        <td><small>{a.about || "–"}</small></td>
                        <td><span className={`sel-status ${st}`}>{st.replace("-", " ")}</span></td>
                        <td className="acts">
                          {st !== "shortlisted" && st !== "selected" && <button className="btn small secondary" onClick={() => act("set-status", { applicationId: a.id, status: "shortlisted" })}>Shortlist</button>}
                          {st !== "selected" && <button className="btn small" onClick={() => act("set-status", { applicationId: a.id, status: "selected" })}>Select</button>}
                          {st === "selected" && !a.captain && <button className="btn small secondary" onClick={() => act("set-captain", { applicationId: a.id })}>Make captain</button>}
                          {st !== "reserve" && st !== "applied" && <button className="btn small secondary" onClick={() => act("set-status", { applicationId: a.id, status: "reserve" })}>Reserve</button>}
                          {st !== "not-selected" && <button className="btn small secondary" onClick={() => act("set-status", { applicationId: a.id, status: "not-selected" })}>Not selected</button>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {picked.length > 0 && (
              <form className="announce" onSubmit={(ev) => { ev.preventDefault(); const name = new FormData(ev.currentTarget).get("teamName"); act("announce-squad", { emirate: e, teamName: String(name ?? "") }); }}>
                <input name="teamName" placeholder={`Team ${e}`} defaultValue={team && !team.placeholder ? team.name : ""} aria-label={`Team name for ${e}`} />
                <button className="btn small" disabled={picked.length < SQUAD_MIN || !hasCaptain}>{team && !team.placeholder ? "Update squad" : "Announce squad"}</button>
                {(picked.length < SQUAD_MIN || !hasCaptain) && <small className="muted">Needs {SQUAD_MIN} to {SQUAD_MAX} selected and a captain.</small>}
              </form>
            )}
          </div>
        );
      })}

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
          <thead><tr><th>Code</th><th>Name</th><th>Town and details</th><th>Roles</th><th>Status</th><th>Course</th></tr></thead>
          <tbody>
            {book.applicants.map((a) => (
              <tr key={a.id}>
                <td><code>{a.id}</code></td>
                <td>{a.name} ({a.age})<br /><small>{a.contact}</small></td>
                <td>{a.town}<br /><small>{a.occupation}{a.days?.length ? ` · ${a.days.join(", ")}` : ""}{a.experience?.length ? <><br />{a.experience.join(", ")}</> : null}{a.why ? <><br /><em>{a.why}</em></> : null}{a.guardianName ? <><br />Guardian: {a.guardianName} {a.guardianContact}</> : null}</small></td>
                <td><small>{a.rolesWanted.join(", ")}</small></td>
                <td><span className={`pill ${a.status}`}>{a.status}</span></td>
                <td>{a.quizScore ?? 0}/4 core{Object.entries(a.lessons ?? {}).filter(([, v]) => v.passed).length > (a.quizScore ?? 0) && <><br /><small>+{Object.entries(a.lessons ?? {}).filter(([, v]) => v.passed).length - (a.quizScore ?? 0)} role</small></>}{a.certificateCode && <><br /><small>{a.certificateCode}</small></>}</td>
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

      <h2>Contact messages ({book.messages.length})</h2>
      {book.messages.map((m) => (
        <div className="card" key={m.id}>
          <strong>{m.topic}</strong> · {m.name} · <span dir="ltr">{m.contact}</span> · <small className="muted">{new Date(m.sentAt).toLocaleString("en-GB", { timeZone: "Asia/Dubai" })}</small>
          <p style={{ whiteSpace: "pre-wrap", marginBottom: 0 }}>{m.message}</p>
        </div>
      ))}
      {book.messages.length === 0 && <p className="muted">No messages yet.</p>}

      <h2>Tester feedback ({book.feedback.length})</h2>
      {book.feedback.map((f) => (
        <div className="card" key={f.id}>
          <strong>{f.testerRole}</strong> · script {f.script}{f.scriptOther ? ` (${f.scriptOther})` : ""} · completed: {f.completed}{f.minutes != null && <> · {f.minutes} min</>}
          {f.ease != null && <> · ease {f.ease}/5</>}{f.excitement != null && <> · excitement {f.excitement}/5</>}{f.wouldTravel && <> · would travel: {f.wouldTravel}</>}{f.dhafraLink && <> · Al Dhafra: {f.dhafraLink}</>}<br />
          {f.confusing && <p><small><strong>Confusing:</strong> {f.confusing}</small></p>}
          {f.wouldUse && <p><small><strong>Would take part:</strong> {f.wouldUse}</small></p>}
          {f.missing && <p><small><strong>Missing:</strong> {f.missing}</small></p>}
          {f.quote && <p><em>&ldquo;{f.quote}&rdquo;</em> <small>{f.quoteOk ? "(may quote)" : "(not for quoting)"}</small></p>}
          <small className="muted">{new Date(f.submittedAt).toLocaleString("en-GB", { timeZone: "Asia/Dubai" })}</small>
        </div>
      ))}
      {book.feedback.length === 0 && <p className="muted">No feedback yet.</p>}
    </main>
  );
}
