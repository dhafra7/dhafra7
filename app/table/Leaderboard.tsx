"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { TeamMascot } from "@/components/EmirateIcon";
import { useT } from "@/components/LangProvider";
import { useFlipList } from "@/components/Motion";
import SmoothDetails from "@/components/SmoothDetails";
import { hasFinalResults } from "@/components/Standings";
import { useLiveState, type PublicState } from "@/components/live";
import { EMIRATE_CODE, TEAM_COLOR, TEAM_GLOW, TEAM_MASCOT_LABEL } from "@/lib/brand";
import { emirateName, few, formatResult, joinAnd, type T } from "@/lib/i18n";
import { type Challenge, type ChallengeResult, type Emirate, type Standing } from "@/lib/types";
import "./table.css";

const teamStyle = (emirate: Emirate, extra: Record<string, string> = {}) => ({ "--team": TEAM_COLOR[emirate], "--team-glow": TEAM_GLOW[emirate], ...extra }) as CSSProperties;

const Chevron = () => (
  <svg className="lb-chevron" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" fill="none" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg>
);
const Crest = ({ emirate }: { emirate: Emirate }) => (
  <span className="lb-crest" aria-hidden="true"><TeamMascot emirate={emirate} size={26} className="lb-crest-icon" /></span>
);

/** The challenge's "How to win" sentence, e.g. "The first team to fill the tank to 150 litres wins." */
const howToWin = (c: Challenge) => c.description.match(/How to win:\s*([^.\n]*\.)/)?.[1] ?? "";

function Header({ round, progress, simulation }: { round?: string; progress?: string; simulation?: boolean }) {
  const t = useT();
  return (
    <>
      <header className="lb-hero">
        <p className="eyebrow">{t("Proposed season 2026–27")}</p>
        <h1>{t("Leaderboard")}</h1>
        {round && <p className="lb-round"><b>{round}</b><span>{progress}</span></p>}
      </header>
      <div className="lb-tools">
        {simulation && <p><span className="lb-test">{t("Test round")}</span> {t("Teams, judges and scores are simulated.")}</p>}
        <span className="lb-live"><span>{t("Live")}<span className="lb-wide"> {t("updates every 3 seconds")}</span></span></span>
      </div>
    </>
  );
}

const climbed = (t: T, n: number) => t(n === 1 ? "Climbed {n} place" : "Climbed {n} places", { n });
const dropped = (t: T, n: number) => t(n === 1 ? "Dropped {n} place" : "Dropped {n} places", { n });

