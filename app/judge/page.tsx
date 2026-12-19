"use client";
import { useEffect, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import { TeamMascot } from "@/components/EmirateIcon";
import { useT } from "@/components/LangProvider";
import { postJson } from "@/components/live";
import { emirateName, teamName } from "@/lib/i18n";
import { STATUS_LABEL } from "@/components/status";
import { digitsText } from "@/lib/text";
import type { Challenge, ChallengeResult, Emirate } from "@/lib/types";
import "./judge.css";

interface Session {
  judge: { id: string; name: string; role: string };
  challenges: Challenge[];
  teams: { id: string; emirate: Emirate; name: string }[];
  results: ChallengeResult[];
}

// The signed-in judge and the numbers typed so far, kept for this browser session so a reload loses nothing.
const KEEP = "dhafra7-judge";
interface Kept { pin: string; challengeId?: string; values?: Record<string, string> }

// The message shown in the bottom bar after a save. It stays mounted while closed so it can animate out;
// a new id gives each message a fresh element, so screen readers announce it even when the text repeats.
interface Note { id: number; kind: "success" | "error"; text: string; open: boolean }
const NOTE_MS = 6000;

// A time is kept as typed, minutes and seconds around a colon, so a reload restores exactly what the judge saw.
function rawSecondsAsTime(raw: number) {
  let min = Math.floor(raw / 60);
  let sec = Math.round((raw - min * 60) * 100) / 100;
  if (sec >= 60) { min += 1; sec = 0; }
  return `${min}:${sec}`;
}

// The test round's three judge PINs, shown on the sign-in screen so a visitor signs in with one tap.
const TEST_PINS = [["1111", "The Well Run"], ["2222", "Raise the Arish"], ["3333", "Firepit Machboos"]];

// Judge's phone screen: PIN in, pick a challenge, type one number per team,
// save a draft or publish. Designed for one thumb and bright sunlight.
export default function JudgePage() {
  const [pin, setPin] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const pinInput = useRef<HTMLInputElement>(null);
  const t = useT();

  // Sign back in after a reload, or keep digits typed before the page finished loading.
  useEffect(() => {
    let kept: Kept | null = null;
    try { kept = JSON.parse(sessionStorage.getItem(KEEP) ?? "null"); } catch {}
    if (kept?.pin) {
      setPin(kept.pin);
      setRestoring(true);
      signIn(kept.pin, kept).finally(() => setRestoring(false));
    } else if (pinInput.current?.value) {
      setPin(pinInput.current.value);
    }
  }, []);

  useEffect(() => {
    if (note?.kind !== "success" || !note.open) return;
    const t = setTimeout(() => setNote({ ...note, open: false }), NOTE_MS);
    return () => clearTimeout(t);
  }, [note]);

  useEffect(() => {
    if (!session) return;
    try { sessionStorage.setItem(KEEP, JSON.stringify({ pin, challengeId: challenge?.id, values } satisfies Kept)); } catch {}
  }, [session, pin, challenge, values]);

  async function signIn(p: string, kept?: Kept) {
    setError(null);
    setBusy(true);
    const { ok, data } = await postJson<Session>("/api/judge", { pin: p });
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not sign in");
    setSession(data);
    const c = data.challenges.find((x) => x.id === kept?.challengeId) ?? (data.challenges.length === 1 ? data.challenges[0] : null);
    if (c) pick(c, data, c.id === kept?.challengeId ? kept.values : undefined);
  }

  function login(ev: React.FormEvent) {
    ev.preventDefault();
    signIn(pin);
  }

  function signOut() {
    try { sessionStorage.removeItem(KEEP); } catch {}
    setSession(null);
    setChallenge(null);
    setValues({});
    setPin("");
    setNote(null);
    setError(null);
  }

  function pick(c: Challenge, s: Session = session!, typed?: Record<string, string>) {
    setChallenge(c);
    const existing = s.results.find((r) => r.challengeId === c.id);
    const v: Record<string, string> = {};
    for (const t of s.teams) {
      const e = existing?.entries.find((x) => x.teamId === t.id);
      v[t.id] = e ? (c.scoringMode === "time" ? rawSecondsAsTime(e.raw) : String(e.raw)) : "";
    }
    setValues({ ...v, ...typed });
    setNote(null);
    setError(null);
  }

  function show(kind: Note["kind"], text: string) {
    setNote((n) => ({ id: (n?.id ?? 0) + 1, kind, text, open: true }));
  }

  async function save(finalise: boolean) {
    if (!challenge || !session) return;
    setBusy(true);
    setNote((n) => n && { ...n, open: false });
    const entries: { teamId: string; raw: string }[] = [];
    let badSeconds: string | null = null;
    for (const [teamId, v] of Object.entries(values)) {
      if (challenge.scoringMode !== "time") {
        if (v.trim() !== "") entries.push({ teamId, raw: v.trim() });
        continue;
      }
      const [m = "", sec = ""] = v.split(":");
      const mins = digitsText(m, 20);
      const secs = digitsText(sec, 20);
      if (mins === "" && secs === "") continue;
      const minsValid = mins === "" || Number.isFinite(Number(mins));
      const secsValid = secs === "" || Number.isFinite(Number(secs));
      if (!minsValid || !secsValid) {
        entries.push({ teamId, raw: `${mins}:${secs}` });
        continue;
      }
      if (secs !== "" && Number(secs) >= 60) {
        badSeconds = session.teams.find((t) => t.id === teamId)?.emirate ?? "A team";
        break;
      }
      entries.push({ teamId, raw: String((mins === "" ? 0 : Number(mins)) * 60 + (secs === "" ? 0 : Number(secs))) });
    }
    if (badSeconds) {
      setBusy(false);
      return show("error", `${badSeconds}: seconds must be 0 to 59`);
    }
    const { ok, data } = await postJson<{ status: string; result: ChallengeResult }>("/api/scores", {
      pin,
      challengeId: challenge.id,
      entries,
      finalise,
    });
    setBusy(false);
    if (!ok) return show("error", data.error ?? "Could not save");
    setChallenge({ ...challenge, status: data.status as Challenge["status"] });
    setSession({
      ...session,
      results: [...session.results.filter((r) => r.challengeId !== challenge.id), data.result],
      challenges: session.challenges.map((c) =>
        c.id === challenge.id ? { ...c, status: data.status as Challenge["status"] } : c,
      ),
    });
    show(
      "success",
      finalise
        ? "Published. The leaderboard has updated."
        : "Draft saved. Nobody else sees it yet. Press Publish to leaderboard when you are sure.",
    );
  }

  if (!session && restoring) {
    return (
      <main className="judge-page">
        <p className="muted" role="status">{t("Signing you back in…")}</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="judge-page">
        <header className="page-header">
          <p className="eyebrow">{t("For judges")}</p>
          <h1>{t("Judge sign-in")}</h1>
          <p className="lead">
            {t("The organiser gives each judge a PIN.")}
          </p>
        </header>
        <div className="sheet pin-form">
          <div className="pin-tests" role="group" aria-labelledby="pin-tests-title">
            <h2 id="pin-tests-title" className="label">{t("Test round")}</h2>
            {TEST_PINS.map(([p, title]) => (
              <button type="button" key={p} disabled={busy} onClick={() => { setPin(p); signIn(p); }}>
                <span>{t(title)}</span><code>{t("PIN {pin}", { pin: p })}</code><Arrow />
              </button>
            ))}
          </div>
          <form onSubmit={login}>
            <label className="field" htmlFor="judge-pin">
              {t("Or enter your PIN")}
              <input
                id="judge-pin"
                ref={pinInput}
                className="pin-input"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                aria-invalid={error ? "true" : undefined}
              />
            </label>
            {error && <p className="error" role="alert">{t(error)}</p>}
            <div className="send">
              <button type="submit" className="btn" disabled={busy}>
                {t(busy ? "Checking…" : "Sign in")}
              </button>
            </div>
          </form>
        </div>
      </main>
    );
  }

  const placeholder = t(challenge?.scoringMode === "points" ? "0–100" : "place 1–7");
  const hint = t(
    challenge?.scoringMode === "time"
      ? "Fastest wins. Type each team's time in minutes and seconds, for example 2 min 34 sec."
      : challenge?.scoringMode === "points"
        ? "Highest wins. Type the final score (0 to 100)."
        : "Type the place, 1 to 7.");

  return (
    <main className="judge-page">
      <header className="page-header">
        <p className="eyebrow">{t("Judge, {role}", { role: t(session.judge.role) })}</p>
        <h1>{t(session.judge.name)}</h1>
        <button type="button" className="link-btn" onClick={signOut}>{t("Sign out")}</button>
      </header>

      {session.challenges.length > 1 && (
        <div className="judge-tabs" role="group" aria-label={t("Assigned challenges")}>
          {session.challenges.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`btn small ${challenge?.id === c.id ? "" : "secondary"}`}
              onClick={() => pick(c)}
            >
              C{c.order} {t(c.title)}
            </button>
          ))}
        </div>
      )}

      {challenge && (
        <section className="sheet judge-sheet" aria-label={t("Score C{n} {challenge}", { n: challenge.order, challenge: t(challenge.title) })}>
          <div className="judge-sheet-head">
            <div className="judge-sheet-title">
              <span className="step">C{challenge.order}</span>
              <h2>{t(challenge.title)}</h2>
            </div>
            <span className={`badge ${challenge.status}`}>{t(challenge.status === "live" ? "Draft" : STATUS_LABEL[challenge.status])}</span>
          </div>

          <div className="notice judge-hint">
            <span className="judge-unit">{t("Unit: {unit}", { unit: t(challenge.unit) })}</span>
            <span>{hint} {t("Same result = same points.")}</span>
          </div>

          <div className="judge-rows">
            {session.teams.map((team) => (
              <div className="judge-row" key={team.id}>
                <label className="judge-team-label" htmlFor={`score-${team.id}`}>
                  <TeamMascot emirate={team.emirate} size={30} />
                  <span>
                    <span className="emirate">{emirateName(team.emirate, t.lang)}</span>
                    <small>{teamName(team.name, t.lang)}</small>
                  </span>
                </label>
                {challenge.scoringMode === "time" ? (() => {
                  const [mins = "", secs = ""] = (values[team.id] ?? "").split(":");
                  const setPart = (part: "min" | "sec", x: string) => {
                    setValues({ ...values, [team.id]: part === "min" ? `${x}:${secs}` : `${mins}:${x}` });
                    if (note?.kind === "success" && note.open) setNote({ ...note, open: false });
                  };
                  return (
                    <span className="judge-time-inputs" dir="ltr">
                      <input
                        id={`score-${team.id}`}
                        className="judge-score-input"
                        inputMode="numeric"
                        placeholder={t("min")}
                        aria-label={t("{emirate} minutes", { emirate: emirateName(team.emirate, t.lang) })}
                        value={mins}
                        onChange={(e) => setPart("min", e.target.value)}
                      />
                      <span aria-hidden="true">:</span>
                      <input
                        className="judge-score-input"
                        inputMode="decimal"
                        placeholder={t("sec")}
                        aria-label={t("{emirate} seconds", { emirate: emirateName(team.emirate, t.lang) })}
                        value={secs}
                        onChange={(e) => setPart("sec", e.target.value)}
                      />
                    </span>
                  );
                })() : (
                  <input
                    id={`score-${team.id}`}
                    className="judge-score-input"
                    inputMode="decimal"
                    placeholder={placeholder}
                    value={values[team.id] ?? ""}
                    onChange={(e) => {
                      setValues({ ...values, [team.id]: e.target.value });
                      if (note?.kind === "success" && note.open) setNote({ ...note, open: false });
                    }}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Both buttons stay mounted so publishing can animate the bar from two buttons to one. */}
          <div
            className={`send sticky judge-bar${challenge.status === "final" ? " is-final" : ""}`}
            role="group"
            aria-label={t("Save or publish scores")}
          >
            <div className="judge-note" data-open={note?.open || undefined}>
              <div className="judge-note-body">
                <div role="status">{note?.kind === "success" && <p key={note.id} className="success">{t(note.text)}</p>}</div>
                <div role="alert">{note?.kind === "error" && <p key={note.id} className="error">{t(note.text)}</p>}</div>
              </div>
            </div>
            <button
              type="button"
              className="btn secondary judge-draft"
              disabled={busy}
              inert={challenge.status === "final"}
              onClick={() => save(false)}
            >
              {t("Save draft")}
            </button>
            <button type="button" className="btn judge-publish" disabled={busy} onClick={() => save(true)}>
              <span className="judge-publish-label">{t("Publish to leaderboard")}</span>
              <span className="judge-publish-label">{t("Publish changes")}</span>
            </button>
          </div>

          <div className="judge-foot">
            <small>
              {t("Made a mistake? Change the number and publish again.")}
            </small>
            <a className="go" href="/table" target="_blank" rel="noreferrer">
              {t("Open the leaderboard in a new tab")} <Arrow diagonal />
            </a>
          </div>
        </section>
      )}
    </main>
  );
}
