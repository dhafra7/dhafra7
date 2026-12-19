"use client";
import { useRef, useState } from "react";
import { TeamMascot } from "@/components/EmirateIcon";
import { useT } from "@/components/LangProvider";
import { postJson, useTypedEarly } from "@/components/live";
import { emirateName, locale, teamName, type T } from "@/lib/i18n";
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
  const t = useT();
  const seedIn = (v: string) => (t.lang === "ar" && SEEDS.includes(v) ? t(v) : v);
  const seedOut = (v: string) => (t.lang === "ar" && SEEDS.find((x) => t(x) === v)) || v;
  const when = (iso: string) => new Date(iso).toLocaleString(locale(t.lang), { timeZone: "Asia/Dubai" });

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
          <p className="eyebrow">{t("Staff only")}</p>
          <h1>{t("Organiser")}</h1>
          <p className="lead">
            {t("Open the event dashboard. Review applications, manage teams and challenges, see staff schedules, and read messages.")}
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
            {t("Organiser PIN")}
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
          {error && <p className="error" role="alert">{t(error)}</p>}
          <div className="send">
            <button type="submit" className="btn" disabled={busy}>
              {t(busy ? "Opening…" : "Open event dashboard")}
            </button>
          </div>
          <small className="org-signin-hint">{t("Judges and testers: use PIN 0000. It shows the book with names and contacts hidden, and cannot change anything.")}</small>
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
        <p className="eyebrow">{t("Organiser")}</p>
        <h1>{t("Event dashboard")}</h1>
        {book.demo && <p className="notice">{t("Demo view. Names and contacts are hidden. Buttons that change data are switched off for this PIN.")}</p>}
      </header>

      <div className="org-toolbar" role="toolbar" aria-label={t("Event dashboard controls")}>
        <div className="org-toolbar-group">
          <button type="button" className="btn small secondary" disabled={busy} onClick={() => act("view")}>
            {t("Refresh")}
          </button>
          <button type="button" className="btn small secondary" onClick={download}>
            {t("Export JSON")}
          </button>
          <span className="org-storage">{t("Storage: {storage}", { storage: t.soft(book.storage) })}</span>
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
                  t("Reset the simulation? All registrations, scores, crew and feedback will be wiped. Team applications are kept."),
                )
              ) {
                act("reset");
              }
            }}
          >
            {t("Reset simulation")}
          </button>
        </div>
        )}
      </div>

      <nav className="org-index" aria-label={t("Event dashboard sections")}>
        <a href="#org-selection">{t("Team selection")} <span>{book.applications.length}</span></a>
        <a href="#org-teams">{t("Teams")} <span>{book.teams.length}</span></a>
        <a href="#org-judges">{t("Judges")} <span>{book.challenges.length}</span></a>
        <a href="#org-crew">{t("Youth crew")} <span>{book.applicants.length}</span></a>
        <a href="#org-roster">{t("Roster")} <span>{book.shifts.length}</span></a>
        <a href="#org-fan">{t("Fan pass")} <span>{book.fan.redemptions.length}</span></a>
        <a href="#org-messages">{t("Messages")} <span>{book.messages.length}</span></a>
        <a href="#org-feedback">{t("Feedback")} <span>{book.feedback.length}</span></a>
      </nav>

      {error && <p className="error" role="alert">{t(error)}</p>}

      <section className="section org-section" id="org-selection">
        <div className="section-head">
          <h2>{t("Team selection ({n})", { n: count(t, book.applications.length, "application") })}</h2>
        </div>
        <p className="org-section-lead">
          {t("Shortlist people for a trial, then select {min} to {max} per emirate and make one of them captain. Announcing the squad puts it on the leaderboard.", { min: SQUAD_MIN, max: SQUAD_MAX })}{" "}
          {t("{teams} and {crew} came from the survey.", { teams: count(t, book.applications.filter((a) => a.from === "survey").length, "team application"), crew: count(t, book.applicants.filter((a) => a.from === "survey").length, "crew application") })}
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
                  <h3><TeamMascot emirate={e} size={26} />{emirateName(e, t.lang)}</h3>
                  <div className="org-board-meta">
                    <span>
                      {t("{n} applied, {s} shortlisted, {p}/{max} selected", { n: apps.length, s: apps.filter((a) => a.status === "shortlisted").length, p: picked.length, max: SQUAD_MAX })}
                    </span>
                    {team && !team.placeholder && (
                      <span className="sel-status selected">{t("Announced: {team}", { team: teamName(team.name, t.lang) })}</span>
                    )}
                  </div>
                </div>

                {apps.length === 0 ? (
                  <p className="org-empty">{t("No applications yet.")}</p>
                ) : (
                  <div className="table-wrap">
                    <table className="org-table stack-table" aria-label={t("{emirate} team applications", { emirate: emirateName(e, t.lang) })}>
                      <thead>
                        <tr>
                          <th scope="col">{t("Applicant")}</th>
                          <th scope="col">{t("Strengths and fit")}</th>
                          <th scope="col">{t("Why them")}</th>
                          <th scope="col">{t("Status")}</th>
                          <th scope="col">{t("Actions")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {apps.map((a) => {
                          const st = a.status ?? "applied";
                          return (
                            <tr key={a.id}>
                              <td data-label={t("Applicant")}>
                                <strong>{t.soft(a.name)}</strong>
                                {a.age ? ` (${a.age})` : ""}
                                {a.captain && <> <span className="badge final">{t("Captain")}</span></>}
                                <br />
                                <small>
                                  {a.town || "–"}
                                  <br />
                                  <span dir="ltr">{t.soft(a.whatsapp)}</span>
                                  {a.whatsapp && a.email && <br />}
                                  <span dir="ltr">{t.soft(a.email)}</span>
                                  <br />
                                  {a.gender === "female" ? t("Female") : a.gender === "male" ? t("Male") : ""}
                                  {a.gender ? t(", ") : ""}
                                  {a.id}{t(", ")}{a.from || t("direct")}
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
                                        {t("Link")}
                                      </a>
                                    )}
                                  </div>
                                ) : null}
                              </td>
                              <td data-label={t("Strengths and fit")}>
                                <small>
                                  {(a.strengths ?? [])
                                    .map((s) =>
                                      s === "other" && a.strengthOther
                                        ? t("Other: {text}", { text: a.strengthOther })
                                        : STRENGTHS.find((x) => x.id === s)?.[t.lang],
                                    )
                                    .join(", ") || "–"}
                                  <br />
                                  {t("Fitness:")} {FITNESS.find((x) => x.id === a.fitness)?.[t.lang] ?? "–"}
                                  <br />
                                  {t("Rounds:")} {AVAILABILITY.find((x) => x.id === a.availability)?.[t.lang] ?? "–"}
                                  <br />
                                  {t("Wants:")} {JOIN_CHALLENGES.find((c) => c.id === a.challenge)?.[t.lang] ?? "–"}
                                </small>
                              </td>
                              <td data-label={t("Why them")}>
                                <small>{a.about ? t.soft(a.about) : "–"}</small>
                              </td>
                              <td data-label={t("Status")}>
                                <span className={`sel-status ${st}`}>{t.ctx("selection", st.replace("-", " "))}</span>
                              </td>
                              <td data-label={t("Actions")}>
                                <div className="org-acts">
                                  {st !== "shortlisted" && st !== "selected" && (
                                    <button
                                      type="button"
                                      className="btn small secondary"
                                      disabled={busy}
                                      onClick={() => act("set-status", { applicationId: a.id, status: "shortlisted" })}
                                    >
                                      {t("Shortlist")}
                                    </button>
                                  )}
                                  {st !== "selected" && (
                                    <button
                                      type="button"
                                      className="btn small"
                                      disabled={busy}
                                      onClick={() => act("set-status", { applicationId: a.id, status: "selected" })}
                                    >
                                      {t("Select")}
                                    </button>
                                  )}
                                  {st === "selected" && !a.captain && (
                                    <button
                                      type="button"
                                      className="btn small secondary"
                                      disabled={busy}
                                      onClick={() => act("set-captain", { applicationId: a.id })}
                                    >
                                      {t("Make captain")}
                                    </button>
                                  )}
                                  {st !== "reserve" && st !== "applied" && (
                                    <button
                                      type="button"
                                      className="btn small secondary"
                                      disabled={busy}
                                      onClick={() => act("set-status", { applicationId: a.id, status: "reserve" })}
                                    >
                                      {t("Reserve")}
                                    </button>
                                  )}
                                  {st !== "not-selected" && (
                                    <button
                                      type="button"
                                      className="btn small secondary"
                                      disabled={busy}
                                      onClick={() => act("set-status", { applicationId: a.id, status: "not-selected" })}
                                    >
                                      {t("Not selected")}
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
                      dir="auto"
                      name="teamName"
                      placeholder={`Team ${e}`}
                      defaultValue={team && !team.placeholder ? team.name : ""}
                      aria-label={t("Team name for {emirate}", { emirate: emirateName(e, t.lang) })}
                    />
                    <button type="submit" className="btn small" disabled={busy || picked.length < SQUAD_MIN || !hasCaptain}>
                      {t(team && !team.placeholder ? "Update squad" : "Announce squad")}
                    </button>
                    {(picked.length < SQUAD_MIN || !hasCaptain) && (
                      <small className="muted">
                        {t("Needs {min} to {max} selected and a captain.", { min: SQUAD_MIN, max: SQUAD_MAX })}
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
          <h2>{t("Teams")}</h2>
        </div>
        <div className="org-table-sheet table-wrap">
          <table className="org-table stack-table" aria-label={t("Registered teams")}>
            <thead>
              <tr>
                <th scope="col">{t("Emirate")}</th>
                <th scope="col">{t("Team")}</th>
                <th scope="col">{t("Captain")}</th>
                <th scope="col">{t("Members")}</th>
                <th scope="col">{t("Actions")}</th>
              </tr>
            </thead>
            <tbody>
              {book.teams.map((tm) => (
                <tr key={tm.id}>
                  <td data-label={t("Emirate")}>
                    <span className="team-line">
                      <TeamMascot emirate={tm.emirate} size={26} />
                      <strong>{emirateName(tm.emirate, t.lang)}</strong>
                    </span>
                  </td>
                  <td data-label={t("Team")}>
                    {teamName(tm.name, t.lang)}
                    {tm.placeholder && <> <span className="badge scheduled">{t("Placeholder")}</span></>}
                  </td>
                  <td data-label={t("Captain")}>
                    {t.soft(tm.captainName)}
                    {tm.captainContact && (
                      <>
                        <br />
                        <small dir="ltr">{tm.captainContact}</small>
                      </>
                    )}
                  </td>
                  <td data-label={t("Members")}>
                    <small>{tm.members.length > 0 ? tm.members.map((x) => t.soft(x)).join(t(", ")) : "–"}</small>
                  </td>
                  <td data-label={t("Actions")}>
                    {!tm.placeholder && (
                      <button
                        type="button"
                        className="btn small secondary"
                        disabled={busy}
                        onClick={() => act("release-team", { teamId: tm.id })}
                      >
                        {t("Release")}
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
          <h2>{t("Judges and challenges")}</h2>
        </div>
        <div className="org-table-sheet table-wrap">
          <table className="org-table stack-table" aria-label={t("Judges and challenges")}>
            <thead>
              <tr>
                <th scope="col">{t("Challenge")}</th>
                <th scope="col">{t("Judge")}</th>
                <th scope="col">{t("PIN")}</th>
                <th scope="col">{t("Status")}</th>
                <th scope="col">{t("Actions")}</th>
              </tr>
            </thead>
            <tbody>
              {book.challenges.map((c) => {
                const j = book.judges.find((x) => x.challengeIds.includes(c.id));
                return (
                  <tr key={c.id}>
                    <td data-label={t("Challenge")}>
                      <strong>C{c.order}</strong> {t(c.title)}
                    </td>
                    <td data-label={t("Judge")}>
                      {j && t(j.name)}
                      <br />
                      <small>{j && t(j.role)}</small>
                    </td>
                    <td data-label={t("PIN")}>
                      <code>{j?.pin}</code>
                    </td>
                    <td data-label={t("Status")}>
                      <span className={`badge ${c.status}`}>{t(STATUS_LABEL[c.status])}</span>
                    </td>
                    <td data-label={t("Actions")}>
                      {c.status === "final" && (
                        <button
                          type="button"
                          className="btn small secondary"
                          disabled={busy}
                          onClick={() => act("reopen-challenge", { challengeId: c.id })}
                        >
                          {t("Reopen")}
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
          <h2>{t("Youth crew ({n})", { n: book.applicants.length })}</h2>
        </div>
        <div className="org-table-sheet table-wrap">
          <table className="org-table stack-table" aria-label={t("Youth crew applicants")}>
            <thead>
              <tr>
                <th scope="col">{t("Code")}</th>
                <th scope="col">{t("Name")}</th>
                <th scope="col">{t("Town and details")}</th>
                <th scope="col">{t("Roles")}</th>
                <th scope="col">{t("Status")}</th>
                <th scope="col">{t("Course")}</th>
              </tr>
            </thead>
            <tbody>
              {book.applicants.map((a) => (
                <tr key={a.id}>
                  <td data-label={t("Code")}><code>{a.id}</code></td>
                  <td data-label={t("Name")}>
                    <strong>{t.soft(a.name)}</strong> ({a.age})
                    <br />
                    <small dir="ltr">{t.soft(a.contact)}</small>
                  </td>
                  <td data-label={t("Town and details")}>
                    {t.soft(a.town)}
                    <br />
                    <small>
                      {a.occupation && t.soft(a.occupation)}
                      {a.days?.length ? `, ${a.days.map((d) => t.soft(d)).join(", ")}` : ""}
                      {a.experience?.length ? (
                        <>
                          <br />
                          {a.experience.map((x) => t.soft(x)).join(", ")}
                        </>
                      ) : null}
                      {a.why ? (
                        <>
                          <br />
                          <em>{t.soft(a.why)}</em>
                        </>
                      ) : null}
                      {a.guardianName ? (
                        <>
                          <br />
                          {t("Guardian:")} {t.soft(a.guardianName)} {t.soft(a.guardianContact ?? "")}
                        </>
                      ) : null}
                    </small>
                  </td>
                  <td data-label={t("Roles")}>
                    <small>{a.rolesWanted.map((r) => t(r)).join(", ")}</small>
                  </td>
                  <td data-label={t("Status")}>
                    <span className={`badge ${a.status}`}>{t.ctx("crew", a.status)}</span>
                  </td>
                  <td data-label={t("Course")}>
                    {t("{n}/4 core", { n: a.quizScore ?? 0 })}
                    {Object.entries(a.lessons ?? {}).filter(([, v]) => v.passed).length > (a.quizScore ?? 0) && (
                      <>
                        <br />
                        <small>
                          {t("+{n} role", { n: Object.entries(a.lessons ?? {}).filter(([, v]) => v.passed).length - (a.quizScore ?? 0) })}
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
                  <td colSpan={6} className="muted org-empty-cell">{t("No applicants yet.")}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section org-section" id="org-roster">
        <div className="section-head">
          <h2>{t("Roster")}</h2>
        </div>
        <div className="org-roster-grid">
          {book.shifts.map((s) => {
            const rows = book.roster.filter((r) => r.shiftId === s.id);
            return (
              <article className="org-roster-card" key={s.id}>
                <div className="org-roster-top">
                  <h3>{t(s.title)}</h3>
                  <span className="badge scheduled">{t(s.role)}</span>
                </div>
                <p className="org-roster-meta">
                  {new Date(s.startsAt).toLocaleString(locale(t.lang), {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                    timeZone: "Asia/Dubai",
                  })}{t(", ")}{t(s.location)}
                </p>
                <div className="org-roster-code">
                  <span>{t("Check-in code for the shift lead:")} <code>{s.checkinCode}</code></span>
                  <span>{t("{n}/{total} booked", { n: rows.length, total: s.capacity })}</span>
                </div>
                {rows.length > 0 && (
                  <ul className="org-roster-list">
                    {rows.map((r) => (
                      <li key={r.id}>
                        <span>{name(r.applicantId)} <small>({r.applicantId})</small></span>
                        {r.checkedInAt ? (
                          <span className="badge checked-in">
                            {t("checked in {time}", { time: new Date(r.checkedInAt).toLocaleTimeString(locale(t.lang), { timeZone: "Asia/Dubai" }) })}
                          </span>
                        ) : (
                          <span className="badge rostered">{t("booked")}</span>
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
          <h2>{t("Fan pass")}</h2>
        </div>
        <p className="org-section-lead">
          {t("{n} passes made. Uses are counted per cafe. Tests are kept apart from real sales. The fan pass never changes team scores.", { n: book.fan.passCount })}
        </p>
        <div className="org-table-sheet table-wrap">
          <table className="org-table stack-table" aria-label={t("Fan pass uses by cafe")}>
            <thead>
              <tr>
                <th scope="col">{t("Cafe")}</th>
                <th scope="col" className="num">{t("Real uses")}</th>
                <th scope="col" className="num">{t("Real spend (AED)")}</th>
                <th scope="col">{t("First visit (real)")}</th>
                <th scope="col" className="num">{t("Test uses")}</th>
              </tr>
            </thead>
            <tbody>
              {book.fan.cafes.map((c) => {
                const mine = book.fan.redemptions.filter((r) => r.cafeId === c.id);
                const real = mine.filter((r) => !r.test);
                const spend = real.reduce((sum, r) => sum + (r.valueAed ?? 0), 0);
                const count = (v: string) => real.filter((r) => r.firstTime === v).length;
                return (
                  <tr key={c.id}>
                    <td data-label={t("Cafe")}>
                      <strong><bdi>{t.soft(c.name)}</bdi></strong>
                      {c.placeholder && <> <span className="badge scheduled">{t("Not approved")}</span></>}
                      <br /><small>{t("{town}, PIN {pin}", { town: t.soft(c.town), pin: c.pin })}</small>
                    </td>
                    <td data-label={t("Real uses")} className="num">{real.length}</td>
                    <td data-label={t("Real spend (AED)")} className="num">{spend.toFixed(2)}</td>
                    <td data-label={t("First visit (real)")}><small>{t("Yes {yes}, No {no}, Unknown {unknown}", { yes: count("yes"), no: count("no"), unknown: count("unknown") })}</small></td>
                    <td data-label={t("Test uses")} className="num">{mine.length - real.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <h3 className="org-subhead">{t("Cafe listings and offers")}</h3>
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
                  town: seedOut(String(f.get("town") ?? "")),
                  offer: seedOut(String(f.get("offer") ?? "")),
                  placeholder: f.get("approved") ? false : true,
                });
              }}
            >
              <label className="field">{t("Cafe name")}<input dir="auto" name="name" defaultValue={c.name} required maxLength={60} /></label>
              <label className="field">{t("Town")}<input dir="auto" name="town" defaultValue={seedIn(c.town)} maxLength={60} /></label>
              <label className="field wide">{t("Offer")}<input dir="auto" name="offer" defaultValue={seedIn(c.offer)} required maxLength={160} /></label>
              <label className="check wide"><input type="checkbox" name="approved" defaultChecked={!c.placeholder} /> {t("The cafe approved this listing in writing")}</label>
              <div className="wide"><button type="submit" className="btn small" disabled={busy}>{t("Save {id}", { id: c.id })}</button></div>
            </form>
          ))}
        </div>

        <h3 className="org-subhead">{t("Latest uses")}</h3>
        {book.fan.redemptions.length === 0 ? (
          <p className="muted">{t("No uses yet.")}</p>
        ) : (
          <div className="org-table-sheet table-wrap">
            <table className="org-table stack-table" aria-label={t("Latest fan pass uses")}>
              <thead>
                <tr>
                  <th scope="col">{t("When (UAE)")}</th>
                  <th scope="col">{t("Cafe")}</th>
                  <th scope="col">{t("Team")}</th>
                  <th scope="col">{t("Pass")}</th>
                  <th scope="col" className="num">{t("Bill (AED)")}</th>
                  <th scope="col">{t("First visit")}</th>
                  <th scope="col">{t("Type")}</th>
                </tr>
              </thead>
              <tbody>
                {book.fan.redemptions.slice(0, 50).map((r) => (
                  <tr key={r.id}>
                    <td data-label={t("When")}>{when(r.redeemedAt)}</td>
                    <td data-label={t("Cafe")}><bdi>{t.soft(r.cafeName)}</bdi></td>
                    <td data-label={t("Team")}>{emirateName(r.emirate, t.lang)}</td>
                    <td data-label={t("Pass")}><code>{r.passCode}</code></td>
                    <td data-label={t("Bill")} className="num">{r.valueAed ?? "–"}</td>
                    <td data-label={t("First visit")}>{t.ctx("first", r.firstTime)}</td>
                    <td data-label={t("Type")}><span className={`badge ${r.test ? "scheduled" : "final"}`}>{t(r.test ? "Test" : "Real")}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="section org-section" id="org-messages">
        <div className="section-head">
          <h2>{t("Contact messages ({n})", { n: book.messages.length })}</h2>
        </div>
        {book.messages.length === 0 ? (
          <p className="muted">{t("No messages yet.")}</p>
        ) : (
          <div className="org-feed">
            {book.messages.map((m) => (
              <article className="org-feed-card" key={m.id}>
                <div className="org-feed-head">
                  <span className="badge scheduled">{t.soft(m.topic)}</span>
                  <strong>{t.soft(m.name)}</strong>
                  <span dir="ltr">{t.soft(m.contact)}</span>
                  <span className="org-feed-time">
                    {t("{when} UAE", { when: when(m.sentAt) })}
                  </span>
                </div>
                <p className="org-feed-body">{t.soft(m.message)}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section org-section" id="org-feedback">
        <div className="section-head">
          <h2>{t("Tester feedback ({n})", { n: book.feedback.length })}</h2>
        </div>
        {book.feedback.length === 0 ? (
          <p className="muted">{t("No feedback yet.")}</p>
        ) : (
          <div className="org-feed">
            {book.feedback.map((f) => (
              <article className="org-feed-card" key={f.id}>
                <div className="org-feed-head">
                  <strong>{f.testerRole}</strong>
                  <span className="badge scheduled">
                    {t("Script {x}", { x: f.script })}{f.scriptOther ? ` (${f.scriptOther})` : ""}
                  </span>
                  <span className="org-feed-time">
                    {t("{when} UAE", { when: when(f.submittedAt) })}
                  </span>
                </div>
                <div className="org-metrics">
                  <span>{t("Completed:")} <strong>{t.ctx("answer", f.completed)}</strong></span>
                  {f.minutes != null && <span>{t("Time:")} <strong>{t("{n} min", { n: f.minutes })}</strong></span>}
                  {f.ease != null && <span>{t("Ease:")} <strong>{f.ease}/5</strong></span>}
                  {f.excitement != null && <span>{t("Excitement:")} <strong>{f.excitement}/5</strong></span>}
                  {f.wouldTravel && <span>{t("Would travel:")} <strong>{t.ctx("answer", f.wouldTravel)}</strong></span>}
                  {f.dhafraLink && <span>{t("Al Dhafra:")} <strong>{t.ctx("answer", f.dhafraLink)}</strong></span>}
                </div>
                {f.confusing && <p><small><strong>{t("Confusing:")}</strong> {f.confusing}</small></p>}
                {f.wouldUse && <p><small><strong>{t("Would take part:")}</strong> {f.wouldUse}</small></p>}
                {f.missing && <p><small><strong>{t("Missing:")}</strong> {f.missing}</small></p>}
                {f.quote && (
                  <p className="org-quote">
                    &ldquo;{f.quote}&rdquo;{" "}
                    <small>{t(f.quoteOk ? "(may quote)" : "(not for quoting)")}</small>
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

const count = (t: T, n: number, noun: string) => t(n === 1 ? `{n} ${noun}` : `{n} ${noun}s`, { n });

const SEEDS = ["Town to be confirmed", "Offer to be confirmed by the cafe."];
