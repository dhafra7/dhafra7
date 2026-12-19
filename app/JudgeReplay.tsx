"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import MiniBoard from "@/components/MiniBoard";
import { TeamMascot } from "@/components/EmirateIcon";
import { rankEntries, computeStandings } from "@/lib/scoring";
import { seedChallenges, seedTeams } from "@/lib/seed";
import { REPLAY } from "@/lib/story";
import type { ChallengeResult } from "@/lib/types";

const teams = seedTeams();
const baseChallenges = seedChallenges();

type Beat = {
  index: number;
  challengeId: string;
  start: number;
  typeEnd: number;
  pressStart: number;
  pressEnd: number;
  boardAt: number;
  end: number;
  digitMs: number;
  gapMs: number;
};

function buildBeats(): { beats: Beat[]; total: number } {
  let time = 0;
  const beats = REPLAY.map((replay, index) => {
    const fast = index > 0;
    const digitMs = fast ? 27.5 : 55;
    const gapMs = fast ? 70 : 140;
    const digits = replay.raw.reduce((sum, value) => sum + String(value).length, 0);
    const typeMs = digits * digitMs + (replay.raw.length - 1) * gapMs;
    const start = time;
    const typeEnd = start + typeMs;
    const pressStart = typeEnd + 500;
    const pressEnd = pressStart + 180;
    const boardAt = pressEnd + 450;
    const end = boardAt + (index === REPLAY.length - 1 ? 4500 : 2400);
    time = end;
    return { index, challengeId: replay.challengeId, start, typeEnd, pressStart, pressEnd, boardAt, end, digitMs, gapMs };
  });
  return { beats, total: time };
}

const { beats, total: LOOP_MS } = buildBeats();

function typedValues(beat: Beat, elapsed: number) {
  const replay = REPLAY[beat.index];
  if (elapsed >= beat.typeEnd) {
    return { values: replay.raw.map(String), activeRow: -1, activeLength: 0 };
  }
  let rest = Math.max(0, elapsed - beat.start);
  const values: string[] = [];
  let activeRow = -1;
  let activeLength = 0;
  for (let row = 0; row < replay.raw.length; row += 1) {
    const text = String(replay.raw[row]);
    const rowMs = text.length * beat.digitMs;
    if (rest < rowMs) {
      const count = Math.min(text.length, Math.floor(rest / beat.digitMs));
      values.push(text.slice(0, count));
      activeRow = row;
      activeLength = count;
      for (let next = row + 1; next < replay.raw.length; next += 1) values.push("");
      return { values, activeRow, activeLength };
    }
    values.push(text);
    rest -= rowMs;
    if (row < replay.raw.length - 1) {
      if (rest < beat.gapMs) {
        activeRow = row + 1;
        for (let next = row + 1; next < replay.raw.length; next += 1) values.push("");
        return { values, activeRow, activeLength };
      }
      rest -= beat.gapMs;
    }
  }
  return { values, activeRow, activeLength };
}

function sampleAt(ms: number) {
  const elapsed = ((ms % LOOP_MS) + LOOP_MS) % LOOP_MS;
  const beat = beats.find((b) => elapsed < b.end) ?? beats[beats.length - 1];
  const publishedBeats = beats.filter((b) => elapsed >= b.boardAt);
  const results: ChallengeResult[] = publishedBeats.map((b) => {
    const replay = REPLAY[b.index];
    const challenge = baseChallenges.find((c) => c.id === b.challengeId)!;
    return {
      id: challenge.id,
      challengeId: challenge.id,
      entries: rankEntries(challenge.scoringMode, teams.map((team, i) => ({ teamId: team.id, raw: replay.raw[i] }))),
      enteredBy: "Replay",
      enteredAt: "",
    };
  });
  const finalIds = new Set(publishedBeats.map((b) => b.challengeId));
  const challenges = baseChallenges.map((c) => ({ ...c, status: finalIds.has(c.id) ? "final" as const : "scheduled" as const }));
  const standings = computeStandings(teams, challenges, results);
  const challenge = baseChallenges.find((c) => c.id === beat.challengeId)!;
  const typing = typedValues(beat, elapsed);
  const phoneFinal = elapsed >= beat.pressEnd;
  const phase = elapsed < beat.pressStart ? 0 : elapsed < beat.boardAt ? 1 : 2;
  return {
    elapsed,
    beat,
    challenge,
    challenges,
    standings,
    ranked: publishedBeats.length > 0,
    typed: typing.values,
    activeRow: typing.activeRow,
    activeLength: typing.activeLength,
    phoneFinal,
    noteOpen: phoneFinal,
    pressed: elapsed >= beat.pressStart && elapsed < beat.pressEnd,
    connector: elapsed >= beat.pressEnd && elapsed < beat.pressEnd + 600,
    phase,
  };
}

