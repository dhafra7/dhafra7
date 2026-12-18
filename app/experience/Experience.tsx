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
import PearlDiveGame, { DIVE_SECONDS } from "./PearlDiveGame";

interface Cafe { id: string; name: string; town: string; offer: string; placeholder: boolean }
interface Play { id: string; episode: 1 | 2; score: number; misses: number; standings: Standing[] }
interface PlayResult {
  play: Play;
  challenges: Challenge[];
  cup: { emirate: Emirate; plays: number; best: number | null }[];
  totalPlays: number;
}

const STEPS = ["Pick a team", "Episode 1: Liwa", "Liwa results", "Episode 2: Dalma", "Season table", "What's next"];
const isDalma = (c: Cafe) => /dalma/i.test(c.town);
const LIWA = SEASON[0];
const DALMA = SEASON.find((r) => /dalma/i.test(r.place)) ?? SEASON[4];

export default function Experience() {
  const [step, setStep] = useState(0);
  const [emirate, setEmirate] = useState<Emirate | null>(null);
  const [fanName, setFanName] = useState("");
  const [pass, setPass] = useState<FanPass | null>(null);
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [ep1, setEp1] = useState<PlayResult | null>(null);
  const [ep2, setEp2] = useState<PlayResult | null>(null);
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

  const finishEp1 = useCallback(async (seconds: number, drops: number) => {
    if (!pass) return;
    setBusy(true);
    const { ok, data } = await postJson<PlayResult>("/api/experience", { passCode: pass.id, episode: 1, seconds, drops });
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not score your run");
    setEp1(data);
    setEp2(null);
    setShown(0);
    setStep(2);
  }, [pass]);

  const finishEp2 = useCallback(async (oysters: number, blackouts: number) => {
    if (!pass || !ep1) return;
    setBusy(true);
    const { ok, data } = await postJson<PlayResult>("/api/experience", { passCode: pass.id, episode: 2, oysters, blackouts, prevPlayId: ep1.play.id });
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not score your dive");
    setEp2(data);
    setShown(0);
    setStep(4);
  }, [pass, ep1]);

  useEffect(() => {
    if (step > 0) document.querySelector(".xp-steps")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  // Results arrive one team at a time, last place first, like a live results show.
  useEffect(() => {
    if ((step !== 2 && step !== 4) || shown >= 7) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 500 : 380);
    return () => clearTimeout(t);
  }, [step, shown]);

  const current = step === 4 ? ep2 : ep1;
  const revealed = current ? [...current.play.standings].reverse().slice(0, shown).reverse() : [];
  const mine = (r: PlayResult | null) => (r && pass ? r.play.standings.find((s) => s.emirate === pass.emirate) : undefined);
  const me1 = mine(ep1), me2 = mine(ep2);
  const done = shown >= 7;

  return (
    <>
      <header className="page-header xp-head">
        <p className="eyebrow">Simulated season · 2 episodes</p>
        <h1>Experience the Championship</h1>
        <p className="lead">Pick a team. Play at Liwa. Travel to Dalma. Watch your points carry over.</p>
      </header>

      <p className="banner xp-banner">
        <span className="tag">Simulation</span>
        <span>These are game versions of real challenges. The rival teams are simulated. Your score never changes the official leaderboard.</span>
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
          <p className="muted">You play for them in both episodes. This also makes your free fan pass.</p>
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
            <span className="muted">Two short games, about 2 minutes in all.</span>
            <button type="submit" className="btn" disabled={busy}>{busy ? "Starting…" : <>Play for my team <Arrow /></>}</button>
          </div>
        </form>
      )}

      {step === 1 && pass && (
        <section className="sheet xp-sheet" aria-labelledby="play-title">
          <div className="xp-play-head">
            <div>
              <p className="xp-ep">Episode 1 · {LIWA.festival}, {LIWA.place}</p>
              <h2 id="play-title">The Well Run</h2>
              <p className="muted">Fill the tank to {TARGET_L} litres, as fast as you can. You play for Team {pass.emirate}.</p>
            </div>
            <TeamMascot emirate={pass.emirate} size={44} />
          </div>
          <WellRunGame key={`w${round}`} onFinish={finishEp1} />
          {busy && <p className="muted">Scoring your run…</p>}
        </section>
      )}

      {(step === 2 || step === 4) && current && pass && (
        <section className="xp-results" aria-labelledby="board-title">
          <div className="sheet xp-score">
            <p className="eyebrow">{step === 2 ? "Episode 1 · Liwa" : "Episode 2 · Dalma Island"}</p>
            <p className="xp-big">{step === 2 ? `${current.play.score.toFixed(1)}s` : <>{current.play.score} <small>oysters</small></>}</p>
            {done ? (
              step === 2 && me1 ? (
                <p className="xp-place">Team {pass.emirate} finished <strong>{ordinal(me1.position)}</strong> at Liwa and scores <strong>{me1.points} points</strong>.</p>
              ) : me2 && me1 ? (
                <p className="xp-place">
                  Team {pass.emirate} scores <strong>{me2.perChallenge.ep2} points</strong> at Dalma. Season total: <strong>{me2.points}</strong>.
                  {" "}{moveLine(me1.position, me2.position)}
                </p>
              ) : null
            ) : (
              <p className="xp-place muted">Results are coming in…</p>
            )}
            <p className="muted xp-small">
              {step === 2
                ? (current.play.misses > 0 ? `${current.play.misses} dropped can${current.play.misses > 1 ? "s" : ""}, 5 seconds each. ` : "No dropped cans. ")
                : (current.play.misses > 0 ? `Out of breath ${current.play.misses} time${current.play.misses > 1 ? "s" : ""}. ` : "Never ran out of breath. ")}
              1st place gets 7 points. 7th gets 1. The same scoring code runs the real judges&apos; screen.
            </p>
            <Offers cafes={cafes.filter((c) => (step === 2 ? !isDalma(c) : isDalma(c)))} title={step === 2 ? "Liwa partner offers" : "Dalma partner offers"} />
            <div className="send">
              <button type="button" className="btn secondary" onClick={() => { setRound((r) => r + 1); setStep(step === 2 ? 1 : 3); }}>Play again</button>
              <button type="button" className="btn" disabled={!done} onClick={() => setStep(step + 1)}>
                {step === 2 ? "Travel to Dalma" : "See your pass"} <Arrow />
              </button>
            </div>
          </div>
          <div className="table-board-sheet xp-board">
            <h2 id="board-title">{step === 2 ? "Leaderboard after Liwa" : "Season table after 2 episodes"}</h2>
            <div className="table-wrap">
              <Standings standings={revealed} challenges={current.challenges} />
            </div>
            <p className="muted xp-small">
              {step === 2 ? "C1 = The Well Run at Liwa." : "C1 = The Well Run at Liwa. C2 = Pearl Dive at Dalma. Points add up across the season. Level on points: more 1st places wins, then more 2nd places."}
            </p>
            <h3 className="xp-cup-title">{step === 2 ? "Fans' cup: best Well Run time" : "Fans' cup: most oysters in one dive game"}</h3>
            <p className="muted xp-small">Real plays by visitors to this page, by emirate.</p>
            <ul className="xp-cup">
              {current.cup.map((c) => (
                <li key={c.emirate} data-mine={c.emirate === pass.emirate ? "true" : undefined}>
                  <TeamMascot emirate={c.emirate} size={22} />
                  <span>{c.emirate}</span>
                  <span className="num">{c.best != null ? (step === 2 ? `${c.best.toFixed(1)}s` : `${c.best}`) : "–"}</span>
                  <small className="num">{c.plays} play{c.plays === 1 ? "" : "s"}</small>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {step === 3 && pass && ep1 && (
        <section className="sheet xp-sheet" aria-labelledby="dive-title">
          <div className="xp-travel">
            <div>
              <p className="xp-ep">The championship continues</p>
              <p className="xp-travel-line">
                <strong>Liwa</strong> <span aria-hidden="true">→</span> <strong>Dalma Island</strong>
              </p>
              <p className="muted">
                Team {pass.emirate} is {ordinal(me1?.position ?? 0)} with {me1?.points ?? 0} points. Your points carry over. You keep your team and your pass.
              </p>
            </div>
            <TeamMascot emirate={pass.emirate} size={44} />
          </div>
          <div className="xp-play-head">
            <div>
              <p className="xp-ep">Episode 2 · {DALMA.festival}, {DALMA.place}</p>
              <h2 id="dive-title">Pearl Dive</h2>
              <p className="muted">Dalma was a pearl-diving island. Land as many oysters as you can in {DIVE_SECONDS} seconds.</p>
            </div>
          </div>
          <PearlDiveGame key={`p${round}`} onFinish={finishEp2} />
          <p className="muted xp-small">In the real season, Dalma is {DALMA.round} ({DALMA.month}). The simulation jumps ahead to show how points carry over.</p>
          {busy && <p className="muted">Scoring your dive…</p>}
        </section>
      )}

      {step === 5 && pass && (
        <>
          <section className="xp-treat" aria-labelledby="treat-title">
            <FanPassCard pass={pass} />
            <div>
              <h2 id="treat-title">One pass, all season</h2>
              <p>Your fan pass works at every partner along the season. Show it at Liwa, at Dalma and beyond. Staff scan the code and give their offer.</p>
              <Offers cafes={cafes} title="All partner offers" />
              {cafes.some((c) => c.placeholder) && <p className="notice">Test listings. Real names appear once each business approves its listing.</p>}
              <Link className="link-btn" href={`/fan?code=${pass.id}`}>Open my full pass</Link>
            </div>
          </section>
          <section className="on-dark xp-next" aria-labelledby="next-title">
            <p className="eyebrow">The proposed season</p>
            <h2 id="next-title">Seven teams. Seven stops. One table.</h2>
            <ol className="xp-season">
              {SEASON.map((r) => (
                <li key={r.round} data-played={r === LIWA || r === DALMA ? "true" : undefined}>
                  <small>{r.round} · {r.month}</small>
                  <strong>{r.place}</strong>
                  <span>{r.festival}</span>
                </li>
              ))}
            </ol>
            <p className="xp-small">Highlighted: the two stops you just played. All dates are proposed.</p>
            <div className="xp-next-links">
              <Link className="btn light" href="/season">See the full season <Arrow /></Link>
              <Link className="btn" href="/join">Apply to compete <Arrow /></Link>
              <button type="button" className="link-btn" onClick={() => { setRound((r) => r + 1); setStep(1); }}>Play again</button>
            </div>
          </section>
        </>
      )}
    </>
  );
}

function Offers({ cafes, title }: { cafes: Cafe[]; title: string }) {
  if (!cafes.length) return null;
  return (
    <div className="xp-offers-block">
      <h3>{title}</h3>
      <ul className="xp-offers">
        {cafes.map((c) => (
          <li key={c.id}>
            <strong>{c.name}</strong> <small className="muted">{c.town}</small>
            <span>{c.offer}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function moveLine(before: number, after: number) {
  if (after < before) return `Up from ${ordinal(before)} to ${ordinal(after)}.`;
  if (after > before) return `Down from ${ordinal(before)} to ${ordinal(after)}.`;
  return `Still ${ordinal(after)}.`;
}

function ordinal(n: number) {
  return `${n}${["st", "nd", "rd"][((n + 90) % 100 - 10) % 10 - 1] ?? "th"}`;
}
