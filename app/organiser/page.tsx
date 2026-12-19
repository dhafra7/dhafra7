"use client";
import { useRef, useState } from "react";
import { TeamMascot } from "@/components/EmirateIcon";
import { postJson, useTypedEarly } from "@/components/live";
import { STATUS_LABEL } from "@/components/status";
import {
  AVAILABILITY,
  EMIRATES,
  FITNESS,
  JOIN_CHALLENGES,
  SQUAD_MAX,
  SQUAD_MIN,
  STRENGTHS,
  type Application,
  type Challenge,
  type ChallengeResult,
  type ContactMessage,
  type CrewApplicant,
  type Feedback,
  type Judge,
  type RosterEntry,
  type Shift,
  type Team,
} from "@/lib/types";
import type { Cafe, Redemption } from "@/lib/fanpass";
import "./organiser.css";

interface Book {
  storage: string;
  demo?: boolean;
  fan: { cafes: Cafe[]; passCount: number; passesByEmirate: Record<string, number>; redemptions: Redemption[] };
  teams: Team[];
  challenges: Challenge[];
  results: ChallengeResult[];
  judges: Judge[];
  applicants: CrewApplicant[];
  shifts: Shift[];
  roster: RosterEntry[];
  feedback: Feedback[];
  applications: Application[];
  messages: ContactMessage[];
}

