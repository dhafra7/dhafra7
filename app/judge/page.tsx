"use client";
import { useState } from "react";
import Arrow from "@/components/Arrow";
import { TeamMascot } from "@/components/EmirateIcon";
import { postJson } from "@/components/live";
import { STATUS_LABEL } from "@/components/status";
import type { Challenge, ChallengeResult, Emirate } from "@/lib/types";
import "./judge.css";

interface Session {
  judge: { id: string; name: string; role: string };
  challenges: Challenge[];
  teams: { id: string; emirate: Emirate; name: string }[];
  results: ChallengeResult[];
}

// Judge's phone screen: PIN in, pick a challenge, type one number per team,
// save provisional or publish. Designed for one thumb and bright sunlight.
export default function JudgePage() {
  const [pin, setPin] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function login(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    setBusy(true);
    const { ok, data } = await postJson<Session>("/api/judge", { pin });
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not sign in");
    setSession(data);
    if (data.challenges.length === 1) pick(data.challenges[0], data);
  }

  function pick(c: Challenge, s: Session = session!) {
    setChallenge(c);
    const existing = s.results.find((r) => r.challengeId === c.id);
    const v: Record<string, string> = {};
    for (const t of s.teams) {
      const e = existing?.entries.find((x) => x.teamId === t.id);
      v[t.id] = e ? String(e.raw) : "";
    }
    setValues(v);
    setMsg(null);
    setError(null);
  }

  async function save(finalise: boolean) {
    if (!challenge || !session) return;
    setBusy(true);
    setError(null);
    setMsg(null);
    const entries = Object.entries(values)
      .filter(([, v]) => v.trim() !== "")
      .map(([teamId, v]) => ({ teamId, raw: Number(v) }));
    const { ok, data } = await postJson<{ status: string; result: ChallengeResult }>("/api/scores", {
      pin,
      challengeId: challenge.id,
      entries,
      finalise,
    });
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not save");
    setChallenge({ ...challenge, status: data.status as Challenge["status"] });
    setSession({
      ...session,
      results: [...session.results.filter((r) => r.challengeId !== challenge.id), data.result],
      challenges: session.challenges.map((c) =>
        c.id === challenge.id ? { ...c, status: data.status as Challenge["status"] } : c,
      ),
    });
    setMsg(
      finalise
        ? "Published. The standings have updated."
        : "Saved as provisional. Everyone can see these results marked Provisional, but they score no points until you publish.",
    );
  }

  if (!session) {
    return (
      <main className="judge-page">
        <header className="page-header">
          <p className="eyebrow">For judges</p>
          <h1>Judge sign-in</h1>
          <p className="lead">
            Each challenge is judged by a local master from Al Dhafra: a head marshal, a palm-frond master and a Liwa cook. The organiser picks them and gives each one a PIN.
          </p>
        </header>
        <form className="sheet pin-form" onSubmit={login}>
          <p className="notice">
            Enter the PIN the organiser gave you. Demo PINs for the simulation: <strong>1111</strong> (head marshal, The Well Run), <strong>2222</strong> (palm-frond master, Raise the Arish), <strong>3333</strong> (head cook, Firepit Machboos).
          </p>
          <label className="field" htmlFor="judge-pin">
            PIN
            <input
              id="judge-pin"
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
              {busy ? "Checking…" : "Sign in"}
            </button>
          </div>
        </form>
      </main>
    );
  }

  const placeholder =
    challenge?.scoringMode === "time"
      ? "seconds"
      : challenge?.scoringMode === "points"
        ? "0–100"
        : "place 1–7";
  const hint =
    challenge?.scoringMode === "time"
      ? "Lower time wins. Enter total seconds, e.g. 154.3."
      : challenge?.scoringMode === "points"
        ? "Higher score wins. Enter the team's final score after penalties (0 to 100)."
        : "Enter the finishing place, 1 to 7.";

  return (
    <main className="judge-page">
      <header className="page-header">
        <p className="eyebrow">Judge · {session.judge.role}</p>
        <h1>{session.judge.name}</h1>
      </header>

      {session.challenges.length > 1 && (
        <div className="judge-tabs" role="group" aria-label="Assigned challenges">
          {session.challenges.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`btn small ${challenge?.id === c.id ? "" : "secondary"}`}
              onClick={() => pick(c)}
            >
              C{c.order} {c.title}
            </button>
          ))}
        </div>
      )}

      {challenge && (
        <section className="sheet judge-sheet" aria-label={`Score C${challenge.order} ${challenge.title}`}>
          <div className="judge-sheet-head">
            <div className="judge-sheet-title">
              <span className="step">C{challenge.order}</span>
              <h2>{challenge.title}</h2>
            </div>
            <span className={`badge ${challenge.status}`}>{STATUS_LABEL[challenge.status]}</span>
          </div>

          <div className="notice judge-hint">
            <span className="judge-unit">Unit: {challenge.unit}</span>
            <span>{hint} Ties share points. 1st place earns 7 points, 7th earns 1.</span>
          </div>

          <div className="judge-rows">
            {session.teams.map((t) => (
              <div className="judge-row" key={t.id}>
                <label className="judge-team-label" htmlFor={`score-${t.id}`}>
                  <TeamMascot emirate={t.emirate} size={30} />
                  <span>
                    <span className="emirate">{t.emirate}</span>
                    <small>{t.name}</small>
                  </span>
                </label>
                <input
                  id={`score-${t.id}`}
                  className="judge-score-input"
                  inputMode="decimal"
                  placeholder={placeholder}
                  value={values[t.id] ?? ""}
                  onChange={(e) => setValues({ ...values, [t.id]: e.target.value })}
                />
              </div>
            ))}
          </div>

          {error && <p className="error" role="alert">{error}</p>}
          {msg && <p className="success" role="status">{msg}</p>}

          <div className="send sticky judge-bar" role="group" aria-label="Save or publish scores">
            <button type="button" className="btn secondary" disabled={busy} onClick={() => save(false)}>
              Save provisional
            </button>
            <button type="button" className="btn" disabled={busy} onClick={() => save(true)}>
              Publish to standings
            </button>
          </div>

          <div className="judge-foot">
            <small>
              Published results can be corrected: change a number and publish again. The organiser can reopen a challenge.
            </small>
            <a className="go" href="/table" target="_blank" rel="noreferrer">
              Open the standings in a new tab <Arrow diagonal />
            </a>
          </div>
        </section>
      )}
    </main>
  );
}
