// The disclosed simulated round.
// Round 1 of Dhafra7 is simulated inside the real Liwa International Festival
// (11 Dec 2026 to 2 Jan 2027, Tal Moreeb, Al Dhafra). Coordinates are real
// (approximate centre of the Tal Moreeb festival ground). Team names, judges,
// shifts and results are placeholders. Nothing here has been staged for real.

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
      title: "Moreeb sand-ascent relay",
      type: "Physical",
      description:
        "Relay up the Tal Moreeb face: each team member runs one marked lane to the next flag line. Fastest total team time wins.",
      judgeRole: "Timing marshal (Liwa Sports Club)",
      scoringMode: "time",
      unit: "team time in seconds",
      status: "scheduled",
    },
    {
      id: "c2",
      roundId: ROUND_ID,
      order: 2,
      title: "Night navigation by the stars",
      type: "Heritage skill",
      description:
        "Teams cross a marked 2 km dune course after dark using only the stars and a briefing from a Liwa navigator. Time to the finish lantern, with a 60-second penalty per missed checkpoint.",
      judgeRole: "Bedouin navigator from Liwa",
      scoringMode: "time",
      unit: "course time in seconds, penalties included",
      status: "scheduled",
    },
    {
      id: "c3",
      roundId: ROUND_ID,
      order: 3,
      title: "Firepit machboos cook-off",
      type: "Local knowledge or food",
      description:
        "A Liwa cook gives the teams a 15-minute lesson, then each team cooks machboos over an open fire in 60 minutes. A panel of local cooks and festival visitors taste every pot and score each team out of 100.",
      judgeRole: "Panel of Liwa cooks with festival visitors",
      scoringMode: "points",
      unit: "average tasting score out of 100",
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
      name: "Timing marshal",
      role: "Liwa Sports Club marshal (simulated)",
      pin: process.env.JUDGE_PIN_TIMING || "1111",
      challengeIds: ["c1"],
    },
    {
      id: "j2",
      name: "Liwa navigator",
      role: "Bedouin navigator, Liwa (simulated)",
      pin: process.env.JUDGE_PIN_NAVIGATOR || "2222",
      challengeIds: ["c2"],
    },
    {
      id: "j3",
      name: "Cook-off head judge",
      role: "Liwa cook who leads the tasting panel (simulated)",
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
    hourlyRateAed: 40,
    checkinCode: code,
  });
  return [
    mk("s1", "Usher", "Arrival and team parade", "2026-12-18", "14:00", "18:00", "Main gate, Tal Moreeb ground", 6, "GATE18"),
    mk("s2", "Marshal assistant", "Sand-ascent relay lanes", "2026-12-18", "15:00", "18:00", "Moreeb face, lane flags", 4, "LANE18"),
    mk("s3", "Camera assistant", "Night navigation follow cams", "2026-12-18", "18:30", "22:30", "Navigation course start", 3, "STAR18"),
    mk("s4", "Souq staff", "Dhafra7 Souq, evening session", "2026-12-18", "17:00", "22:00", "Dhafra7 Souq, heritage market side", 5, "SOUQ18"),
    mk("s5", "Social presenter", "Cook-off clips", "2026-12-19", "16:00", "20:00", "Firepit kitchen", 2, "CLIP19"),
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