// The organiser's season book: who applied to a team, who is registered, who is
// judging, who is on the crew and on which shift, what testers said. Also resets the simulation.
export default function OrganiserPage() {
  const [pin, setPin] = useState("");
  const pinInput = useRef<HTMLInputElement>(null);
  useTypedEarly(pinInput, setPin);
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function openDoc(docId: string) {
    const { ok, data } = await postJson<{ name: string; type: string; data: string }>("/api/organiser", {
      pin,
      action: "doc",
      docId,
    });
    if (!ok) return;
    const bytes = Uint8Array.from(atob(data.data), (c) => c.charCodeAt(0));
    window.open(URL.createObjectURL(new Blob([bytes], { type: data.type })), "_blank", "noopener");
  }

  async function act(action: string, extra: Record<string, unknown> = {}) {
    setError(null);
    setBusy(true);
    const { ok, data } = await postJson<Book>("/api/organiser", { pin, action, ...extra });
    setBusy(false);
    if (!ok) return setError(data.error ?? "Failed");
    setBook(data);
  }

  if (!book) {
    return (
      <main className="organiser-page">
        <header className="page-header">
          <p className="eyebrow">Staff only</p>
          <h1>Organiser</h1>
          <p className="lead">
            Open the season book to review applications, manage squads and challenges, check crew rosters and read messages and tester feedback.
          </p>
        </header>
        <form
          className="sheet pin-form"
          onSubmit={(e) => {
            e.preventDefault();
            act("view");
          }}
        >
          <label className="field" htmlFor="org-pin">
            Organiser PIN
            <input
              id="org-pin"
              ref={pinInput}
              className="pin-input"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              aria-invalid={error ? "true" : undefined}
              autoFocus
            />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="send">
            <button type="submit" className="btn" disabled={busy}>
              {busy ? "Opening…" : "Open season book"}
            </button>
          </div>
          <small className="org-signin-hint">Judges and testers: use PIN 0000. It shows the book with names and contacts hidden, and cannot change anything.</small>
        </form>
      </main>
    );
  }

  const name = (id: string) => book.applicants.find((a) => a.id === id)?.name ?? id;
  const download = () => {
    const blob = new Blob([JSON.stringify(book, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `dhafra7-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  return (
    <main className="organiser-page">
      <header className="page-header">
        <p className="eyebrow">Organiser</p>
        <h1>Season book</h1>
        {book.demo && <p className="notice">Demo view. Names and contacts are hidden. Buttons that change data are switched off for this PIN.</p>}
      </header>

      <div className="org-toolbar" role="toolbar" aria-label="Season book controls">
        <div className="org-toolbar-group">
          <button type="button" className="btn small secondary" disabled={busy} onClick={() => act("view")}>
            Refresh
          </button>
          <button type="button" className="btn small secondary" onClick={download}>
            Export JSON
          </button>
          <span className="org-storage">Storage: {book.storage}</span>
        </div>
{!book.demo && (
        <div className="org-toolbar-danger">
          <button
            type="button"
            className="btn small danger"
            disabled={busy}
            onClick={() => {
              if (
                confirm(
                  "Reset the simulation? All registrations, scores, crew and feedback will be wiped. Team applications are kept.",
                )
              ) {
                act("reset");
              }
            }}
          >
            Reset simulation
          </button>
        </div>
        )}
      </div>

      <nav className="org-index" aria-label="Season book sections">
        <a href="#org-selection">Team selection <span>{book.applications.length}</span></a>
        <a href="#org-teams">Teams <span>{book.teams.length}</span></a>
        <a href="#org-judges">Judges <span>{book.challenges.length}</span></a>
        <a href="#org-crew">Youth crew <span>{book.applicants.length}</span></a>
        <a href="#org-roster">Roster <span>{book.shifts.length}</span></a>
        <a href="#org-fan">Fan pass <span>{book.fan.redemptions.length}</span></a>
        <a href="#org-messages">Messages <span>{book.messages.length}</span></a>
        <a href="#org-feedback">Feedback <span>{book.feedback.length}</span></a>
      </nav>

      {error && <p className="error" role="alert">{error}</p>}

      <section className="section org-section" id="org-selection">
        <div className="section-head">
          <h2>Team selection ({count(book.applications.length, "application")})</h2>
        </div>
        <p className="org-section-lead">
          Shortlist people for a trial, then select {SQUAD_MIN} to {SQUAD_MAX} per emirate and make one of them captain.
          Announcing the squad puts it on the leaderboard. {count(book.applications.filter((a) => a.from === "survey").length, "team application")} and {count(book.applicants.filter((a) => a.from === "survey").length, "crew application")} came from the survey.
        </p>

        <div className="org-squads">
          {EMIRATES.map((e) => {
            const apps = book.applications.filter((a) => a.emirate === e);
            const picked = apps.filter((a) => a.status === "selected");
            const hasCaptain = picked.some((a) => a.captain);
            const team = book.teams.find((t) => t.emirate === e);

            return (
              <article className="org-board" key={e}>
                <div className="org-board-head">
                  <h3><TeamMascot emirate={e} size={26} />{e}</h3>
                  <div className="org-board-meta">
                    <span>
                      {apps.length} applied · {apps.filter((a) => a.status === "shortlisted").length} shortlisted · {picked.length}/{SQUAD_MAX} selected
                    </span>
                    {team && !team.placeholder && (
                      <span className="sel-status selected">Announced: {team.name}</span>
                    )}
                  </div>
                </div>

                {apps.length === 0 ? (
                  <p className="org-empty">No applications yet.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="org-table stack-table" aria-label={`${e} team applications`}>
                      <thead>
                        <tr>
                          <th scope="col">Applicant</th>
                          <th scope="col">Strengths and fit</th>
                          <th scope="col">Why them</th>
                          <th scope="col">Status</th>
                          <th scope="col">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {apps.map((a) => {
                          const st = a.status ?? "applied";
                          return (
                            <tr key={a.id}>
                              <td data-label="Applicant">
                                <strong>{a.name}</strong>
                                {a.age ? ` (${a.age})` : ""}
                                {a.captain && <> <span className="badge final">Captain</span></>}
                                <br />
                                <small>
                                  {a.town || "–"}
                                  <br />
                                  <span dir="ltr">{a.whatsapp}</span>
                                  {a.whatsapp && a.email && <br />}
                                  <span dir="ltr">{a.email}</span>
                                  <br />
                                  {a.gender === "female" ? "Female" : a.gender === "male" ? "Male" : ""}
                                  {a.gender ? " · " : ""}
                                  {a.id} · {a.from || "direct"}
                                </small>
                                {(a.docs?.length || a.docLink) ? (
                                  <div className="org-docs">
                                    {(a.docs ?? []).map((d) => (
                                      <button key={d.id} type="button" className="link-btn" onClick={() => openDoc(d.id)}>
                                        {d.name}
                                      </button>
                                    ))}
                                    {a.docLink && (
                                      <a href={a.docLink} target="_blank" rel="noopener noreferrer nofollow">
                                        Link
                                      </a>
                                    )}
                                  </div>
                                ) : null}
                              </td>
                              <td data-label="Strengths and fit">
                                <small>
                                  {(a.strengths ?? [])
                                    .map((s) =>
                                      s === "other" && a.strengthOther
                                        ? `Other: ${a.strengthOther}`
                                        : STRENGTHS.find((x) => x.id === s)?.en,
                                    )
                                    .join(", ") || "–"}
                                  <br />
                                  Fitness: {FITNESS.find((x) => x.id === a.fitness)?.en ?? "–"}
                                  <br />
                                  Rounds: {AVAILABILITY.find((x) => x.id === a.availability)?.en ?? "–"}
                                  <br />
                                  Wants: {JOIN_CHALLENGES.find((c) => c.id === a.challenge)?.en ?? "–"}
                                </small>
                              </td>
                              <td data-label="Why them">
                                <small>{a.about || "–"}</small>
                              </td>
                              <td data-label="Status">
                                <span className={`sel-status ${st}`}>{st.replace("-", " ")}</span>
                              </td>
                              <td data-label="Actions">
                                <div className="org-acts">
                                  {st !== "shortlisted" && st !== "selected" && (
                                    <button
                                      type="button"
                                      className="btn small secondary"
                                      disabled={busy}
                                      onClick={() => act("set-status", { applicationId: a.id, status: "shortlisted" })}
                                    >
                                      Shortlist
                                    </button>
                                  )}
                                  {st !== "selected" && (
                                    <button
                                      type="button"
                                      className="btn small"
                                      disabled={busy}
                                      onClick={() => act("set-status", { applicationId: a.id, status: "selected" })}
                                    >
                                      Select
                                    </button>
                                  )}
                                  {st === "selected" && !a.captain && (
                                    <button
                                      type="button"
                                      className="btn small secondary"
                                      disabled={busy}
                                      onClick={() => act("set-captain", { applicationId: a.id })}
                                    >
                                      Make captain
                                    </button>
                                  )}
                                  {st !== "reserve" && st !== "applied" && (
                                    <button
                                      type="button"
                                      className="btn small secondary"
                                      disabled={busy}
                                      onClick={() => act("set-status", { applicationId: a.id, status: "reserve" })}
                                    >
                                      Reserve
                                    </button>
                                  )}
                                  {st !== "not-selected" && (
                                    <button
                                      type="button"
                                      className="btn small secondary"
                                      disabled={busy}
                                      onClick={() => act("set-status", { applicationId: a.id, status: "not-selected" })}
                                    >
                                      Not selected
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {picked.length > 0 && (
                  <form
                    className="org-announce"
                    onSubmit={(ev) => {
                      ev.preventDefault();
                      const teamName = new FormData(ev.currentTarget).get("teamName");
                      act("announce-squad", { emirate: e, teamName: String(teamName ?? "") });
                    }}
                  >
                    <input
                      name="teamName"
                      placeholder={`Team ${e}`}
                      defaultValue={team && !team.placeholder ? team.name : ""}
                      aria-label={`Team name for ${e}`}
                    />
                    <button type="submit" className="btn small" disabled={busy || picked.length < SQUAD_MIN || !hasCaptain}>
                      {team && !team.placeholder ? "Update squad" : "Announce squad"}
                    </button>
                    {(picked.length < SQUAD_MIN || !hasCaptain) && (
                      <small className="muted">
                        Needs {SQUAD_MIN} to {SQUAD_MAX} selected and a captain.
                      </small>
                    )}
                  </form>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section className="section org-section" id="org-teams">
        <div className="section-head">
          <h2>Teams</h2>
        </div>
        <div className="org-table-sheet table-wrap">
          <table className="org-table stack-table" aria-label="Registered teams">
            <thead>
              <tr>
                <th scope="col">Emirate</th>
                <th scope="col">Team</th>
                <th scope="col">Captain</th>
                <th scope="col">Members</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {book.teams.map((t) => (
                <tr key={t.id}>
                  <td data-label="Emirate">
                    <span className="team-line">
                      <TeamMascot emirate={t.emirate} size={26} />
                      <strong>{t.emirate}</strong>
                    </span>
                  </td>
                  <td data-label="Team">
                    {t.name}
                    {t.placeholder && <> <span className="badge scheduled">Placeholder</span></>}
                  </td>
                  <td data-label="Captain">
                    {t.captainName}
                    {t.captainContact && (
                      <>
                        <br />
                        <small dir="ltr">{t.captainContact}</small>
                      </>
                    )}
                  </td>
                  <td data-label="Members">
                    <small>{t.members.length > 0 ? t.members.join(", ") : "–"}</small>
                  </td>
                  <td data-label="Actions">
                    {!t.placeholder && (
                      <button
                        type="button"
                        className="btn small secondary"
                        disabled={busy}
                        onClick={() => act("release-team", { teamId: t.id })}
                      >
                        Release
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section org-section" id="org-judges">
        <div className="section-head">
          <h2>Judges and challenges</h2>
        </div>
        <div className="org-table-sheet table-wrap">
          <table className="org-table stack-table" aria-label="Judges and challenges">
            <thead>
              <tr>
                <th scope="col">Challenge</th>
                <th scope="col">Judge</th>
                <th scope="col">PIN</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {book.challenges.map((c) => {
                const j = book.judges.find((x) => x.challengeIds.includes(c.id));
                return (
                  <tr key={c.id}>
                    <td data-label="Challenge">
                      <strong>C{c.order}</strong> {c.title}
                    </td>
                    <td data-label="Judge">
                      {j?.name}
                      <br />
                      <small>{j?.role}</small>
                    </td>
                    <td data-label="PIN">
                      <code>{j?.pin}</code>
                    </td>
                    <td data-label="Status">
                      <span className={`badge ${c.status}`}>{STATUS_LABEL[c.status]}</span>
                    </td>
                    <td data-label="Actions">
                      {c.status === "final" && (
                        <button
                          type="button"
                          className="btn small secondary"
                          disabled={busy}
                          onClick={() => act("reopen-challenge", { challengeId: c.id })}
                        >
                          Reopen
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section org-section" id="org-crew">
        <div className="section-head">
          <h2>Youth crew ({book.applicants.length})</h2>
        </div>
        <div className="org-table-sheet table-wrap">
          <table className="org-table stack-table" aria-label="Youth crew applicants">
            <thead>
              <tr>
                <th scope="col">Code</th>
                <th scope="col">Name</th>
                <th scope="col">Town and details</th>
                <th scope="col">Roles</th>
                <th scope="col">Status</th>
                <th scope="col">Course</th>
              </tr>
            </thead>
            <tbody>
              {book.applicants.map((a) => (
                <tr key={a.id}>
                  <td data-label="Code"><code>{a.id}</code></td>
                  <td data-label="Name">
                    <strong>{a.name}</strong> ({a.age})
                    <br />
                    <small dir="ltr">{a.contact}</small>
                  </td>
                  <td data-label="Town and details">
                    {a.town}
                    <br />
                    <small>
                      {a.occupation}
                      {a.days?.length ? ` · ${a.days.join(", ")}` : ""}
                      {a.experience?.length ? (
                        <>
                          <br />
                          {a.experience.join(", ")}
                        </>
                      ) : null}
                      {a.why ? (
                        <>
                          <br />
                          <em>{a.why}</em>
                        </>
                      ) : null}
                      {a.guardianName ? (
                        <>
                          <br />
                          Guardian: {a.guardianName} {a.guardianContact}
                        </>
                      ) : null}
                    </small>
                  </td>
                  <td data-label="Roles">
                    <small>{a.rolesWanted.join(", ")}</small>
                  </td>
                  <td data-label="Status">
                    <span className={`badge ${a.status}`}>{a.status}</span>
                  </td>
                  <td data-label="Course">
                    {a.quizScore ?? 0}/4 core
                    {Object.entries(a.lessons ?? {}).filter(([, v]) => v.passed).length > (a.quizScore ?? 0) && (
                      <>
                        <br />
                        <small>
                          +{Object.entries(a.lessons ?? {}).filter(([, v]) => v.passed).length - (a.quizScore ?? 0)} role
                        </small>
                      </>
                    )}
                    {a.certificateCode && (
                      <>
                        <br />
                        <small>{a.certificateCode}</small>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {book.applicants.length === 0 && (
                <tr>
                  <td colSpan={6} className="muted org-empty-cell">No applicants yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section org-section" id="org-roster">
        <div className="section-head">
          <h2>Roster</h2>
        </div>
        <div className="org-roster-grid">
          {book.shifts.map((s) => {
            const rows = book.roster.filter((r) => r.shiftId === s.id);
            return (
              <article className="org-roster-card" key={s.id}>
                <div className="org-roster-top">
                  <h3>{s.title}</h3>
                  <span className="badge scheduled">{s.role}</span>
                </div>
                <p className="org-roster-meta">
                  {new Date(s.startsAt).toLocaleString("en-GB", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                    timeZone: "Asia/Dubai",
                  })}{" "}
                  · {s.location}
                </p>
                <div className="org-roster-code">
                  <span>Check-in code for the shift lead: <code>{s.checkinCode}</code></span>
                  <span>{rows.length}/{s.capacity} booked</span>
                </div>
                {rows.length > 0 && (
                  <ul className="org-roster-list">
                    {rows.map((r) => (
                      <li key={r.id}>
                        <span>{name(r.applicantId)} <small>({r.applicantId})</small></span>
                        {r.checkedInAt ? (
                          <span className="badge checked-in">
                            checked in {new Date(r.checkedInAt).toLocaleTimeString("en-GB", { timeZone: "Asia/Dubai" })}
                          </span>
                        ) : (
                          <span className="badge rostered">booked</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section className="section org-section" id="org-fan">
        <div className="section-head">
          <h2>Fan pass</h2>
        </div>
        <p className="org-section-lead">
          {book.fan.passCount} passes made. Uses are counted per cafe. Tests are kept apart from real sales. The fan pass never changes team scores.
        </p>
        <div className="org-table-sheet table-wrap">
          <table className="org-table stack-table" aria-label="Fan pass uses by cafe">
            <thead>
              <tr>
                <th scope="col">Cafe</th>
                <th scope="col" className="num">Real uses</th>
                <th scope="col" className="num">Real spend (AED)</th>
                <th scope="col">First visit (real)</th>
                <th scope="col" className="num">Test uses</th>
              </tr>
            </thead>
            <tbody>
              {book.fan.cafes.map((c) => {
                const mine = book.fan.redemptions.filter((r) => r.cafeId === c.id);
                const real = mine.filter((r) => !r.test);
                const spend = real.reduce((t, r) => t + (r.valueAed ?? 0), 0);
                const count = (v: string) => real.filter((r) => r.firstTime === v).length;
                return (
                  <tr key={c.id}>
                    <td data-label="Cafe">
                      <strong>{c.name}</strong>
                      {c.placeholder && <> <span className="badge scheduled">Not approved</span></>}
                      <br /><small>{c.town} · PIN {c.pin}</small>
                    </td>
                    <td data-label="Real uses" className="num">{real.length}</td>
                    <td data-label="Real spend (AED)" className="num">{spend.toFixed(2)}</td>
                    <td data-label="First visit (real)"><small>Yes {count("yes")} · No {count("no")} · Unknown {count("unknown")}</small></td>
                    <td data-label="Test uses" className="num">{mine.length - real.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <h3 className="org-subhead">Cafe listings and offers</h3>
        <div className="org-feed">
          {book.fan.cafes.map((c) => (
            <form
              key={c.id}
              className="org-feed-card org-cafe-form"
              onSubmit={(ev) => {
                ev.preventDefault();
                const f = new FormData(ev.currentTarget);
                act("set-cafe", {
                  cafeId: c.id,
                  name: String(f.get("name") ?? ""),
                  town: String(f.get("town") ?? ""),
                  offer: String(f.get("offer") ?? ""),
                  placeholder: f.get("approved") ? false : true,
                });
              }}
            >
              <label className="field">Cafe name<input name="name" defaultValue={c.name} required maxLength={60} /></label>
              <label className="field">Town<input name="town" defaultValue={c.town} maxLength={60} /></label>
              <label className="field wide">Offer<input name="offer" defaultValue={c.offer} required maxLength={160} /></label>
              <label className="check wide"><input type="checkbox" name="approved" defaultChecked={!c.placeholder} /> The cafe approved this listing in writing</label>
              <div className="wide"><button type="submit" className="btn small" disabled={busy}>Save {c.id}</button></div>
            </form>
          ))}
        </div>

        <h3 className="org-subhead">Latest uses</h3>
        {book.fan.redemptions.length === 0 ? (
          <p className="muted">No uses yet.</p>
        ) : (
          <div className="org-table-sheet table-wrap">
            <table className="org-table stack-table" aria-label="Latest fan pass uses">
              <thead>
                <tr>
                  <th scope="col">When (UAE)</th>
                  <th scope="col">Cafe</th>
                  <th scope="col">Team</th>
                  <th scope="col">Pass</th>
                  <th scope="col" className="num">Bill (AED)</th>
                  <th scope="col">First visit</th>
                  <th scope="col">Type</th>
                </tr>
              </thead>
              <tbody>
                {book.fan.redemptions.slice(0, 50).map((r) => (
                  <tr key={r.id}>
                    <td data-label="When">{new Date(r.redeemedAt).toLocaleString("en-GB", { timeZone: "Asia/Dubai" })}</td>
                    <td data-label="Cafe">{r.cafeName}</td>
                    <td data-label="Team">{r.emirate}</td>
                    <td data-label="Pass"><code>{r.passCode}</code></td>
                    <td data-label="Bill" className="num">{r.valueAed ?? "–"}</td>
                    <td data-label="First visit">{r.firstTime}</td>
                    <td data-label="Type"><span className={`badge ${r.test ? "scheduled" : "final"}`}>{r.test ? "Test" : "Real"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="section org-section" id="org-messages">
        <div className="section-head">
          <h2>Contact messages ({book.messages.length})</h2>
        </div>
        {book.messages.length === 0 ? (
          <p className="muted">No messages yet.</p>
        ) : (
          <div className="org-feed">
            {book.messages.map((m) => (
              <article className="org-feed-card" key={m.id}>
                <div className="org-feed-head">
                  <span className="badge scheduled">{m.topic}</span>
                  <strong>{m.name}</strong>
                  <span dir="ltr">{m.contact}</span>
                  <span className="org-feed-time">
                    {new Date(m.sentAt).toLocaleString("en-GB", { timeZone: "Asia/Dubai" })} UAE
                  </span>
                </div>
                <p className="org-feed-body">{m.message}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section org-section" id="org-feedback">
        <div className="section-head">
          <h2>Tester feedback ({book.feedback.length})</h2>
        </div>
        {book.feedback.length === 0 ? (
          <p className="muted">No feedback yet.</p>
        ) : (
          <div className="org-feed">
            {book.feedback.map((f) => (
              <article className="org-feed-card" key={f.id}>
                <div className="org-feed-head">
                  <strong>{f.testerRole}</strong>
                  <span className="badge scheduled">
                    Script {f.script}{f.scriptOther ? ` (${f.scriptOther})` : ""}
                  </span>
                  <span className="org-feed-time">
                    {new Date(f.submittedAt).toLocaleString("en-GB", { timeZone: "Asia/Dubai" })} UAE
                  </span>
                </div>
                <div className="org-metrics">
                  <span>Completed: <strong>{f.completed}</strong></span>
                  {f.minutes != null && <span>Time: <strong>{f.minutes} min</strong></span>}
                  {f.ease != null && <span>Ease: <strong>{f.ease}/5</strong></span>}
                  {f.excitement != null && <span>Excitement: <strong>{f.excitement}/5</strong></span>}
                  {f.wouldTravel && <span>Would travel: <strong>{f.wouldTravel}</strong></span>}
                  {f.dhafraLink && <span>Al Dhafra: <strong>{f.dhafraLink}</strong></span>}
                </div>
                {f.confusing && <p><small><strong>Confusing:</strong> {f.confusing}</small></p>}
                {f.wouldUse && <p><small><strong>Would take part:</strong> {f.wouldUse}</small></p>}
                {f.missing && <p><small><strong>Missing:</strong> {f.missing}</small></p>}
                {f.quote && (
                  <p className="org-quote">
                    &ldquo;{f.quote}&rdquo;{" "}
                    <small>{f.quoteOk ? "(may quote)" : "(not for quoting)"}</small>
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;