// The public leaderboard: podium, standings, the next challenge and each challenge's results. Refreshes every 3 seconds.
export default function Leaderboard({ initial }: { initial: PublicState | null }) {
  const { state, error } = useLiveState(3000, initial);
  const t = useT();
  const em = (e: Emirate) => emirateName(e, t.lang);
  const liveRows = state?.standings;
  const { register, deltas } = useFlipList((liveRows ?? []).map((s) => s.teamId));

  // Newly published challenge cells flash warm, and rows whose total changed glow briefly.
  const prevRows = useRef<Map<string, { per: Record<string, number>; points: number }> | null>(null);
  const [flash, setFlash] = useState<Record<string, boolean>>({});
  const [scored, setScored] = useState<Record<string, boolean>>({});
  useEffect(() => {
    if (!liveRows) return;
    if (prevRows.current === null) {
      prevRows.current = new Map(liveRows.map((s) => [s.teamId, { per: { ...s.perChallenge }, points: s.points }]));
      return;
    }
    const cells: Record<string, boolean> = {};
    const rows: Record<string, boolean> = {};
    for (const s of liveRows) {
      const before = prevRows.current.get(s.teamId);
      for (const [cid, pts] of Object.entries(s.perChallenge)) {
        if (before && before.per[cid] !== pts) cells[`${s.teamId}:${cid}`] = true;
      }
      if (before && before.points !== s.points) rows[s.teamId] = true;
    }
    prevRows.current = new Map(liveRows.map((s) => [s.teamId, { per: { ...s.perChallenge }, points: s.points }]));
    if (Object.keys(cells).length || Object.keys(rows).length) {
      setFlash(cells);
      setScored(rows);
      const t = setTimeout(() => { setFlash({}); setScored({}); }, 1800);
      return () => clearTimeout(t);
    }
  }, [liveRows]);

  if (!state) {
    return (
      <main className="table-page">
        <Header />
        {error ? <p className="error" role="alert">{t(error)}</p> : <p className="table-loading">{t("Loading the live leaderboard…")}</p>}
      </main>
    );
  }

  const { standings, challenges, results } = state;
  const ranked = hasFinalResults(standings);
  const finals = challenges.filter((c) => c.status === "final").length;
  const next = challenges.find((c) => c.status !== "final");
  const photo = next && `/photos/${next.id}.jpg`;
  const emirateOf = (teamId: string) => { const e = standings.find((s) => s.teamId === teamId)?.emirate; return e ? em(e) : teamId; };
  const tied = (s: Standing) => standings.some((o) => o !== s && o.position === s.position);
  const leaderPoints = Math.max(0, ...standings.map((s) => s.points));

  return (
    <main className="table-page">
      {photo && <link rel="preload" as="image" href={photo} media="(min-width: 941px)" fetchPriority="high" />}
      <Header round={state.round ? t(state.round.name) : undefined} progress={finals ? t("{n} of {total} challenges final", { n: finals, total: challenges.length }) : t("No results yet")} simulation={state.round?.isSimulation} />
      {error && <p className="error" role="alert">{t(error)}</p>}

      <div className="lb-layout">
        <div>
          {ranked && <Podium standings={standings} />}

          <section className={ranked ? "lb-board" : "lb-lineup"} aria-label={t(ranked ? "Season standings" : "Emirate teams")}>
            {ranked ? (
              <table aria-label={t("Season standings")}>
                <thead>
                  <tr>
                    <th scope="col" className="lb-rank">{t("Pos")}</th>
                    <th scope="col">{t("Team")}</th>
                    {challenges.map((c) => <th scope="col" className="lb-ch" key={c.id} title={t(c.title)}>C{c.order}</th>)}
                    <th scope="col" className="lb-total">{t("Pts")}</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((s) => {
                    const d = deltas[s.teamId] ?? 0;
                    return (
                      <tr key={s.teamId} ref={register(s.teamId)} className={`${scored[s.teamId] ? "is-scored" : ""}${d > 0 ? " is-up" : d < 0 ? " is-down" : ""}`} style={teamStyle(s.emirate, { "--share": `${leaderPoints ? (s.points / leaderPoints) * 100 : 0}%` })}>
                        <td aria-label={t(tied(s) ? "Tied for position {n}" : "Position {n}", { n: s.position })}>{tied(s) && <span className="lb-tie" aria-hidden="true">=</span>}{s.position}</td>
                        <th scope="row">
                          <span className="lb-person">
                            <Crest emirate={s.emirate} />
                            <span className="lb-standing">
                              <span>
                                {em(s.emirate)}
                                {d > 0 && <span className="lb-delta is-up" aria-label={climbed(t, d)}>▲{d}</span>}
                                {d < 0 && <span className="lb-delta is-down" aria-label={dropped(t, -d)}>▼{-d}</span>}
                              </span>
                              <span className="lb-bar" aria-hidden="true" />
                            </span>
                          </span>
                        </th>
                        {challenges.map((c) =>
                          s.perChallenge[c.id] === undefined
                            ? <td key={c.id} className="lb-pending" aria-label={t("Not final")}>–</td>
                            : <td key={c.id} className={flash[`${s.teamId}:${c.id}`] ? "is-flash" : undefined}>{s.perChallenge[c.id]}</td>,
                        )}
                        <td>{s.points}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <>
                <header>
                  <h2>{t("Starting lineup")}</h2>
                  <p>{t("Rankings appear when the judge publishes the first result.")}</p>
                  <Link className="go" href="/judges">{t("Publish the first result yourself")} <Arrow /></Link>
                </header>
                <ul>
                  {[...standings].sort((a, b) => a.emirate.localeCompare(b.emirate)).map((s) => (
                    <li key={s.teamId} className="lb-person" style={teamStyle(s.emirate)}>
                      <Crest emirate={s.emirate} />
                      <span className="lb-lineup-id">
                        <span>{em(s.emirate)} <span className="lb-lineup-code">{EMIRATE_CODE[s.emirate]}</span></span>
                        <small>{t(TEAM_MASCOT_LABEL[s.emirate])}</small>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="lb-scoring">
              <SmoothDetails summary={<>{t("How scoring works")} <Chevron /></>}>
                <p>{t("Each challenge awards 7 points for first place, down to 1 for seventh. Tied teams share the same place and points. Only final results count.")}</p>
                <p>{t("When season totals match, the team with more wins ranks higher. If wins match, second places decide. Teams still level share a rank, marked with an equals sign.")}</p>
              </SmoothDetails>
              <Link className="lb-cast" href="/overlay">
                {t("Festival big screen")}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13" /></svg>
              </Link>
            </div>
          </section>
        </div>

        <aside aria-label={t("{round} challenges", { round: t(state.round?.name ?? "Round") })}>
          {next && (
            <section className="lb-next" style={{ "--photo": `url(${photo})` } as CSSProperties}>
              <p className="label lb-caption"><b>C{next.order}</b>{t(finals ? "Up next" : "First up")}{next.status === "live" && <span className="lb-live-pill">{t("Live")}</span>}</p>
              <h2>{t(next.title)}</h2>
              <p>{t(howToWin(next))}</p>
            </section>
          )}
          <div className="lb-events">
            <h2>{t(finals ? "Challenge results" : "Later this round")}</h2>
            {challenges.filter((c) => c !== next).map((c) => {
              const r = results.find((x) => x.challengeId === c.id);
              const winnerId = r?.entries.find((e) => e.rank === 1)?.teamId;
              const winnerEmirate = winnerId ? standings.find((s) => s.teamId === winnerId)?.emirate : undefined;
              return <ChallengeItem key={c.id} challenge={c} result={r} emirateOf={emirateOf} winnerEmirate={winnerEmirate} />;
            })}
          </div>
        </aside>
      </div>
    </main>
  );
}

// Order 2nd, 1st, 3rd. Every team sharing a podium place gets its own block, marked with "=".
function Podium({ standings }: { standings: Standing[] }) {
  const t = useT();
  const at = (position: number) => standings.filter((s) => s.position === position);
  const blocks = [2, 1, 3].flatMap(at);
  const leader = at(1)[0]?.teamId ?? "";
  const prevLeader = useRef<string | null>(null);
  const [sheen, setSheen] = useState(false);
  useEffect(() => {
    const prev = prevLeader.current;
    prevLeader.current = leader;
    if (prev === null || !leader || leader === prev) return;
    setSheen(true);
    const t = setTimeout(() => setSheen(false), 1400);
    return () => clearTimeout(t);
  }, [leader]);
  return (
    <section
      className={`${blocks.length > 3 ? "lb-podium lb-four" : "lb-podium"}${sheen ? " is-sheen" : ""}`}
      aria-label={t("Leading teams")}
      style={{ "--columns": blocks.map((s) => (s.position === 1 ? "1.15fr" : "1fr")).join(" ") } as CSSProperties}
    >
      {blocks.map((s) => {
        const shared = at(s.position).length > 1;
        return (
          <div key={s.teamId} className={`lb-step lb-p${Math.min(s.position, 3)}${shared ? " lb-tied" : ""}`} style={teamStyle(s.emirate)}>
            <span className="lb-place" aria-label={t(shared ? "Tied for place {n}" : "Place {n}", { n: s.position })}>{shared && <b aria-hidden="true">=</b>}{s.position}</span>
            <TeamMascot emirate={s.emirate} size={s.position === 1 ? 64 : 48} className="lb-step-icon" />
            <span className="lb-nm">{emirateName(s.emirate, t.lang)}</span>
            <span className="lb-pt">{s.points}<small>{t.ctx(few(s.points) ? "few" : "one", "PTS")}</small></span>
          </div>
        );
      })}
    </section>
  );
}

function ChallengeItem({ challenge: c, result, emirateOf, winnerEmirate }: { challenge: Challenge; result?: ChallengeResult; emirateOf: (id: string) => string; winnerEmirate?: Emirate }) {
  const t = useT();
  const final = c.status === "final" && result;
  let caption = t(c.status === "live" ? "Being scored now" : "Scheduled");
  if (final) {
    const top = result.entries.filter((e) => e.rank === 1);
    const who = joinAnd(top.map((e) => emirateOf(e.teamId)), t.lang);
    const raw = formatResult(c.scoringMode, top[0].raw, t.lang);
    caption = c.scoringMode === "time" ? t("{who} won in {result}", { who, result: raw })
      : c.scoringMode === "points" ? t("{who} won with {result}", { who, result: raw }) : t("{who} won", { who });
  }
  return (
    <SmoothDetails
      summary={
        <>
          <span className="lb-code">C{c.order}</span>
          <span className="lb-key">
            <strong>{t(c.title)}</strong>
            <small>
              {final && winnerEmirate && <span className="lb-winner-dot" aria-hidden="true" style={{ background: TEAM_GLOW[winnerEmirate] }} />}
              {caption}
            </small>
          </span>
          <Chevron />
        </>
      }
    >
      <p>{t(howToWin(c))}</p>
      <p><b>{t("Judge:")}</b> {t(c.judgeRole)}</p>
      {final && (
        <table aria-label={t("{challenge} final results", { challenge: t(c.title) })}>
          <thead><tr><th scope="col">{t("Pos")}</th><th scope="col">{t("Team")}</th><th scope="col">{t("Result")}</th><th scope="col">{t("Pts")}</th></tr></thead>
          <tbody>
            {[...result.entries].sort((a, b) => a.rank - b.rank).map((e) => (
              <tr key={e.teamId}><td>{e.rank}</td><th scope="row">{emirateOf(e.teamId)}</th><td>{formatResult(c.scoringMode, e.raw, t.lang)}</td><td>{e.points}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </SmoothDetails>
  );
}
