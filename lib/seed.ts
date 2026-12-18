// The disclosed simulated round.
// Round 1 of Dhafra7 is simulated inside the real Liwa International Festival
// (11 Dec 2026 to 2 Jan 2027, Tal Moreeb, Al Dhafra). Coordinates are real
// (approximate centre of the Tal Moreeb festival ground). Team names, judges,
// shifts and results are placeholders. Nothing here has been staged for real.

import { CREW_RATE_AED } from "./impact";
import type { Challenge, Judge, Round, Shift, Team } from "./types";
import { EMIRATES } from "./types";

export const ROUND_ID = "r1";

export function seedRound(): Round {
  return {
    id: ROUND_ID,
    number: 1,
    name: "Round 1: Liwa",
    festival: "Liwa International Festival 2027",
    venue: "Tal Moreeb festival ground",
    town: "Liwa, Al Dhafra Region, Abu Dhabi",
    lat: 22.983,
    lng: 53.783,
    startsOn: "2026-12-18",
    endsOn: "2026-12-19",
    isSimulation: true,
    simulationNote:
      "This round is a disclosed simulation built for Milestone 3 of the Tatweer Hackathon. The festival, dates, venue and coordinates are real and public. The teams, judges, scores, shifts and souq list are placeholders. No real event has been staged.",
  };
}

export function seedChallenges(): Challenge[] {
  return [
    {
      id: "c1",
      roundId: ROUND_ID,
      order: 1,
      title: "The Well Run",
      type: "Physical",
      description:
        "What they do: One player pulls water from a well with a rope and bucket. Two players carry it in cans up a sand dune. They pour it into a big clear tank.\nHow to win: The first team to fill the tank to 150 litres wins. Spilled water is lost. Dropping a can costs 10 seconds.\nWhy it's fun to watch: You can see every tank fill up, side by side. This is how Liwa got its water long ago.",
      judgeRole: "Head marshal, with a youth crew helper at each tank",
      scoringMode: "time",
      unit: "seconds to fill 150 L (if time runs out: 900, plus 5 for each litre missing)",
      status: "scheduled",
    },
    {
      id: "c2",
      roundId: ROUND_ID,
      order: 2,
      title: "Raise the Arish",
      type: "Heritage skill",
      description:
        "What they do: A local master teaches each team for 10 minutes. Then the team builds a small house from palm trunks and leaves, called an arish. Liwa families once lived in houses like this.\nHow to win: The fastest team wins, but the master checks every house. Loose knots and parts that move in a wind test add time.\nWhy it's fun to watch: Seven houses go up at once. Then the wind test shows which ones are strong.",
      judgeRole: "Palm-frond master from the Liwa heritage village",
      scoringMode: "time",
      unit: "seconds to build, with penalties added",
      status: "scheduled",
    },
    {
      id: "c3",
      roundId: ROUND_ID,
      order: 3,
      title: "Firepit Machboos",
      type: "Cooking",
      description:
        "What they do: Each team gets AED 150 and 10 minutes to shop at a market of Liwa farmers. Then they cook machboos over an open fire in 75 minutes.\nHow to win: Three Liwa cooks taste every dish without knowing whose it is. The best score wins. Visitors vote too, and their favourite gets 5 extra points.\nWhy it's fun to watch: You smell the fires, watch the teams race, and taste and vote yourself.",
      judgeRole: "Three Liwa cooks, plus a visitors' vote",
      scoringMode: "points",
      unit: "tasting score out of 30, plus visitor bonus, minus penalties",
      status: "scheduled",
    },
  ];
}

export function seedTeams(): Team[] {
  const now = new Date().toISOString();
  return EMIRATES.map((emirate, i) => ({
    id: `t${i + 1}`,
    emirate,
    name: `Team ${emirate}`,
    captainName: "Placeholder captain",
    captainContact: "",
    members: [],
    placeholder: true,
    registeredAt: now,
  }));
}

export function seedJudges(): Judge[] {
  return [
    {
      id: "j1",
      name: "Well Run head marshal",
      role: "Head marshal, Liwa Sports Club (simulated)",
      pin: process.env.JUDGE_PIN_TIMING || "1111",
      challengeIds: ["c1"],
    },
    {
      id: "j2",
      name: "Palm-frond master",
      role: "Palm-frond craft master, Liwa heritage village (simulated)",
      pin: process.env.JUDGE_PIN_NAVIGATOR || "2222",
      challengeIds: ["c2"],
    },
    {
      id: "j3",
      name: "Cook-off head judge",
      role: "Liwa cook who leads the blind tasting (simulated)",
      pin: process.env.JUDGE_PIN_MAJLIS || "3333",
      challengeIds: ["c3"],
    },
  ];
}

export function seedShifts(): Shift[] {
  // Times are Gulf Standard Time (UTC+4), stored as ISO with offset.
  const mk = (id: string, role: Shift["role"], title: string, day: string, from: string, to: string, location: string, capacity: number, code: string): Shift => ({
    id,
    roundId: ROUND_ID,
    role,
    title,
    startsAt: `${day}T${from}:00+04:00`,
    endsAt: `${day}T${to}:00+04:00`,
    location,
    capacity,
    hourlyRateAed: CREW_RATE_AED,
    checkinCode: code,
  });
  return [
    mk("s1", "Usher", "Arrival and team parade", "2026-12-18", "14:00", "18:00", "Main gate, Tal Moreeb ground", 6, "GATE18"),
    mk("s2", "Marshal assistant", "Well Run tanks and lanes", "2026-12-18", "14:30", "16:00", "Well Run dune lanes", 4, "LANE18"),
    mk("s3", "Camera assistant", "Raise the Arish follow cams", "2026-12-18", "15:45", "18:00", "Arish build area", 3, "STAR18"),
    mk("s4", "Souq staff", "Dhafra7 Souq, evening session", "2026-12-18", "17:00", "22:00", "Dhafra7 Souq, heritage market side", 5, "SOUQ18"),
    mk("s5", "Social presenter", "Machboos cook clips", "2026-12-19", "16:45", "20:00", "Firepit kitchen", 2, "CLIP19"),
    mk("s6", "Usher", "Results and podium", "2026-12-19", "18:00", "21:00", "Main stage", 6, "STAGE19"),
  ];
}

export function seedRecords(): { kind: string; id: string; data: unknown }[] {
  const out: { kind: string; id: string; data: unknown }[] = [];
  const r = seedRound();
  out.push({ kind: "round", id: r.id, data: r });
  for (const c of seedChallenges()) out.push({ kind: "challenge", id: c.id, data: c });
  for (const t of seedTeams()) out.push({ kind: "team", id: t.id, data: t });
  for (const j of seedJudges()) out.push({ kind: "judge", id: j.id, data: j });
  for (const s of seedShifts()) out.push({ kind: "shift", id: s.id, data: s });
  return out;
}
