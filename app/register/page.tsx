"use client";
import { useEffect, useRef, useState } from "react";
import SimBanner from "@/components/SimBanner";
import EmirateIcon from "@/components/EmirateIcon";
import { postJson, useLiveState } from "@/components/live";
import { EMIRATES, EMIRATE_ARABIC, type Emirate, type Team } from "@/lib/types";

const RULES: [string, string][] = [
  ["One team per emirate", "Pick an emirate marked Available to claim its place for the season."],
  ["Up to five people", "A captain plus up to four members."],
  ["Changes after registration", "Once claimed, only the organiser can change or release a team."],
];

export default function RegisterPage() {
  const { state, error: liveError } = useLiveState(5000);
  const [emirate, setEmirate] = useState<Emirate | "">("");
  const [name, setName] = useState("");
  const [captainName, setCaptainName] = useState("");
  const [captainContact, setCaptainContact] = useState("");
  const [members, setMembers] = useState(["", "", "", ""]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Team | null>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);

  useEffect(() => { if (done) confirmation.current?.focus(); }, [done]);

  // Availability comes from the live state; the form waits until it has loaded.
  const ready = !liveError && Array.isArray(state?.teams);
  const taken = (e: Emirate) => (ready ? state!.teams.find((t) => t.emirate === e && !t.placeholder) : undefined);
  const full = ready && EMIRATES.every((e) => taken(e));
  const claimed = emirate !== "" && !!taken(emirate);
  const canSubmit = ready && emirate !== "" && !claimed && !busy;
  const notice = !ready
    ? (state === null && !liveError ? "Checking which emirates are available…" : "Could not check availability. Retrying automatically…")
    : full ? "All seven emirates are registered. Contact the organiser for changes."
    : claimed ? `${emirate} has just been claimed. Choose another emirate.` : "";

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!canSubmit) return;
    setBusy(true); setError(null);
    try {
      const { ok, data } = await postJson<{ team: Team }>("/api/teams", { emirate, name, captainName, captainContact, members });
      if (!ok) return setError(data.error ?? "Registration failed. Please try again.");
      setDone(data.team);
    } catch {
      setError("We could not confirm your registration. Check the standings before trying again.");
    } finally {
      setBusy(false);
    }
  }

  const guide = (
    <aside className="reg-aside">
      <div className="card reg-guide">
        <h2>Registration guide</h2>
        {RULES.map(([title, text], i) => (
          <div key={title} className="reg-rule">
            <span className="role-num">{String(i + 1).padStart(2, "0")}</span>
            <div><b>{title}</b><p>{text}</p></div>
          </div>
        ))}
      </div>
      <SimBanner />
    </aside>
  );

  if (done) {
    return (
      <main>
        <p className="eyebrow">Registration confirmed</p>
        <h1 ref={confirmation} tabIndex={-1}>You are in</h1>
        <div className="reg-layout">
          <div className="card reg-done">
            <EmirateIcon emirate={done.emirate} size={64} />
            <p className="success"><strong>{done.name}</strong> now represents <strong>{done.emirate}</strong> in The Seven.</p>
            <p>Captain: {done.captainName}{done.members.length > 0 && <><br />Members: {done.members.join(", ")}</>}</p>
            <p>Your team now appears in the standings under {done.emirate}. Points arrive once the judges publish each challenge.</p>
            <p><a className="btn" href="/table">View the standings</a></p>
          </div>
          {guide}
        </div>
      </main>
    );
  }

  return (
    <main>
      <p className="eyebrow">Season 2026–27 · Team entry</p>
      <h1>Represent your emirate</h1>
      <p className="lead">Join The Seven for a season of sport, heritage and local-knowledge challenges across Al Dhafra.</p>
      <div className="reg-layout">
        <form className="card reg-form" onSubmit={submit}>
          <fieldset disabled={busy}>
            <legend><span className="step">1</span>Choose your emirate</legend>
            <p className="muted" role="status">{notice || "Pick an emirate marked Available."}</p>
            <div className="emirate-picker" role="radiogroup" aria-label="Emirate">
              {EMIRATES.map((e) => {
                const t = taken(e);
                return (
                  <label key={e} className={`em-card${t ? " taken" : ""}`}>
                    <input type="radio" name="emirate" value={e} required checked={emirate === e && !t} disabled={!ready || !!t} onChange={() => { setEmirate(e); setError(null); }} />
                    <EmirateIcon emirate={e} />
                    <b>{e}</b>
                    <span className="ar">{EMIRATE_ARABIC[e]}</span>
                    <span className="avail" title={t ? `Taken by ${t.name}` : undefined}>{!ready ? "Checking…" : t ? "Taken" : "Available"}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset disabled={busy}>
            <legend><span className="step">2</span>Team and captain</legend>
            <p className="muted">All three fields are required. This is a simulation, so demo details are fine. Team and captain names are public.</p>
            <div className="reg-fields">
              <label className="wide">Team name
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sharjah Sands" required minLength={3} />
                <small>At least 3 characters</small>
              </label>
              <label>Captain&apos;s name
                <input autoComplete="name" value={captainName} onChange={(e) => setCaptainName(e.target.value)} placeholder="Full name" required />
              </label>
              <label>Captain&apos;s phone or email
                <input value={captainContact} onChange={(e) => setCaptainContact(e.target.value)} placeholder="Only the organiser sees this" required />
              </label>
            </div>
          </fieldset>

          <fieldset disabled={busy}>
            <legend><span className="step">3</span>Team members</legend>
            <p className="muted">Optional. Add up to four members alongside the captain.</p>
            <div className="reg-fields">
              {members.map((m, i) => (
                <label key={i}>Member {i + 1}
                  <input value={m} placeholder="Full name" onChange={(e) => setMembers(members.map((x, j) => (j === i ? e.target.value : x)))} />
                </label>
              ))}
            </div>
          </fieldset>

          {error && <p className="error" role="alert">{error}</p>}
          <div className="reg-submit">
            <span>{notice || (emirate ? <>Representing <b>{emirate}</b></> : "Choose an emirate to register.")}</span>
            <button className="btn" disabled={!canSubmit}>{busy ? "Registering…" : "Register team"}</button>
          </div>
        </form>
        {guide}
      </div>
    </main>
  );
}
