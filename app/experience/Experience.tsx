"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { TeamMascot } from "@/components/EmirateIcon";
import FanPassCard from "@/components/FanPassCard";
import Standings from "@/components/Standings";
import { postJson } from "@/components/live";
import "@/components/fanpass.css";
import { SEASON } from "@/lib/content";
import { LOCAL_PAY, LOCAL_PAY_TOTAL, SHIFT_PAY_AED, SHIFT_HOURS, CREW_RATE_AED } from "@/lib/impact";
import { OWN_TEAM_BONUS, PICK_POINTS, SIM_EPISODES, type SimEvent } from "@/lib/simseason";
import { EMIRATES, type Challenge, type ChallengeResult, type Emirate, type Standing } from "@/lib/types";
import type { FanPass } from "@/lib/fanpass";
import LiveBroadcast from "./LiveBroadcast";

interface Cafe { id: string; name: string; town: string; offer: string; placeholder: boolean }
interface Prediction {
  id: string; episode: 1 | 2; picks: Record<string, Emirate>; results: ChallengeResult[]; events: SimEvent[];
  standings: Standing[]; pickPoints: number; seasonPickPoints: number;
}
interface Played {
  prediction: Prediction;
  teams: { id: string; emirate: Emirate; name: string }[];
  challenges: Challenge[];
  league: { emirate: Emirate; fans: number; points: number }[];
  totalFans: number;
}

const PHASES = ["Predict", "Watch", "Results"];
const isDalma = (c: Cafe) => /dalma/i.test(c.town);
const DALMA = SEASON.find((r) => /dalma/i.test(r.place)) ?? SEASON[4];
const ORD = (n: number) => `${n}${["st", "nd", "rd"][((n + 90) % 100 - 10) % 10 - 1] ?? "th"}`;

