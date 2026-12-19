import { randomInt } from "crypto";
import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore, newId } from "@/lib/store";
import { text } from "@/lib/text";
import { computeStandings, rankEntries } from "@/lib/scoring";
import { EMIRATES, type Challenge, type ChallengeResult, type Emirate, type Team } from "@/lib/types";
import { normaliseCode, type FanPass } from "@/lib/fanpass";
import { OWN_TEAM_BONUS, PICK_POINTS, SIM_EPISODES, type SimEvent } from "@/lib/simseason";

export const dynamic = "force-dynamic";

// "Predict, then watch live": a two-episode simulated season.
// 1. The fan locks a winner pick for each challenge of an episode.
// 2. Only then does the server decide the simulated results, ranked by the same scoring
//    code the judges use (rankEntries), with the season table from computeStandings.
// 3. The browser replays the episode as a live broadcast.
// Records are kept apart from official results, so visitors never change the real leaderboard.

interface Prediction {
  id: string;
  passCode: string;
  emirate: Emirate;
  episode: 1 | 2;
  prevId?: string;
  picks: Record<string, Emirate>;
  results: ChallengeResult[]; // this episode
  events: SimEvent[];
  standings: ReturnType<typeof computeStandings>; // season so far
  pickPoints: number; // this episode
  seasonPickPoints: number;
  createdAt: string;
}

const KIND = "prediction";

function teamsFor(emirate: Emirate): Team[] {
  return EMIRATES.map((e, i) => ({
    id: `t${i + 1}`, emirate: e, name: e === emirate ? `Team ${e} (your team)` : `Team ${e} (simulated)`,
    captainName: "", captainContact: "", members: [], placeholder: true, registeredAt: "",
  }));
}

function asChallenges(): Challenge[] {
  return SIM_EPISODES.flatMap((ep) => ep.challenges).map((c, i) => ({
    id: c.id, roundId: `sim${i < 3 ? 1 : 2}`, order: i + 1, title: c.title, type: "Physical", description: c.how,
    judgeRole: "Simulated", scoringMode: c.mode, unit: c.unit, status: "final",
  }));
}

/** Fans' league: real prediction points by emirate, from everyone who played. Only a pass's first play of each episode counts, so replays add nothing. */
async function league() {
  const first = new Map<string, Prediction>();
  for (const p of (await getStore().list<Prediction>(KIND)).sort((a, z) => a.createdAt.localeCompare(z.createdAt))) {
    const key = `${p.passCode}:${p.episode}`;
    if (!first.has(key)) first.set(key, p);
  }
  const all = [...first.values()];
  const rows = EMIRATES.map((emirate) => {
    const mine = all.filter((p) => p.emirate === emirate);
    return { emirate, fans: new Set(mine.map((p) => p.passCode)).size, points: mine.reduce((t, p) => t + p.pickPoints, 0) };
  });
  return { league: rows.sort((a, z) => z.points - a.points || z.fans - a.fans), totalFans: new Set(all.map((p) => p.passCode)).size };
}

export const GET = wrap(async () => ok(await league()));

export const POST = wrap(async (req) => {
  const b = await readJson<{ passCode: string; episode?: number; picks?: Record<string, string>; prevId?: string }>(req);
  if (!b) return bad("Invalid JSON");
  const store = getStore();
  const pass = await store.get<FanPass>("fanpass", normaliseCode(text(b.passCode, 300)));
  if (!pass) return bad("Make a fan pass first", 404);
  const episode = Number(b.episode ?? 1) === 2 ? 2 : 1;
  const ep = SIM_EPISODES[episode - 1];

  const picks: Record<string, Emirate> = {};
  for (const c of ep.challenges) {
    const p = b.picks && typeof b.picks === "object" ? b.picks[c.id] : undefined;
    if (!p || !EMIRATES.includes(p as Emirate)) return bad(`Pick a winner for ${c.title}`);
    picks[c.id] = p as Emirate;
  }

  let prev: Prediction | null = null;
  if (episode === 2) {
    const prevId = text(b.prevId, 40);
    prev = prevId ? await store.get<Prediction>(KIND, prevId) : null;
    if (!prev || prev.passCode !== pass.id || prev.episode !== 1) return bad("Finish the Liwa round first", 409);
  }

  const teams = teamsFor(pass.emirate);
  const byEmirate = new Map(teams.map((t) => [t.emirate, t.id]));
  const now = new Date().toISOString();
  const results: ChallengeResult[] = [];
  const events: SimEvent[] = [];

  // Results are decided here, after the picks are locked.
  for (const c of ep.challenges) {
    const raw = teams.map((t) => ({ teamId: t.id, raw: randomInt(c.lo, c.hi + 1) }));
    if (c.kind === "race") {
      // One or two penalties, already inside the final times.
      const n = randomInt(1, 3);
      for (let i = 0; i < n; i++) {
        const r = raw[randomInt(0, raw.length)];
        const add = c.id === "l1" ? 10 : c.id === "l2" ? 30 : 15;
        r.raw += add;
        const text = c.id === "l1" ? `drops a can. ${add} seconds added.` : c.id === "l2" ? `fails a knot check in the wind test. ${add} seconds added.` : `false start. ${add} seconds added.`;
        events.push({ challengeId: c.id, teamId: r.teamId, at: Math.round(r.raw * (0.35 + randomInt(0, 40) / 100)), text });
      }
    }
    results.push({ id: c.id, challengeId: c.id, entries: rankEntries(c.mode, raw), enteredBy: "Simulation", enteredAt: now });
  }

  let pickPoints = 0;
  for (const r of results) {
    const winners = r.entries.filter((e) => e.rank === 1).map((e) => e.teamId);
    const pickedId = byEmirate.get(picks[r.challengeId])!;
    if (winners.includes(pickedId)) {
      pickPoints += PICK_POINTS;
      if (picks[r.challengeId] === pass.emirate) pickPoints += OWN_TEAM_BONUS;
    }
  }

  const allResults = [...(prev?.results ?? []), ...results];
  const challenges = asChallenges().filter((c) => allResults.some((r) => r.challengeId === c.id));
  const rec: Prediction = {
    id: newId("S") + randomInt(10, 99),
    passCode: pass.id,
    emirate: pass.emirate,
    episode,
    prevId: prev?.id,
    picks,
    results,
    events,
    standings: computeStandings(teams, challenges, allResults),
    pickPoints,
    seasonPickPoints: (prev?.seasonPickPoints ?? 0) + pickPoints,
    createdAt: now,
  };
  await store.put(KIND, rec);
  return ok({ prediction: rec, teams: teams.map(({ id, emirate, name }) => ({ id, emirate, name })), challenges, ...(await league()) }, 201);
});
