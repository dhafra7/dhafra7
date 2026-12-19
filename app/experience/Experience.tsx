"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { TeamMascot } from "@/components/EmirateIcon";
import FanPassCard from "@/components/FanPassCard";
import PartnerCards from "@/components/PartnerCards";
import Standings from "@/components/Standings";
import { useT } from "@/components/LangProvider";
import { postJson } from "@/components/live";
import { emirateName, few, ordinal } from "@/lib/i18n";
import { rich } from "@/lib/i18n/rich";
import "@/components/fanpass.css";
import { SEASON } from "@/lib/content";
import { LOCAL_PAY, LOCAL_PAY_TOTAL, SHIFT_PAY_AED, SHIFT_HOURS, CREW_RATE_AED } from "@/lib/impact";
import { OWN_TEAM_BONUS, PICK_POINTS, SIM_EPISODES, type SimEvent } from "@/lib/simseason";
import { EMIRATES, type Challenge, type ChallengeResult, type Emirate, type Standing } from "@/lib/types";
import type { FanPass } from "@/lib/fanpass";
import LiveBroadcast from "./LiveBroadcast";

interface Cafe { id: string; name: string; town: string; offer: string; placeholder: boolean; logo?: string | null }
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
const DALMA = SEASON.find((r) => /dalma/i.test(r.place)) ?? SEASON[4];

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
  const t = useT();
  const em = (e: Emirate) => emirateName(e, t.lang);
  const ORD = (n: number) => ordinal(n, t.lang);

  useEffect(() => {
    if (step > 0) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.querySelector(".xp-route")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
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
    document.documentElement.dataset.fan = "";
    setPass(data.pass);
    setCafes(data.cafes);
    setPicks({});
    setStep(1);
  }

  async function lock(episode: 1 | 2) {
    if (!pass) return;
    const ep = SIM_EPISODES[episode - 1];
    const missing = ep.challenges.find((c) => !picks[c.id]);
    if (missing) return setError(t("Pick a winner for {challenge}.", { challenge: t(missing.title) }));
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
        <p className="eyebrow">{t("Simulated, 2 sample rounds")}</p>
        <h1>{t("Experience the Championship")}</h1>
        <p className="lead">{rich(t("Pick an emirate. Predict the winners. Watch two sample rounds: Liwa and Dalma. It takes <0>about 3 minutes</0>."), [(x) => <b>{x}</b>])}</p>
      </header>

      <p className="banner xp-banner">
        <span className="tag">{t("Simulation")}</span>
        <span>{t("The rounds are simulated replays. Other teams' results are not real. Nothing here changes the official leaderboard.")}</span>
      </p>

      <Route step={step} emirate={pass?.emirate ?? null} />

      <div className="xp-stage" key={step}>
      {step === 0 && (
        <form className="sheet xp-sheet" onSubmit={start}>
          <h2>{t("Which emirate do you support?")}</h2>
          <p className="muted">{t("This makes your free fan pass. You keep it all season.")}</p>
          <div className="fan-teams xp-teams" role="radiogroup" aria-label={t("Emirate team")}>
            {EMIRATES.map((e) => (
              <label key={e} className="fan-team">
                <input type="radio" name="emirate" value={e} checked={emirate === e} onChange={() => setEmirate(e)} />
                <TeamMascot emirate={e} size={34} />
                <span>{em(e)}</span>
              </label>
            ))}
          </div>
          <label className="field xp-name" htmlFor="xp-name">
            {t("First name (optional)")}
            <input id="xp-name" value={fanName} maxLength={20} autoComplete="given-name" onChange={(e) => setFanName(e.target.value)} />
          </label>
          {error && <p className="error" role="alert">{t(error)}</p>}
          <div className="send">
            <span className="muted">{t("You can skip ahead while watching.")}</span>
            <button type="submit" className="btn" disabled={busy}>{busy ? t("Starting…") : <>{t("Get my fan pass")} <Arrow /></>}</button>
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
                <p className="xp-ep">{t("The championship moves on")}</p>
                <p className="xp-travel-line"><strong>{t("Liwa")}</strong> <span aria-hidden="true">{t.lang === "ar" ? "←" : "→"}</span> <strong>{t("Dalma Island")}</strong></p>
                <p className="muted">
                  {t("Team {emirate} is {place} with {points} points. You have {picks} prediction points. Both carry over.", { emirate: em(pass.emirate), place: ORD(me(ep1)?.position ?? 0), points: me(ep1)?.points ?? 0, picks: ep1.prediction.seasonPickPoints })}
                  {" "}{t("In the real season, Dalma is {round} ({month}).", { round: t(DALMA.round), month: t(DALMA.month) })}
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
                <p className="eyebrow">{t("{place} round", { place: t(ep.place) })}</p>
                <p className="xp-big">{p.prediction.pickPoints} <small>{t.ctx(few(p.prediction.pickPoints) ? "few" : "one", "pts")}</small></p>
                <p className="xp-big-label">{t("Your prediction points this round")}</p>
                <ul className="xp-picks">
                  {ep.challenges.map((c) => {
                    const r = p.prediction.results.find((x) => x.challengeId === c.id)!;
                    const winners = r.entries.filter((e) => e.rank === 1).map((e) => p.teams.find((t) => t.id === e.teamId)!.emirate);
                    const pick = p.prediction.picks[c.id];
                    const right = winners.includes(pick);
                    return (
                      <li key={c.id} data-right={right ? "true" : undefined}>
                        <span>{t(c.title)}</span>
                        <small>{t("You picked {pick}. Winner: {winners}.", { pick: em(pick), winners: winners.map(em).join(t.lang === "ar" ? " و" : ", ") })}</small>
                        <strong dir="ltr">{right ? `+${PICK_POINTS + (pick === pass.emirate ? OWN_TEAM_BONUS : 0)}` : "0"}</strong>
                      </li>
                    );
                  })}
                </ul>
                <p className="xp-place">
                  {rich(t("Team {emirate} is <0>{place}</0> with <1>{points} points</1>.", { emirate: em(pass.emirate), place: ORD(mine?.position ?? 0), points: mine?.points ?? 0 }), [(s) => <strong>{s}</strong>, (s) => <strong>{s}</strong>])}
                  {before ? ` ${before.position === mine?.position ? t("Same place as after Liwa.") : before.position > (mine?.position ?? 0) ? t("Up from {place}.", { place: ORD(before.position) }) : t("Down from {place}.", { place: ORD(before.position) })}` : ""}
                </p>
                <p className="muted xp-small">
                  {t("Season prediction points: {season}. Right winner: {pick} points. Your own team, picked and winning: +{bonus}.", { season: p.prediction.seasonPickPoints, pick: PICK_POINTS, bonus: OWN_TEAM_BONUS })}
                </p>
                <Offers cafes={cafes} title={t("Partner cafes")} />
                {step === 3 && (
                  <div className="send">
                    <span className="muted">{t("Next stop: Dalma Island.")}</span>
                    <button type="button" className="btn" onClick={() => { setPicks({}); setStep(4); }}>{t("Predict Dalma")} <Arrow /></button>
                  </div>
                )}
              </div>
              <div className="table-board-sheet xp-board">
                <h2 id="board-title">{t(step === 3 ? "Season table after Liwa" : "Season table after 2 rounds")}</h2>
                <div className="table-wrap">
                  <Standings standings={p.prediction.standings} challenges={p.challenges} />
                </div>
                <p className="muted xp-small">
                  {p.challenges.map((c) => `C${c.order} ${t(c.title)}`).join(t.lang === "ar" ? "، " : ", ")}. {t("1st gets 7 points, 7th gets 1. Same scoring code as the real judges' screen.")}
                </p>
                <h3 className="xp-cup-title">{t("Fans' league: prediction points by emirate")}</h3>
                <p className="muted xp-small">{t("Demo participants who played this page. {n} so far.", { n: p.totalFans })}</p>
                <ul className="xp-cup">
                  {p.league.map((c) => (
                    <li key={c.emirate} data-mine={c.emirate === pass.emirate ? "true" : undefined}>
                      <TeamMascot emirate={c.emirate} size={22} />
                      <span>{em(c.emirate)}</span>
                      <span className="num">{c.points}</span>
                      <small className="num">{t(c.fans === 1 ? "{n} fan" : "{n} fans", { n: c.fans })}</small>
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
                    <h2 id="treat-title">{t("One pass, all season")}</h2>
                    <p>{t("Show your pass at partners along the season. Staff scan the code and give their offer. In a real season, the top fan of each round wins a partner treat.")}</p>
                    <Offers cafes={cafes} title={t("All partner offers")} />
                    {cafes.some((c) => c.placeholder) && <p className="notice">{t("These cafes agreed in writing to join. Each cafe will set its own offer.")}</p>}
                    <Link className="link-btn" href={`/fan?code=${pass.id}`}>{t("Open my full pass")}</Link>
                  </div>
                </section>
                <section className="on-dark xp-next" aria-labelledby="next-title">
                  <p className="eyebrow">{t("The proposed season")}</p>
                  <h2 id="next-title">{t("Seven teams. Seven stops. One table.")}</h2>
                  <ol className="xp-season">
                    {SEASON.map((r) => (
                      <li key={r.round} data-played={r === SEASON[0] || r === DALMA ? "true" : undefined}>
                        <small>{t.ctx("round", r.round)}{t.lang === "ar" ? "، " : ", "}{t(r.month)}</small>
                        <strong>{t(r.place)}</strong>
                        <span>{t(r.festival)}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="xp-small">{t("Highlighted: the two stops you just followed. All dates are proposed.")}</p>
                  <div className="xp-next-links">
                    <Link className="btn light" href="/season">{t("See the full season")} <Arrow /></Link>
                    <Link className="btn" href="/join">{t("Apply to compete")} <Arrow /></Link>
                    <button type="button" className="link-btn" onClick={() => { setEp1(null); setEp2(null); setPicks({}); setStep(1); }}>{t("Play the season again")}</button>
                  </div>
                </section>
              </>
            )}
          </>
        );
      })()}
      </div>
    </>
  );
}

const Tick = () => (
  <svg className="xp-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg>
);

// Where the fan is: their team, then the two episodes. The current episode shows its three phases.
function Route({ step, emirate }: { step: number; emirate: Emirate | null }) {
  const t = useT();
  const episode = (n: 1 | 2, name: React.ReactNode) => {
    const first = n === 1 ? 1 : 4; // the step that starts this episode
    // Liwa is played once Dalma starts; Dalma is played on the season table, the last screen.
    const played = n === 1 ? step > first + 2 : step >= 6;
    const state = played ? "done" : step >= first ? "now" : undefined;
    return (
      <li data-state={state} aria-current={state === "now" ? "step" : undefined}>
        <span className="xp-k">{t("Round")}</span>
        <b>{name}</b>
        {state === "done" ? (
          <span className="xp-who"><Tick />{t("Played")}</span>
        ) : (
          <ol className="xp-phase">
            {PHASES.map((p, i) => (
              <li key={p} data-state={state === "now" ? (step - first > i ? "done" : step - first === i ? "now" : undefined) : undefined}>{t(p)}</li>
            ))}
          </ol>
        )}
      </li>
    );
  };
  return (
    <nav className="xp-route" aria-label={t("Your season")}>
      <ol>
        {step === 0 || !emirate ? (
          <li className="xp-team" data-state="now" aria-current="step">
            <span className="xp-k">{t("Start")}</span>
            <b>{t("Your team")}</b>
            <span className="xp-who">{t("Pick one below")}</span>
          </li>
        ) : (
          <li className="xp-team" data-state="done">
            <span className="xp-k">{t.lang === "ar" ? <>فريقك</> : <><span className="xp-wide">Your </span>team</>}</span>
            <b>{emirateName(emirate, t.lang)}</b>
            <span className="xp-who"><span className="xp-disc"><TeamMascot emirate={emirate} size={20} /></span><Tick /><span className="xp-wide">{t("Fan pass ready")}</span></span>
          </li>
        )}
        {episode(1, t("Liwa"))}
        {episode(2, t.lang === "ar" ? <><span className="xp-wide">جزيرة </span>دلما</> : <>Dalma<span className="xp-wide"> Island</span></>)}
      </ol>
      {step === 6 && <p className="xp-route-note"><b>{t("Season complete.")}</b></p>}
    </nav>
  );
}

function Predict({ episode, picks, setPick, myEmirate, busy, error, onLock, before }: {
  episode: 1 | 2; picks: Record<string, Emirate>; setPick: (id: string, e: Emirate) => void; myEmirate: Emirate; busy: boolean; error: string | null; onLock: () => void; before: React.ReactNode;
}) {
  const ep = SIM_EPISODES[episode - 1];
  const t = useT();
  return (
    <div className="xp-predict">
      <div>
        {before}
        <p className="xp-ep">{t(ep.festival)}{t.lang === "ar" ? "، " : ", "}{t(ep.place)}</p>
        <h2 className="xp-predict-title">{t("Predict the winners")}</h2>
        <p className="muted">{t("Guess the winner of each challenge before the round starts. A right guess earns you {n} prediction points, your score as a fan, separate from the teams' points.", { n: PICK_POINTS })}</p>
        {ep.challenges.map((c, i) => (
          <fieldset className="sheet xp-pick" key={c.id}>
            <legend className="sr-only">{t(c.title)}</legend>
            <p className="xp-ep">{t("Challenge {n}: {how}", { n: i + 1, how: t(c.how) })}</p>
            <h3>{t(c.title)}</h3>
            <div className="fan-teams xp-pick-teams" role="radiogroup" aria-label={t("Winner of {challenge}", { challenge: t(c.title) })}>
              {EMIRATES.map((e) => (
                <label key={e} className="fan-team" data-mine={e === myEmirate ? "true" : undefined}>
                  <input type="radio" name={c.id} value={e} checked={picks[c.id] === e} onChange={() => setPick(c.id, e)} />
                  <TeamMascot emirate={e} size={30} />
                  <span>{emirateName(e, t.lang)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <aside className="on-dark xp-rules">
        <p className="eyebrow">{t("How you score")}</p>
        <ul>
          <li>{t("Right winner: {n} points", { n: PICK_POINTS })}</li>
          <li>{t("You pick your own team and it wins: +{n}", { n: OWN_TEAM_BONUS })}</li>
          <li>{t("Points add up all season")}</li>
        </ul>
        <p className="eyebrow">{t("Prize")}</p>
        <p>{t("In a real season, the top fan of each round wins a partner cafe treat.")}</p>
        <p className="eyebrow">{t("Fans' league")}</p>
        <p className="xp-rules-muted">{t("Every emirate's fans add up too. Which emirate has the smartest fans?")}</p>
        {error && <p className="error" role="alert">{t(error)}</p>}
        <button type="button" className="btn xp-lock" disabled={busy} onClick={onLock}>
          {busy ? t("Locking…") : t("Lock my picks ({n}/3)", { n: ep.challenges.filter((c) => picks[c.id]).length })}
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
      <PartnerCards partners={cafes} />
    </div>
  );
}

// The point of the season: who in Al Dhafra is paid when two episodes run. Pilot budget figures, not payments made.
function LocalGain({ passId }: { passId: string }) {
  const fmt = (n: number) => n.toLocaleString("en-US");
  const t = useT();
  return (
    <section className="xp-gain" aria-labelledby="gain-title">
      <p className="eyebrow">{t("Who in Al Dhafra gains")}</p>
      <h2 id="gain-title">{t("What these two rounds leave behind")}</h2>
      <p className="xp-gain-total">
        <strong>{t("AED {n}", { n: fmt(LOCAL_PAY_TOTAL * 2) })}</strong>
        <span>{t("planned pay for local people over two rounds. That is AED {n} each.", { n: fmt(LOCAL_PAY_TOTAL) })}</span>
      </p>
      <div className="xp-gain-grid">
        <article className="card">
          <h3>{t("A young person on the crew")}</h3>
          <p>{t("Takes the course. Books a shift. The shift lead gives a check-in code on the day.")}</p>
          <p className="xp-gain-num">{t("AED {n}", { n: SHIFT_PAY_AED })} <small>{t("for one {hours}-hour shift, at AED {rate} an hour", { hours: SHIFT_HOURS, rate: CREW_RATE_AED })}</small></p>
          <Link className="go" href="/crew">{t("Try the crew path")} <Arrow /></Link>
        </article>
        <article className="card">
          <h3>{t("A partner cafe")}</h3>
          <p>{t("You show your pass. Staff scan it and give their own offer. The visit is counted.")}</p>
          <p className="xp-gain-num">{t("Your pass")} <small dir="ltr">{passId}</small></p>
          <Link className="go" href={`/cafe?code=${passId}`}>{t("Check it as the cafe (PIN 4401)")} <Arrow /></Link>
        </article>
        <article className="card">
          <h3>{t("Local masters and suppliers")}</h3>
          <p>{t("Masters judge each challenge. Palm fronds, firepits and cooking supplies are bought locally.")}</p>
          <p className="xp-gain-num">{t("AED {n}", { n: fmt(LOCAL_PAY[2].aed + LOCAL_PAY[3].aed) })} <small>{t("each round")}</small></p>
        </article>
      </div>
      <p className="muted xp-small">
        {t("Figures from our pilot budget. Nothing has been paid yet: no real round has run. Cafe visits are counted only when staff scan a pass, and tests are kept apart.")}
      </p>
    </section>
  );
}
