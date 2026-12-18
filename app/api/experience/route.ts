import { randomInt } from "crypto";
import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore, newId } from "@/lib/store";
import { computeStandings, rankEntries } from "@/lib/scoring";
import { EMIRATES, type Challenge, type ChallengeResult, type Emirate, type ResultEntry, type Team } from "@/lib/types";
import { normaliseCode, type FanPass } from "@/lib/fanpass";

export const dynamic = "force-dynamic";

// "Experience the Championship": a two-episode simulated season.
// Episode 1 at Liwa: the visitor plays The Well Run (time, lower wins).
// Episode 2 at Dalma Island: the visitor plays Pearl Dive (oysters, higher wins).
// Six rival teams are simulated. Each episode is ranked by the same scoring code the
// judges use (rankEntries), and the season table adds both episodes (computeStandings).
// Plays are stored apart from official results, so visitors never change the real leaderboard.

interface Play {
  id: string;
  passCode: string;
  emirate: Emirate;
  episode: 1 | 2;
  score: number; // episode 1: seconds; episode 2: oysters
  misses: number; // dropped cans or blackouts
  prevPlayId?: string;
  entries: ResultEntry[]; // this episode
  standings: ReturnType<typeof computeStandings>; // season so far
  playedAt: string;
}

const EPISODES: Challenge[] = [
  { id: "ep1", roundId: "practice", order: 1, title: "Episode 1, Liwa: The Well Run", type: "Physical", description: "", judgeRole: "Scoring engine", scoringMode: "time", unit: "seconds to fill the tank", status: "final" },
  { id: "ep2", roundId: "practice", order: 2, title: "Episode 2, Dalma Island: Pearl Dive", type: "Heritage skill", description: "", judgeRole: "Scoring engine", scoringMode: "points", unit: "oysters landed", status: "final" },
];

const tenth = (n: number) => Math.round(n * 10) / 10;

function teamsFor(emirate: Emirate): Team[] {
  return EMIRATES.map((e, i) => ({
    id: `t${i + 1}`, emirate: e, name: e === emirate ? `Team ${e} (you)` : `Team ${e} (simulated)`,
    captainName: "", captainContact: "", members: [], placeholder: true, registeredAt: "",
  }));
}

function cup(plays: Play[], episode: 1 | 2) {
  const lowerWins = episode === 1;
  return EMIRATES.map((emirate) => {
    const mine = plays.filter((p) => p.emirate === emirate && (p.episode ?? 1) === episode);
    const scores = mine.map((p) => p.score ?? (p as unknown as { seconds: number }).seconds);
    const best = scores.length ? (lowerWins ? Math.min(...scores) : Math.max(...scores)) : null;
    return { emirate, plays: mine.length, best };
  }).sort((a, z) => (a.best === null ? 1 : 0) - (z.best === null ? 1 : 0) || (lowerWins ? (a.best ?? 0) - (z.best ?? 0) : (z.best ?? 0) - (a.best ?? 0)) || z.plays - a.plays);
}

export const GET = wrap(async () => {
  const plays = await getStore().list<Play>("experience");
  return ok({ cup: cup(plays, 1), cup2: cup(plays, 2), totalPlays: plays.length });
});

export const POST = wrap(async (req) => {
  const b = await readJson<{ passCode: string; episode?: number; seconds?: number; oysters?: number; drops?: number; blackouts?: number; prevPlayId?: string }>(req);
  if (!b) return bad("Invalid JSON");
  const store = getStore();
  const pass = await store.get<FanPass>("fanpass", normaliseCode(b.passCode ?? ""));
  if (!pass) return bad("Make a fan pass first", 404);
  const teams = teamsFor(pass.emirate);
  const youId = teams.find((t) => t.emirate === pass.emirate)!.id;
  const episode = Number(b.episode ?? 1) === 2 ? 2 : 1;
  const playedAt = new Date().toISOString();

  let play: Play;
  if (episode === 1) {
    const seconds = tenth(Number(b.seconds));
    if (!Number.isFinite(seconds) || seconds < 10 || seconds > 200) return bad("Game time must be 10 to 200 seconds");
    // Rivals: a spread of times around a good run, so a strong player can win and a slow one will not.
    const raw = teams.map((t) => ({ teamId: t.id, raw: t.id === youId ? seconds : tenth(32 + randomInt(0, 260) / 10) }));
    const entries = rankEntries("time", raw);
    const results: ChallengeResult[] = [{ id: "ep1", challengeId: "ep1", entries, enteredBy: "Game", enteredAt: playedAt }];
    play = { id: newId("P") + randomInt(10, 99), passCode: pass.id, emirate: pass.emirate, episode: 1, score: seconds, misses: clampMisses(b.drops), entries, standings: computeStandings(teams, EPISODES.slice(0, 1), results), playedAt };
  } else {
    const prev = b.prevPlayId ? await store.get<Play>("experience", b.prevPlayId) : null;
    if (!prev || prev.passCode !== pass.id || (prev.episode ?? 1) !== 1) return bad("Play Episode 1 first", 409);
    const oysters = Math.floor(Number(b.oysters));
    if (!Number.isFinite(oysters) || oysters < 0 || oysters > 60) return bad("Oysters must be 0 to 60");
    const raw = teams.map((t) => ({ teamId: t.id, raw: t.id === youId ? oysters : 10 + randomInt(0, 15) }));
    const entries = rankEntries("points", raw);
    const results: ChallengeResult[] = [
      { id: "ep1", challengeId: "ep1", entries: prev.entries, enteredBy: "Game", enteredAt: prev.playedAt },
      { id: "ep2", challengeId: "ep2", entries, enteredBy: "Game", enteredAt: playedAt },
    ];
    play = { id: newId("P") + randomInt(10, 99), passCode: pass.id, emirate: pass.emirate, episode: 2, score: oysters, misses: clampMisses(b.blackouts), prevPlayId: prev.id, entries, standings: computeStandings(teams, EPISODES, results), playedAt };
  }
  await store.put("experience", play);
  const plays = await store.list<Play>("experience");
  return ok({ play, challenges: EPISODES.slice(0, episode), cup: cup(plays, episode), totalPlays: plays.length }, 201);
});

function clampMisses(v: unknown) {
  return Math.max(0, Math.min(20, Math.floor(Number(v) || 0)));
}