const finalSample = () => sampleAt(LOOP_MS - 1);

export default function JudgeReplay({ onPhase }: { onPhase?: (phase: number) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [clock, setClock] = useState(0);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [userPlay, setUserPlay] = useState(false);
  const [once, setOnce] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(media.matches);
      setUserPlay(!media.matches);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= 0.35), { threshold: [0, 0.35, 1] });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  const running = userPlay && inView && visible && !finished;

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const now = performance.now();
      const delta = now - last;
      last = now;
      setClock((value) => value + delta);
      timer = setTimeout(tick, 50);
    };
    timer = setTimeout(tick, 50);
    return () => clearTimeout(timer);
  }, [running]);

  useEffect(() => {
    if (once && clock >= LOOP_MS) {
      setFinished(true);
      setUserPlay(false);
    }
  }, [once, clock]);

  const sample = useMemo(() => {
    if (reduced && !once) return finalSample();
    if (finished) return finalSample();
    return sampleAt(clock);
  }, [clock, reduced, once, finished]);

  function toggle() {
    if (userPlay) {
      setUserPlay(false);
      return;
    }
    if (reduced) {
      setClock(0);
      setFinished(false);
      setOnce(true);
    }
    setUserPlay(true);
  }

  useEffect(() => {
    onPhase?.(sample.phase);
  }, [onPhase, sample.phase]);

  const challengeNumber = `C${sample.challenge.order}`;
  const replay = REPLAY[sample.beat.index];

  return (
    <div className="jr-shell" ref={root}>
      <div className="jr-stage" aria-label="Replay of a judge publishing scores">
        <div className={`jr-phone${sample.pressed ? " is-pressed" : ""}`}>
          <div className="jr-phone-inner">
            <div className="jr-url"><span>dhafra7.com/judge</span></div>
            <div className="jr-sheet">
              <header>
                <span className="step">{challengeNumber}</span>
                <h3>{sample.challenge.title}</h3>
                <span className={`badge ${sample.phoneFinal ? "final" : "scheduled"}`}>{sample.phoneFinal ? "Final" : "Scheduled"}</span>
              </header>
              <div className="jr-rows">
                {teams.map((team, i) => {
                  const active = sample.activeRow === i;
                  return (
                    <div className="jr-row" key={team.id}>
                      <TeamMascot emirate={team.emirate} size={22} />
                      <span>{team.emirate}</span>
                      <b className={active ? "is-active" : ""}>
                        {sample.typed[i] ?? ""}
                        {active && <i className="jr-caret" style={{ opacity: sample.activeLength === String(replay.raw[i]).length ? 0 : undefined }} />}
                      </b>
                    </div>
                  );
                })}
              </div>
              <footer>
                <p className="success" data-open={sample.noteOpen || undefined}>Published. The leaderboard has updated.</p>
                <button type="button" tabIndex={-1} aria-hidden="true">{sample.phoneFinal ? "Publish changes" : "Publish to leaderboard"}</button>
              </footer>
            </div>
          </div>
        </div>
        <div className={`jr-connector${sample.connector ? " is-live" : ""}`} aria-hidden="true"><i key={`${sample.beat.index}-${sample.phoneFinal}`} /></div>
        <div className="jr-board">
          <header>
            <h3>Leaderboard</h3>
            <span>Round 1: Liwa</span>
          </header>
          <MiniBoard standings={sample.standings} ranked={sample.ranked} codes />
          <footer>
            {sample.challenges.map((challenge) => (
              <span key={challenge.id}>
                <span className="jr-chip-label"><span className="jr-chip-code">C{challenge.order}</span> <span className="jr-chip-title">{challenge.title}</span></span>
                <b className={`badge ${challenge.status}`}>{challenge.status === "final" ? "Final" : "Scheduled"}</b>
              </span>
            ))}
          </footer>
        </div>
      </div>
      <div className="jr-control">
        <p><span className="badge simulation">Replay</span> Sample scores. The ranks and points come from the site's own scoring code.</p>
        <button type="button" aria-pressed={!userPlay} onClick={toggle}>{userPlay ? "Pause" : "Play"}</button>
      </div>
    </div>
  );
}
