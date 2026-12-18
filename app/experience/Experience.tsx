"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { TeamMascot } from "@/components/EmirateIcon";
import FanPassCard from "@/components/FanPassCard";
import Standings from "@/components/Standings";
import { postJson } from "@/components/live";
import "@/components/fanpass.css";
import { SEASON } from "@/lib/content";
import { EMIRATES, type Challenge, type Emirate, type Standing } from "@/lib/types";
import type { FanPass } from "@/lib/fanpass";
import WellRunGame, { TARGET_L } from "./WellRunGame";

interface Cafe { id: string; name: string; town: string; offer: string; placeholder: boolean }
interface PlayResult {
  play: { seconds: number; drops: number; standings: Standing[]; entries: { teamId: string; rank: number; points: number; raw: number }[] };
  challenge: Challenge;
  cup: { emirate: Emirate; plays: number; best: number | null }[];
  totalPlays: number;
}

const STEPS = ["Pick a team", "Play", "Leaderboard", "Your treat", "Next episode"];

export default function Experience() {
  const [step, setStep] = useState(0);
  const [emirate, setEmirate] = useState<Emirate | null>(null);
  const [fanName, setFanName] = useState("");
  const [pass, setPass] = useState<FanPass | null>(null);
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [result, setResult] = useState<PlayResult | null>(null);
  const [shown, setShown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [round, setRound] = useState(0);

  async function start(ev: React.FormEvent) {
    ev.preventDefault();
    if (!emirate) return setError("Choose a team first.");
    setBusy(true);
    setError(null);
    const { ok, data } = await postJson<{ pass: FanPass; cafes: Cafe[] }>("/api/fan", { emirate, fanName });
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not make your fan pass");
    localStorage.setItem("dhafra7-fan-pass", data.pass.id);
    setPass(data.pass);
    setCafes(data.cafes);
    setStep(1);
  }

  const finish = useCallback(async (seconds: number, drops: number) => {
    if (!pass) return;
    setBusy(true);
    const { ok, data } = await postJson<PlayResult>("/api/experience", { passCode: pass.id, seconds, drops });
    setBusy(false);
    if (!ok) { setError(data.error ?? "Could not score your run"); return; }
    setResult(data);
    setShown(0);
    setStep(2);
  }, [pass]);

  // Keep the current step in view, mainly for phones.
  useEffect(() => {
    if (step > 0) document.querySelector(".xp-steps")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  // Results arrive one team at a time, slowest first, like a live results show.
  useEffect(() => {
    if (step !== 2 || !result || shown >= 7) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 500 : 420);
    return () => clearTimeout(t);
  }, [step, result, shown]);

  const next = SEASON[1];
  const mine = result && pass ? result.play.standings.find((s) => s.emirate === pass.emirate) : null;
  const revealed = result
    ? [...result.play.standings].reverse().slice(0, shown).reverse()
    : [];

  return (
    <>
      <header className="page-header xp-head">
        <p className="eyebrow">Simulated episode</p>
        <h1>Experience the Championship</h1>
        <p className="lead">Pick a team. Play a challenge. Watch the leaderboard. Get a treat.</p>
      </header>

      <p className="banner xp-banner">
        <span className="tag">Simulation</span>
        <span>This is a game version of a real challenge. The rival teams are simulated. Your score never changes the official leaderboard.</span>
      </p>

      <ol className="xp-steps" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s} data-state={i < step ? "done" : i === step ? "now" : undefined} aria-current={i === step ? "step" : undefined}>
            <span className="xp-num">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>

      {error && <p className="error" role="alert">{error}</p>}

      {step === 0 && (
        <form className="sheet xp-sheet" onSubmit={start}>
          <h2>Which emirate do you support?</h2>
          <p className="muted">You play for them. This also makes your free fan pass.</p>
          <div className="fan-teams xp-teams" role="radiogroup" aria-label="Emirate team">
            {EMIRATES.map((e) => (
              <label key={e} className="fan-team">
                <input type="radio" name="emirate" value={e} checked={emirate === e} onChange={() => setEmirate(e)} />
                <TeamMascot emirate={e} size={34} />
                <span>{e}</span>
              </label>
            ))}
          </div>
          <label className="field xp-name" htmlFor="xp-name">
            First name (optional)
            <input id="xp-name" value={fanName} maxLength={20} autoComplete="given-name" onChange={(e) => setFanName(e.target.value)} />
          </label>
          <div className="send">
            <span className="muted">Next: The Well Run, about 45 seconds.</span>
            <button type="submit" className="btn" disabled={busy}>{busy ? "Starting…" : <>Play for my team <Arrow /></>}</button>
          </div>
        </form>
      )}

      {step === 1 && pass && (
        <section className="sheet xp-sheet" aria-labelledby="play-title">
          <div className="xp-play-head">
            <div>
              <h2 id="play-title">The Well Run</h2>
              <p className="muted">Fill the tank to {TARGET_L} litres, as fast as you can. You play for Team {pass.emirate}.</p>
            </div>
            <TeamMascot emirate={pass.emirate} size={44} />
          </div>
          <WellRunGame key={round} onFinish={finish} />
          {busy && <p className="muted">Scoring your run…</p>}
        </section>
      )}

      {step === 2 && result && pass && (
        <section className="xp-results" aria-labelledby="board-title">
          <div className="sheet xp-score">
            <p className="eyebrow">Your result</p>
            <p className="xp-big">{result.play.seconds.toFixed(1)}s</p>
            {shown >= 7 && mine ? (
              <p className="xp-place">
                Team {pass.emirate} finished <strong>{ordinal(mine.position)}</strong> and scores <strong>{mine.points} points</strong>.
              </p>
            ) : (
              <p className="xp-place muted">Results are coming in…</p>
            )}
            <p className="muted xp-small">
              {result.play.drops > 0 ? `${result.play.drops} dropped can${result.play.drops > 1 ? "s" : ""}, 5 seconds each. ` : "No dropped cans. "}
              1st place gets 7 points. 7th gets 1. The same scoring code runs the real judges&apos; screen.
            </p>
            <div className="send">
              <button type="button" className="btn secondary" onClick={() => { setRound((r) => r + 1); setStep(1); }}>Play again</button>
              <button type="button" className="btn" disabled={shown < 7} onClick={() => setStep(3)}>Get my treat <Arrow /></button>
            </div>
          </div>
          <div className="table-board-sheet xp-board">
            <h2 id="board-title">Episode leaderboard</h2>
            <div className="table-wrap">
              <Standings standings={revealed.length ? revealed : []} challenges={[result.challenge]} />
            </div>
            <h3 className="xp-cup-title">Fans&apos; cup: best game time by emirate</h3>
            <p className="muted xp-small">Real plays by visitors to this page. {result.totalPlays} so far.</p>
            <ul className="xp-cup">
              {result.cup.map((c) => (
                <li key={c.emirate} data-mine={c.emirate === pass.emirate ? "true" : undefined}>
                  <TeamMascot emirate={c.emirate} size={22} />
                  <span>{c.emirate}</span>
                  <span className="num">{c.best != null ? `${c.best.toFixed(1)}s` : "–"}</span>
                  <small className="num">{c.plays} play{c.plays === 1 ? "" : "s"}</small>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {step === 3 && pass && (
        <section className="xp-treat" aria-labelledby="treat-title">
          <FanPassCard pass={pass} />
          <div>
            <h2 id="treat-title">Your free fan pass</h2>
            <p>Show it at a partner cafe in Al Dhafra. Staff scan the code and give the offer.</p>
            <ul className="xp-offers">
              {cafes.map((c) => (
                <li key={c.id}>
                  <strong>{c.name}</strong> <small className="muted">{c.town}</small>
                  <span>{c.offer}</span>
                </li>
              ))}
            </ul>
            {cafes.some((c) => c.placeholder) && <p className="notice">Test listings. Real cafe names appear once each cafe approves its listing.</p>}
            <div className="send">
              <Link className="link-btn" href={`/fan?code=${pass.id}`}>Open my full pass</Link>
              <button type="button" className="btn" onClick={() => setStep(4)}>What&apos;s next <Arrow /></button>
            </div>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="on-dark xp-next" aria-labelledby="next-title">
          <p className="eyebrow">Next episode · {next.month}</p>
          <h2 id="next-title">{next.festival}</h2>
          <p className="xp-next-place">{next.place}</p>
          <p>{next.note} The seven teams meet again. Your pass still works.</p>
          <p className="xp-small">{next.when}. Proposed date. {next.festivalWindow}.</p>
          <div className="xp-next-links">
            <Link className="btn light" href="/season">See the full season <Arrow /></Link>
            <Link className="btn" href="/join">Apply to compete <Arrow /></Link>
            <button type="button" className="link-btn" onClick={() => { setRound((r) => r + 1); setStep(1); }}>Play again</button>
          </div>
        </section>
      )}
    </>
  );
}

function ordinal(n: number) {
  return `${n}${["st", "nd", "rd"][((n + 90) % 100 - 10) % 10 - 1] ?? "th"}`;
}
