"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { TeamMascot } from "@/components/EmirateIcon";
import { fmtClock, type SimEpisode, type SimEvent } from "@/lib/simseason";
import type { ChallengeResult, Emirate } from "@/lib/types";

interface TeamLite { id: string; emirate: Emirate; name: string }
interface Props {
  episode: SimEpisode;
  results: ChallengeResult[];
  events: SimEvent[];
  teams: TeamLite[];
  myEmirate: Emirate;
  picks: Record<string, Emirate>;
  onDone: () => void;
}

const SECONDS_PER_CHALLENGE = 16; // real seconds each challenge takes to replay
const ORD = (n: number) => `${n}${["st", "nd", "rd"][((n + 90) % 100 - 10) % 10 - 1] ?? "th"}`;

// A live broadcast of one episode, replayed from results the server decided after the picks were locked.
export default function LiveBroadcast({ episode, results, events, teams, myEmirate, picks, onDone }: Props) {
  const [idx, setIdx] = useState(0); // challenge index
  const [t, setT] = useState(0); // 0..1 within the challenge
  const [paused, setPaused] = useState(false);
  const raf = useRef(0);
  const section = useRef<HTMLElement>(null);
  const ch = episode.challenges[idx];
  const result = results.find((r) => r.challengeId === ch.id)!;
  const teamOf = useMemo(() => new Map(teams.map((x) => [x.id, x])), [teams]);
  const finished = t >= 1;

  useEffect(() => {
    if (idx === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [idx]);

  useEffect(() => {
    if (finished || paused) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((v) => Math.min(1, v + dt / SECONDS_PER_CHALLENGE));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [finished, paused, idx]);

  // ----- what the screen shows at moment t -----
  const view = useMemo(() => frame(ch, result, events.filter((e) => e.challengeId === ch.id), t), [ch, result, events, t]);
  const feed = useMemo(() => commentary(ch, result, events.filter((e) => e.challengeId === ch.id), t, teamOf), [ch, result, events, t, teamOf]);

  // Episode points so far (challenges already finished, plus this one once it ends).
  const done = episode.challenges.slice(0, idx + (finished ? 1 : 0)).map((c) => results.find((r) => r.challengeId === c.id)!);
  const pts = new Map(teams.map((x) => [x.id, 0]));
  for (const r of done) for (const e of r.entries) pts.set(e.teamId, (pts.get(e.teamId) ?? 0) + e.points);
  const table = [...teams].sort((a, z) => (pts.get(z.id)! - pts.get(a.id)!) || a.emirate.localeCompare(z.emirate));

  const pick = picks[ch.id];
  const pickRow = view.rows.findIndex((r) => teamOf.get(r.teamId)?.emirate === pick);

  return (
    <section ref={section} className="on-dark live" key={idx} aria-label={`Live: ${ch.title}`} data-phase={view.phase}>
      <div className="live-top">
        <div>
          <p className="eyebrow">
            <span className="live-dot" data-on={!finished ? "true" : undefined}>{finished ? "Result" : "Live"}</span>
            {episode.place} round, Challenge {idx + 1} of 3
          </p>
          <h2>{ch.title}</h2>
          <p className="live-how">{ch.how}</p>
        </div>
        <div className="live-clock">
          <small>{ch.kind === "tasting" && view.phase === "reveal" ? "Judges' scores" : "Race clock"}</small>
          <strong>{fmtClock(view.clock)}</strong>
        </div>
      </div>

      <div className="live-body">
        <div className="live-lanes">
          {view.rows.map((r, i) => {
            const team = teamOf.get(r.teamId)!;
            const mine = team.emirate === myEmirate;
            const picked = team.emirate === pick;
            const ev = events.find((e) => e.challengeId === ch.id && e.teamId === r.teamId && e.at <= view.clock);
            return (
              <div className="live-lane" key={r.teamId} data-mine={mine ? "true" : undefined}>
                <span className="live-pos">{r.shown ? i + 1 : "–"}</span>
                <span className="live-team"><TeamMascot emirate={team.emirate} size={26} className="live-icon" />{team.emirate}</span>
                <span className="live-bar-wrap">
                  <span className="live-bar"><span style={{ width: `${Math.round(r.bar * 100)}%` }} /></span>
                  <small>
                    {picked && <span className="live-tag pick">Your pick</span>}
                    {mine && <span className="live-tag">Your team</span>}
                    {ev && <span className="live-tag pen">Penalty</span>}
                    {r.finishedAt != null && <span className="live-tag done">Finished {fmtClock(r.finishedAt)}</span>}
                  </small>
                </span>
                <span className="live-val">{r.label}</span>
              </div>
            );
          })}
        </div>
        <aside className="live-side">
          <p className="eyebrow">What just happened</p>
          <ul className="live-feed">
            {feed.slice(0, 5).map((f, i) => (
              <li key={`${f.at}-${i}`}><small>{ch.kind === "tasting" && f.at >= (ch.clock ?? 0) ? "Judging" : fmtClock(f.at)}</small>{f.text}</li>
            ))}
            {feed.length === 0 && <li className="muted">The challenge is starting.</li>}
          </ul>
          <div className="live-mypick">
            <small>Your prediction</small>
            <p>
              {pick} to win.
              {pickRow >= 0 && view.rows[pickRow].shown ? ` Now ${ORD(pickRow + 1)}.` : ""}
              {finished && (result.entries.find((e) => teamOf.get(e.teamId)?.emirate === pick)?.rank === 1 ? " Correct!" : " Not this time.")}
            </p>
          </div>
          <p className="eyebrow live-table-head">Round points</p>
          <ol className="live-table">
            {table.map((x) => (
              <li key={x.id} data-mine={x.emirate === myEmirate ? "true" : undefined}>
                <TeamMascot emirate={x.emirate} size={18} className="live-icon" />
                <span>{x.emirate}</span>
                <strong>{pts.get(x.id)}</strong>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      <div className="live-foot">
        <span className="live-sim">Simulated replay. Rival teams are not real.</span>
        <div className="live-controls">
          {!finished && (
            <>
              <button type="button" className="btn small secondary light-outline" onClick={() => setPaused((p) => !p)}>{paused ? "Play" : "Pause"}</button>
              <button type="button" className="btn small secondary light-outline" onClick={() => setT(1)}>Skip to result</button>
            </>
          )}
          {finished && idx < episode.challenges.length - 1 && (
            <button type="button" className="btn" onClick={() => { setIdx(idx + 1); setT(0); setPaused(false); }}>Next challenge</button>
          )}
          {finished && idx === episode.challenges.length - 1 && (
            <button type="button" className="btn" onClick={onDone}>Round results</button>
          )}
        </div>
      </div>
    </section>
  );
}

interface Row { teamId: string; bar: number; label: string; shown: boolean; finishedAt: number | null; sortKey: number }

function frame(ch: SimEpisode["challenges"][number], result: ChallengeResult, _evs: SimEvent[], t: number) {
  const entries = result.entries;
  if (ch.kind === "race") {
    const slowest = Math.max(...entries.map((e) => e.raw));
    const clock = t * slowest * 1.01;
    const rows: Row[] = entries.map((e) => {
      const p = Math.min(1, clock / e.raw);
      const done = p >= 1;
      return { teamId: e.teamId, bar: p, label: done ? fmtClock(e.raw) : `${Math.floor(p * ch.target!)} ${ch.unit}`, shown: true, finishedAt: done ? e.raw : null, sortKey: done ? -1e6 + e.raw : -p };
    });
    rows.sort((a, z) => a.sortKey - z.sortKey);
    return { clock, rows, phase: "race" as const };
  }
  if (ch.kind === "count") {
    const clock = t * ch.clock;
    const best = Math.max(...entries.map((e) => e.raw));
    const rows: Row[] = entries.map((e, i) => {
      const curve = Math.pow(t, 0.85 + ((i * 37) % 30) / 100); // teams pace themselves differently
      const n = Math.floor(e.raw * curve);
      return { teamId: e.teamId, bar: n / best, label: `${n} ${ch.unit}`, shown: true, finishedAt: null, sortKey: -n };
    });
    rows.sort((a, z) => a.sortKey - z.sortKey);
    return { clock, rows, phase: "count" as const };
  }
  // Tasting: cooking, then the judges reveal scores, lowest first.
  const cook = 0.45;
  if (t < cook) {
    const clock = (t / cook) * ch.clock;
    const rows: Row[] = entries.map((e) => ({ teamId: e.teamId, bar: t / cook, label: "Cooking", shown: false, finishedAt: null, sortKey: 0 }));
    return { clock, rows, phase: "cook" as const };
  }
  const order = [...entries].sort((a, z) => a.raw - z.raw); // lowest first
  const revealed = Math.min(order.length, Math.floor(((t - cook) / (1 - cook)) * (order.length + 0.999)));
  const shownIds = new Set(order.slice(0, revealed).map((e) => e.teamId));
  const rows: Row[] = entries.map((e) => {
    const s = shownIds.has(e.teamId);
    return { teamId: e.teamId, bar: s ? e.raw / ch.outOf! : 0, label: s ? `${e.raw} / ${ch.outOf}` : "Waiting", shown: s, finishedAt: null, sortKey: s ? -e.raw : 1 };
  });
  rows.sort((a, z) => a.sortKey - z.sortKey);
  return { clock: ch.clock, rows, phase: "reveal" as const };
}

function commentary(ch: SimEpisode["challenges"][number], result: ChallengeResult, evs: SimEvent[], t: number, teamOf: Map<string, TeamLite>) {
  const name = (id: string) => teamOf.get(id)?.emirate ?? id;
  const lines: { at: number; text: string }[] = [];
  const N = 40;
  let leader = "";
  for (let i = 1; i <= N; i++) {
    const tt = (i / N) * t;
    const f = frame(ch, result, evs, tt);
    const top = f.rows[0];
    if (ch.kind !== "tasting" && top && top.shown && top.teamId !== leader) {
      if (leader) lines.push({ at: f.clock, text: `${name(top.teamId)} takes the lead.` });
      leader = top.teamId;
    }
  }
  if (ch.kind === "race") {
    for (const e of evs) if (e.at <= frame(ch, result, evs, t).clock) lines.push({ at: e.at, text: `${name(e.teamId)} ${e.text}` });
    for (const e of result.entries) if (frame(ch, result, evs, t).clock >= e.raw) lines.push({ at: e.raw, text: `${name(e.teamId)} finishes in ${fmtClock(e.raw)}.` });
  }
  if (ch.kind === "tasting" && t >= 0.45) {
    lines.push({ at: ch.clock, text: "Time is up. The judges taste without knowing whose dish it is." });
    const order = [...result.entries].sort((a, z) => a.raw - z.raw);
    const revealed = Math.min(order.length, Math.floor(((t - 0.45) / 0.55) * (order.length + 0.999)));
    order.slice(0, revealed).forEach((e) => lines.push({ at: ch.clock, text: `Judges score ${name(e.teamId)}: ${e.raw} out of ${ch.outOf}.` }));
  }
  if (ch.kind === "count" && t >= 1) lines.push({ at: ch.clock, text: "Time! Divers are back on the boats." });
  if (t >= 1) {
    const w = result.entries.filter((e) => e.rank === 1).map((e) => name(e.teamId));
    lines.push({ at: lines.length ? Math.max(...lines.map((l) => l.at)) : 0, text: `${w.join(" and ")} win${w.length > 1 ? "" : "s"} ${ch.title}. 7 points.` });
  }
  // Newest first; lines at the same moment keep the order they happened in.
  return lines.map((l, i) => ({ ...l, i })).sort((a, z) => z.at - a.at || z.i - a.i);
}