export default function Experience() {
  const [step, setStep] = useState(0);
  const [emirate, setEmirate] = useState<Emirate | null>(null);
  const [fanName, setFanName] = useState("");
  const [pass, setPass] = useState<FanPass | null>(null);
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [picks, setPicks] = useState<Record<string, Emirate>>({});
  const [ep1, setEp1] = useState<Played | null>(null);
  const [ep2, setEp2] = useState<Played | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (step > 0) document.querySelector(".xp-route")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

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
    setPicks({});
    setStep(1);
  }

  async function lock(episode: 1 | 2) {
    if (!pass) return;
    const ep = SIM_EPISODES[episode - 1];
    const missing = ep.challenges.find((c) => !picks[c.id]);
    if (missing) return setError(`Pick a winner for ${missing.title}.`);
    setBusy(true);
    setError(null);
    const { ok, data } = await postJson<Played>("/api/experience", {
      passCode: pass.id, episode, picks: Object.fromEntries(ep.challenges.map((c) => [c.id, picks[c.id]])), prevId: ep1?.prediction.id,
    });
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not lock your picks");
    if (episode === 1) { setEp1(data); setStep(2); } else { setEp2(data); setStep(5); }
  }

  const me = (p: Played | null) => (p && pass ? p.prediction.standings.find((s) => s.emirate === pass.emirate) : undefined);

  return (
    <>
      <header className="page-header xp-head">
        <p className="eyebrow">Simulated season · 2 episodes</p>
        <h1>Experience the Championship</h1>
        <p className="lead">Pick an emirate, predict the winners and watch two short episodes, Liwa then Dalma. The whole thing takes <b>about 3 minutes</b>.</p>
      </header>

      <p className="banner xp-banner">
        <span className="tag">Simulation</span>
        <span>The episodes are simulated replays. Rival results are not real. Nothing here changes the official leaderboard.</span>
      </p>

      <Route step={step} emirate={pass?.emirate ?? null} />

      {step === 0 && (
        <form className="sheet xp-sheet" onSubmit={start}>
          <h2>Which emirate do you support?</h2>
          <p className="muted">This makes your free fan pass. You keep it all season.</p>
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
          {error && <p className="error" role="alert">{error}</p>}
          <div className="send">
            <span className="muted">You can skip ahead while watching.</span>
            <button type="submit" className="btn" disabled={busy}>{busy ? "Starting…" : <>Get my fan pass <Arrow /></>}</button>
          </div>
        </form>
      )}

      {(step === 1 || step === 4) && pass && (
        <Predict
          episode={step === 1 ? 1 : 2}
          picks={picks}
          setPick={(id, e) => setPicks({ ...picks, [id]: e })}
          myEmirate={pass.emirate}
          busy={busy}
          error={error}
          onLock={() => lock(step === 1 ? 1 : 2)}
          before={step === 4 && ep1 ? (
            <div className="xp-travel">
              <div>
                <p className="xp-ep">The championship moves on</p>
                <p className="xp-travel-line"><strong>Liwa</strong> <span aria-hidden="true">→</span> <strong>Dalma Island</strong></p>
                <p className="muted">
                  Team {pass.emirate} is {ORD(me(ep1)?.position ?? 0)} with {me(ep1)?.points ?? 0} points. You have {ep1.prediction.seasonPickPoints} prediction points. Both carry over.
                  {" "}In the real season, Dalma is {DALMA.round} ({DALMA.month}).
                </p>
              </div>
              <TeamMascot emirate={pass.emirate} size={44} />
            </div>
          ) : null}
        />
      )}

      {(step === 2 || step === 5) && pass && (step === 2 ? ep1 : ep2) && (
        <LiveBroadcast
          key={step}
          episode={SIM_EPISODES[step === 2 ? 0 : 1]}
          results={(step === 2 ? ep1 : ep2)!.prediction.results}
          events={(step === 2 ? ep1 : ep2)!.prediction.events}
          teams={(step === 2 ? ep1 : ep2)!.teams}
          myEmirate={pass.emirate}
          picks={(step === 2 ? ep1 : ep2)!.prediction.picks}
          onDone={() => setStep(step + 1)}
        />
      )}

      {(step === 3 || step === 6) && pass && (step === 3 ? ep1 : ep2) && (() => {
        const p = (step === 3 ? ep1 : ep2)!;
        const ep = SIM_EPISODES[step === 3 ? 0 : 1];
        const mine = me(p);
        const before = step === 6 ? me(ep1) : undefined;
        return (
          <>
            <section className="xp-results" aria-labelledby="board-title">
              <div className="sheet xp-score">
                <p className="eyebrow">Episode {ep.number} · {ep.place}</p>
                <p className="xp-big">{p.prediction.pickPoints} <small>pts</small></p>
                <p className="xp-big-label">Your prediction points this episode</p>
                <ul className="xp-picks">
                  {ep.challenges.map((c) => {
                    const r = p.prediction.results.find((x) => x.challengeId === c.id)!;
                    const winners = r.entries.filter((e) => e.rank === 1).map((e) => p.teams.find((t) => t.id === e.teamId)!.emirate);
                    const pick = p.prediction.picks[c.id];
                    const right = winners.includes(pick);
                    return (
                      <li key={c.id} data-right={right ? "true" : undefined}>
                        <span>{c.title}</span>
                        <small>You picked {pick}. Winner: {winners.join(", ")}.</small>
                        <strong>{right ? `+${PICK_POINTS + (pick === pass.emirate ? OWN_TEAM_BONUS : 0)}` : "0"}</strong>
                      </li>
                    );
                  })}
                </ul>
                <p className="xp-place">
                  Team {pass.emirate} is <strong>{ORD(mine?.position ?? 0)}</strong> with <strong>{mine?.points ?? 0} points</strong>.
                  {before ? ` ${before.position === mine?.position ? "Same place as after Liwa." : before.position > (mine?.position ?? 0) ? `Up from ${ORD(before.position)}.` : `Down from ${ORD(before.position)}.`}` : ""}
                </p>
                <p className="muted xp-small">
                  Season prediction points: {p.prediction.seasonPickPoints}. Right winner: {PICK_POINTS} points. Your own team, picked and winning: +{OWN_TEAM_BONUS}.
                </p>
                <Offers cafes={cafes.filter((c) => (step === 3 ? !isDalma(c) : isDalma(c)))} title={step === 3 ? "Liwa partner offers" : "Dalma partner offers"} />
                {step === 3 && (
                  <div className="send">
                    <span className="muted">Next stop: Dalma Island.</span>
                    <button type="button" className="btn" onClick={() => { setPicks({}); setStep(4); }}>Predict Dalma <Arrow /></button>
                  </div>
                )}
              </div>
              <div className="table-board-sheet xp-board">
                <h2 id="board-title">{step === 3 ? "Season table after Liwa" : "Season table after 2 episodes"}</h2>
                <div className="table-wrap">
                  <Standings standings={p.prediction.standings} challenges={p.challenges} />
                </div>
                <p className="muted xp-small">
                  {p.challenges.map((c) => `C${c.order} ${c.title}`).join(" · ")}. 1st gets 7 points, 7th gets 1. Same scoring code as the real judges&apos; screen.
                </p>
                <h3 className="xp-cup-title">Fans&apos; league: prediction points by emirate</h3>
                <p className="muted xp-small">Real fans who played this page. {p.totalFans} so far.</p>
                <ul className="xp-cup">
                  {p.league.map((c) => (
                    <li key={c.emirate} data-mine={c.emirate === pass.emirate ? "true" : undefined}>
                      <TeamMascot emirate={c.emirate} size={22} />
                      <span>{c.emirate}</span>
                      <span className="num">{c.points}</span>
                      <small className="num">{c.fans} fan{c.fans === 1 ? "" : "s"}</small>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {step === 6 && (
              <>
                <LocalGain passId={pass.id} />
                <section className="xp-treat" aria-labelledby="treat-title">
                  <FanPassCard pass={pass} />
                  <div>
                    <h2 id="treat-title">One pass, all season</h2>
                    <p>Show your pass at partners along the season. Staff scan the code and give their offer. In a real season, the top fan of each episode wins a partner treat.</p>
                    <Offers cafes={cafes} title="All partner offers" />
                    {cafes.some((c) => c.placeholder) && <p className="notice">Offers marked "to be confirmed" are waiting for the cafe's approval. Dalma listings are test examples.</p>}
                    <Link className="link-btn" href={`/fan?code=${pass.id}`}>Open my full pass</Link>
                  </div>
                </section>
                <section className="on-dark xp-next" aria-labelledby="next-title">
                  <p className="eyebrow">The proposed season</p>
                  <h2 id="next-title">Seven teams. Seven stops. One table.</h2>
                  <ol className="xp-season">
                    {SEASON.map((r) => (
                      <li key={r.round} data-played={r === SEASON[0] || r === DALMA ? "true" : undefined}>
                        <small>{r.round} · {r.month}</small>
                        <strong>{r.place}</strong>
                        <span>{r.festival}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="xp-small">Highlighted: the two stops you just followed. All dates are proposed.</p>
                  <div className="xp-next-links">
                    <Link className="btn light" href="/season">See the full season <Arrow /></Link>
                    <Link className="btn" href="/join">Apply to compete <Arrow /></Link>
                    <button type="button" className="link-btn" onClick={() => { setEp1(null); setEp2(null); setPicks({}); setStep(1); }}>Play the season again</button>
                  </div>
                </section>
              </>
            )}
          </>
        );
      })()}
    </>
  );
}

const Tick = () => (
  <svg className="xp-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg>
);

// Where the fan is: their team, then the two episodes. The current episode shows its three phases.
function Route({ step, emirate }: { step: number; emirate: Emirate | null }) {
  const episode = (n: 1 | 2, name: React.ReactNode) => {
    const first = n === 1 ? 1 : 4; // the step that starts this episode
    // Liwa is played once Dalma starts; Dalma is played on the season table, the last screen.
    const played = n === 1 ? step > first + 2 : step >= 6;
    const state = played ? "done" : step >= first ? "now" : undefined;
    return (
      <li data-state={state} aria-current={state === "now" ? "step" : undefined}>
        <span className="xp-k">Episode {n}</span>
        <b>{name}</b>
        {state === "done" ? (
          <span className="xp-who"><Tick />Played</span>
        ) : (
          <ol className="xp-phase">
            {PHASES.map((p, i) => (
              <li key={p} data-state={state === "now" ? (step - first > i ? "done" : step - first === i ? "now" : undefined) : undefined}>{p}</li>
            ))}
          </ol>
        )}
      </li>
    );
  };
  return (
    <nav className="xp-route" aria-label="Your season">
      <ol>
        {step === 0 || !emirate ? (
          <li className="xp-team" data-state="now" aria-current="step">
            <span className="xp-k">Start</span>
            <b>Your team</b>
            <span className="xp-who">Pick one below</span>
          </li>
        ) : (
          <li className="xp-team" data-state="done">
            <span className="xp-k"><span className="xp-wide">Your </span>team</span>
            <b>{emirate}</b>
            <span className="xp-who"><span className="xp-disc"><TeamMascot emirate={emirate} size={20} /></span><Tick /><span className="xp-wide">Fan pass ready</span></span>
          </li>
        )}
        {episode(1, "Liwa")}
        {episode(2, <>Dalma<span className="xp-wide"> Island</span></>)}
      </ol>
      {step === 6 && <p className="xp-route-note"><b>Season complete.</b></p>}
    </nav>
  );
}

function Predict({ episode, picks, setPick, myEmirate, busy, error, onLock, before }: {
  episode: 1 | 2; picks: Record<string, Emirate>; setPick: (id: string, e: Emirate) => void; myEmirate: Emirate; busy: boolean; error: string | null; onLock: () => void; before: React.ReactNode;
}) {
  const ep = SIM_EPISODES[episode - 1];
  return (
    <div className="xp-predict">
      <div>
        {before}
        <p className="xp-ep">Episode {ep.number} · {ep.festival}, {ep.place}</p>
        <h2 className="xp-predict-title">Predict the winners</h2>
        <p className="muted">Pick a winner for each challenge. Picks lock before the episode starts.</p>
        {ep.challenges.map((c, i) => (
          <fieldset className="sheet xp-pick" key={c.id}>
            <legend className="sr-only">{c.title}</legend>
            <p className="xp-ep">Challenge {i + 1} · {c.how}</p>
            <h3>{c.title}</h3>
            <div className="fan-teams xp-pick-teams" role="radiogroup" aria-label={`Winner of ${c.title}`}>
              {EMIRATES.map((e) => (
                <label key={e} className="fan-team" data-mine={e === myEmirate ? "true" : undefined}>
                  <input type="radio" name={c.id} value={e} checked={picks[c.id] === e} onChange={() => setPick(c.id, e)} />
                  <TeamMascot emirate={e} size={30} />
                  <span>{e}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <aside className="on-dark xp-rules">
        <p className="eyebrow">How you score</p>
        <ul>
          <li>Right winner: {PICK_POINTS} points</li>
          <li>You pick your own team and it wins: +{OWN_TEAM_BONUS}</li>
          <li>Points add up all season</li>
        </ul>
        <p className="eyebrow">Prize</p>
        <p>In a real season, the top fan of each episode wins a partner cafe treat.</p>
        <p className="eyebrow">Fans&apos; league</p>
        <p className="xp-rules-muted">Every emirate&apos;s fans add up too. Which emirate has the smartest fans?</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="button" className="btn xp-lock" disabled={busy} onClick={onLock}>
          {busy ? "Locking…" : `Lock my picks (${ep.challenges.filter((c) => picks[c.id]).length}/3)`}
        </button>
      </aside>
    </div>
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

// The point of the season: who in Al Dhafra is paid when two episodes run. Pilot budget figures, not payments made.
function LocalGain({ passId }: { passId: string }) {
  const fmt = (n: number) => n.toLocaleString("en-US");
  return (
    <section className="xp-gain" aria-labelledby="gain-title">
      <p className="eyebrow">Who in Al Dhafra gains</p>
      <h2 id="gain-title">What these two episodes leave behind</h2>
      <p className="xp-gain-total">
        <strong>AED {fmt(LOCAL_PAY_TOTAL * 2)}</strong>
        <span>planned pay for local people over two episodes. That is AED {fmt(LOCAL_PAY_TOTAL)} each.</span>
      </p>
      <div className="xp-gain-grid">
        <article className="card">
          <h3>A young person on the crew</h3>
          <p>Takes the course. Books a shift. The shift lead gives a check-in code on the day.</p>
          <p className="xp-gain-num">AED {SHIFT_PAY_AED} <small>for one {SHIFT_HOURS}-hour shift, at AED {CREW_RATE_AED} an hour</small></p>
          <Link className="go" href="/crew">Try the crew path <Arrow /></Link>
        </article>
        <article className="card">
          <h3>A partner cafe</h3>
          <p>You show your pass. Staff scan it and give their own offer. The visit is counted.</p>
          <p className="xp-gain-num">Your pass <small dir="ltr">{passId}</small></p>
          <Link className="go" href={`/cafe?code=${passId}`}>Check it as the cafe (PIN 4401) <Arrow /></Link>
        </article>
        <article className="card">
          <h3>Local masters and suppliers</h3>
          <p>Masters judge each challenge. Palm fronds, firepits and cooking supplies are bought locally.</p>
          <p className="xp-gain-num">AED {fmt(LOCAL_PAY[2].aed + LOCAL_PAY[3].aed)} <small>each episode</small></p>
        </article>
      </div>
      <p className="muted xp-small">
        Figures from our pilot budget. Nothing has been paid yet: no real episode has run.
        Cafe visits are counted only when staff scan a pass, and tests are kept apart.
      </p>
    </section>
  );
}
