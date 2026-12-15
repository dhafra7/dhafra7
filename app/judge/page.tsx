"use client";
import { useState } from "react";
import { postJson } from "@/components/live";
import type { Challenge, ChallengeResult, Emirate } from "@/lib/types";
import EmirateIcon from "@/components/EmirateIcon";
import { STATUS_LABEL } from "@/components/status";

interface Session {
  judge: { id: string; name: string; role: string };
  challenges: Challenge[];
  teams: { id: string; emirate: Emirate; name: string }[];
  results: ChallengeResult[];
}

// Judge's phone screen: PIN in, pick a challenge, type one number per team,
// save provisional or publish. Designed for one thumb and bad sunlight.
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
    setError(null); setBusy(true);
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
  }

  async function save(finalise: boolean) {
    if (!challenge || !session) return;
    setBusy(true); setError(null); setMsg(null);
    const entries = Object.entries(values).filter(([, v]) => v.trim() !== "").map(([teamId, v]) => ({ teamId, raw: Number(v) }));
    const { ok, data } = await postJson<{ status: string; result: ChallengeResult }>("/api/scores", { pin, challengeId: challenge.id, entries, finalise });
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not save");
    setChallenge({ ...challenge, status: data.status as Challenge["status"] });
    setSession({ ...session, results: [...session.results.filter((r) => r.challengeId !== challenge.id), data.result], challenges: session.challenges.map((c) => (c.id === challenge.id ? { ...c, status: data.status as Challenge["status"] } : c)) });
    setMsg(finalise ? "Published. The standings have updated." : "Saved as provisional. Everyone can see these results marked Provisional, but they score no points until you publish.");
  }

  if (!session) {
    return (
      <main>
        <p className="eyebrow">For judges</p>
        <h1>Judge sign-in</h1>
        <p className="lead">Each challenge is judged by a local master from Al Dhafra: a head marshal, a palm-frond master and a Liwa cook. The organiser picks them and gives each one a PIN.</p>
        <form className="card" onSubmit={login}>
          <p>Enter the PIN the organiser gave you. Demo PINs for the simulation: 1111 (head marshal, The Well Run), 2222 (palm-frond master, Raise the Arish), 3333 (head cook, Firepit Machboos).</p>
          <label>PIN</label>
          <input inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus />
          {error && <p className="error">{error}</p>}
          <p><button className="btn" disabled={busy}>{busy ? "Checking…" : "Sign in"}</button></p>
        </form>
      </main>
    );
  }

  const placeholder = challenge?.scoringMode === "time" ? "seconds" : challenge?.scoringMode === "points" ? "0–100" : "place 1–7";
  const hint = challenge?.scoringMode === "time" ? "Lower time wins. Enter total seconds, e.g. 154.3." : challenge?.scoringMode === "points" ? "Higher score wins. Enter the team's final score after penalties (0 to 100)." : "Enter the finishing place, 1 to 7.";

  return (
    <main>
      <p className="eyebrow">Judge</p>
      <h1>{session.judge.name}</h1>
      <p className="muted">{session.judge.role}</p>
      {session.challenges.length > 1 && (
        <div className="row">
          {session.challenges.map((c) => (
            <button key={c.id} className={`btn small ${challenge?.id === c.id ? "" : "secondary"}`} onClick={() => pick(c)}>C{c.order} {c.title}</button>
          ))}
        </div>
      )}
      {challenge && (
        <div className="card">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h2 style={{ margin: 0 }}>C{challenge.order}. {challenge.title}</h2>
            <span className={`pill ${challenge.status}`}>{STATUS_LABEL[challenge.status]}</span>
          </div>
          <p><small>{hint} Ties share points. 1st place earns 7 points, 7th earns 1.</small></p>
          {session.teams.map((t) => (
            <div className="score-row" key={t.id}>
              <div className="team-line"><EmirateIcon emirate={t.emirate} /><div><span className="emirate">{t.emirate}</span><br /><small>{t.name}</small></div></div>
              <input inputMode="decimal" placeholder={placeholder} value={values[t.id] ?? ""} onChange={(e) => setValues({ ...values, [t.id]: e.target.value })} />
            </div>
          ))}
          {error && <p className="error">{error}</p>}
          {msg && <p className="success">{msg}</p>}
          <p className="row">
            <button className="btn secondary" disabled={busy} onClick={() => save(false)}>Save provisional</button>
            <button className="btn" disabled={busy} onClick={() => save(true)}>Publish to standings</button>
          </p>
          <p><small>Published results can be corrected: change a number and publish again. The organiser can reopen a challenge.</small></p>
          <p><a href="/table" target="_blank">Open the standings in a new tab</a> to watch them change.</p>
        </div>
      )}
    </main>
  );
}
