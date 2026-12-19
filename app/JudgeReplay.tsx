"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import MiniBoard from "@/components/MiniBoard";
import { TeamMascot } from "@/components/EmirateIcon";
import { useT } from "@/components/LangProvider";
import { EMIRATE_CODE } from "@/lib/brand";
import { emirateName } from "@/lib/i18n";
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
    pressed: elapsed >= beat.pressStart && elapsed < beat.pressEnd,
    connector: elapsed >= beat.pressEnd && elapsed < beat.pressEnd + 600,
  };
}

const finalSample = () => sampleAt(LOOP_MS - 1);

function StatusBar() {
  return (
    <div className="iphone-status">
      <div className="iphone-clock">3:45</div>
      <div className="iphone-island"><div className="iphone-camera" /></div>
      <svg width="76" height="14" viewBox="0 0 76 14" aria-hidden="true">
        <g fill="#000">
          <rect y="8" width="3.5" height="4.8" rx="1" />
          <rect x="4.9" y="5.7" width="3.5" height="7.1" rx="1" />
          <rect x="9.8" y="3.35" width="3.5" height="9.45" rx="1" />
          <rect x="14.7" y="1.2" width="3.5" height="11.6" rx="1" />
          <path d="M24 4.9Q32.4 -2.7 41 4.9L39 7Q32.6 1.1 26 7ZM27 8Q32.6 2.9 38 8L36 10Q32.6 7 29 10ZM30 11.1Q32.6 8.8 35 11.1L32.5 13.6Z" />
          <rect x="47" y="1" width="25" height="12" rx="3.8" fill="none" stroke="#989898" strokeWidth="1.1" />
          <rect x="48.6" y="2.6" width="21.8" height="8.8" rx="2.2" />
          <path d="M73.5 4.7Q77 7 73.5 9.3" fill="#959595" />
        </g>
      </svg>
    </div>
  );
}

// A replay of one round: a judge's phone fills in a result per team, publishes, and the leaderboard reorders.
// It plays only while on screen. With reduced motion it shows the final table until the visitor presses Play.
export default function JudgeReplay() {
  const t = useT();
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

  const challengeNumber = `C${sample.challenge.order}`;
  const replay = REPLAY[sample.beat.index];
  const finalCount = sample.challenges.filter((challenge) => challenge.status === "final").length;

  return (
    <div className="jr" ref={root}>
      <div className="jr-head" data-reveal="">
        <p className="eyebrow">{t("The working product")}</p>
        <h2 id="demo-title">{t("A judge's phone changes the big screen")}</h2>
        <p className="home-lead">{t("A local judge types the results and presses Publish. The leaderboard updates within seconds.")}</p>
      </div>

      <div className="jr-phone" aria-hidden="true">
        <div className={`iphone${sample.pressed ? " is-pressed" : ""}`}>
          <i className="iphone-key iphone-action" />
          <i className="iphone-key iphone-up" />
          <i className="iphone-key iphone-down" />
          <i className="iphone-key iphone-lock" />
          <div className="iphone-rim" />
          <i className="iphone-band" />
          <i className="iphone-band iphone-band-r" />
          <div className="iphone-glass" />
          <i className="iphone-ear" />
          <div className="iphone-screen">
            <StatusBar />
            <div className="iphone-app">
              <div className="jr-sheet">
                <header>
                  <span className="step">{challengeNumber}</span>
                  <h3>{t(sample.challenge.title)}</h3>
                  <span className={`badge ${sample.phoneFinal ? "final" : "scheduled"}`}>{t(sample.phoneFinal ? "Final" : "Scheduled")}</span>
                </header>
                <div className="jr-rows">
                  {teams.map((team, i) => {
                    const active = sample.activeRow === i;
                    return (
                      <div className="jr-row" key={team.id}>
                        <TeamMascot emirate={team.emirate} size={32} />
                        <span className="jr-name">{emirateName(team.emirate, t.lang)}</span>
                        <span className="jr-code">{EMIRATE_CODE[team.emirate]}</span>
                        <b className={active ? "is-active" : ""}>
                          {sample.typed[i] ?? ""}
                          {active && <i className="jr-caret" style={{ opacity: sample.activeLength === String(replay.raw[i]).length ? 0 : undefined }} />}
                        </b>
                      </div>
                    );
                  })}
                </div>
                <footer>
                  <p className="jr-note" data-open={sample.phoneFinal || undefined}>{t("Published")}</p>
                  <button type="button" tabIndex={-1} aria-hidden="true">{sample.phoneFinal ? t("Publish changes") : <><span className="jr-long">{t("Publish to leaderboard")}</span><span className="jr-short">{t("Publish")}</span></>}</button>
                </footer>
              </div>
            </div>
            <i className="iphone-home" />
          </div>
        </div>
      </div>

      <div className={`jr-board${sample.connector ? " is-live" : ""}`}>
        <header>
          <h3>{t("Leaderboard")}</h3>
          <span className="jr-round">{t("Round 1: Liwa")}</span>
          <span className="jr-final-count">{t("{n} of {total} challenges final", { n: finalCount, total: 3 })}</span>
        </header>
        <MiniBoard standings={sample.standings} ranked={sample.ranked} codes />
      </div>

      <div className="jr-control">
        <p><span className="badge simulation">{t("Replay")}</span> {t("Sample scores, ranked by the site's own scoring code.")}</p>
        <button type="button" aria-pressed={!userPlay} onClick={toggle}>{t(userPlay ? "Pause" : "Play")}</button>
      </div>

      <div className="jr-actions actions">
        <Link className="btn light" href="/judges">{t("Try it yourself")} <Arrow /></Link>
        <Link className="go" href="/experience">{t("Watch the 3-minute demo")} <Arrow /></Link>
      </div>
    </div>
  );
}
