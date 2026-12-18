import { randomInt } from "crypto";
import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore, newId } from "@/lib/store";
import { computeStandings, rankEntries } from "@/lib/scoring";
import { EMIRATES, type Challenge, type ChallengeResult, type Emirate, type Team } from "@/lib/types";
import { normaliseCode, type FanPass } from "@/lib/fanpass";

export const dynamic = "force-dynamic";

// "Experience the Championship": a visitor plays a short game version of The Well Run
// for their emirate. Six simulated rival teams get times near the player's range.
// The result is ranked by the same scoring code the judges use (rankEntries and
// computeStandings), but kept in its own practice records, so visitors can never
// change the official leaderboard.

interface Play {
  id: string;
  passCode: string;
  emirate: Emirate;
  seconds: number;
  drops: number;
  standings: ReturnType<typeof computeStandings>;
  entries: ChallengeResult["entries"];
  playedAt: string;
}

const GAME: Challenge = {
  id: "game",
  roundId: "practice",
  order: 1,
  title: "The Well Run (game)",
  type: "Physical",
  description: "",
  judgeRole: "Scored by the Dhafra7 scoring engine",
  scoringMode: "time",
  unit: "seconds to fill the tank",
  status: "final",
};

function cup(plays: Play[]) {
  return EMIRATES.map((emirate) => {
    const mine = plays.filter((p) => p.emirate === emirate);
    const best = mine.length ? Math.min(...mine.map((p) => p.seconds)) : null;
    return { emirate, plays: mine.length, best };
  }).sort((a, z) => (a.best ?? 1e9) - (z.best ?? 1e9) || z.plays - a.plays);
}

export const GET = wrap(async () => {
  const plays = await getStore().list<Play>("experience");
  return ok({ cup: cup(plays), totalPlays: plays.length });
});

export const POST = wrap(async (req) => {
  const b = await readJson<{ passCode: string; seconds: number; drops?: number }>(req);
  if (!b) return bad("Invalid JSON");
  const store = getStore();
  const pass = await store.get<FanPass>("fanpass", normaliseCode(b.passCode ?? ""));
  if (!pass) return bad("Make a fan pass first", 404);
  const seconds = Math.round(Number(b.seconds) * 10) / 10;
  if (!Number.isFinite(seconds) || seconds < 10 || seconds > 200) return bad("Game time must be 10 to 200 seconds");
  const drops = Math.max(0, Math.min(20, Math.floor(Number(b.drops) || 0)));

  const teams: Team[] = EMIRATES.map((emirate, i) => ({
    id: `t${i + 1}`, emirate, name: emirate === pass.emirate ? `Team ${emirate} (you)` : `Team ${emirate} (simulated)`,
    captainName: "", captainContact: "", members: [], placeholder: true, registeredAt: "",
  }));
  // Rivals: a spread of times around a good run, so a strong player can win and a slow one will not.
  const raw = teams.map((t) => ({
    teamId: t.id,
    raw: t.emirate === pass.emirate ? seconds : Math.round((32 + randomInt(0, 260) / 10) * 10) / 10,
  }));
  const entries = rankEntries("time", raw);
  const result: ChallengeResult = { id: "game", challengeId: "game", entries, enteredBy: "Game", enteredAt: new Date().toISOString() };
  const standings = computeStandings(teams, [GAME], [result]);

  const play: Play = { id: newId("P") + randomInt(10, 99), passCode: pass.id, emirate: pass.emirate, seconds, drops, standings, entries, playedAt: result.enteredAt };
  await store.put("experience", play);
  const plays = await store.list<Play>("experience");
  return ok({ play, challenge: GAME, cup: cup(plays), totalPlays: plays.length }, 201);
});
