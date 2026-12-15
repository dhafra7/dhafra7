// Scoring rules for Dhafra7.
// Each challenge ranks the seven teams. 1st = 7 points, 2nd = 6 ... 7th = 1.
// Ties share the same rank and the same points (standard competition ranking).
// Season table = sum of points over all final challenges; tie-break on
// number of 1st places, then 2nd places.

import type { Challenge, ChallengeResult, ResultEntry, ScoringMode, Standing, Team } from "./types";

export const POINTS_FOR_RANK = (rank: number) => Math.max(0, 8 - rank);

export function rankEntries(mode: ScoringMode, raw: { teamId: string; raw: number }[]): ResultEntry[] {
  // Lower is better for time and for a direct "place" entry; higher for points.
  const better = (a: number, b: number) => (mode === "points" ? b - a : a - b);
  const sorted = [...raw].sort((a, b) => better(a.raw, b.raw));
  const out: ResultEntry[] = [];
  let lastRaw: number | null = null;
  let lastRank = 0;
  sorted.forEach((e, i) => {
    const rank = lastRaw !== null && e.raw === lastRaw ? lastRank : i + 1;
    lastRaw = e.raw;
    lastRank = rank;
    out.push({ teamId: e.teamId, raw: e.raw, rank, points: POINTS_FOR_RANK(rank) });
  });
  return out;
}

export function computeStandings(teams: Team[], challenges: Challenge[], results: ChallengeResult[]): Standing[] {
  const finalIds = new Set(challenges.filter((c) => c.status === "final").map((c) => c.id));
  const byTeam = new Map<string, Standing>();
  for (const t of teams) {
    byTeam.set(t.id, {
      teamId: t.id,
      emirate: t.emirate,
      teamName: t.name,
      points: 0,
      firsts: 0,
      seconds: 0,
      perChallenge: {},
      position: 0,
    });
  }
  for (const r of results) {
    if (!finalIds.has(r.challengeId)) continue;
    for (const e of r.entries) {
      const s = byTeam.get(e.teamId);
      if (!s) continue;
      s.points += e.points;
      s.perChallenge[r.challengeId] = e.points;
      if (e.rank === 1) s.firsts += 1;
      if (e.rank === 2) s.seconds += 1;
    }
  }
  const list = [...byTeam.values()].sort(
    (a, b) => b.points - a.points || b.firsts - a.firsts || b.seconds - a.seconds || a.emirate.localeCompare(b.emirate),
  );
  // Teams level on points, firsts and seconds share a position, like ties within a challenge.
  list.forEach((s, i) => {
    const prev = list[i - 1];
    const level = prev && prev.points === s.points && prev.firsts === s.firsts && prev.seconds === s.seconds;
    s.position = level ? prev.position : i + 1;
  });
  return list;
}

export function formatRaw(mode: ScoringMode, raw: number): string {
  if (mode === "time") {
    const m = Math.floor(raw / 60);
    const s = raw - m * 60;
    return m > 0 ? `${m}:${s.toFixed(1).padStart(4, "0")}` : `${s.toFixed(1)}s`;
  }
  if (mode === "points") return `${raw} pts`;
  return `${raw}${["st", "nd", "rd"][raw - 1] ?? "th"}`;
}
