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
      title: "The Well Run",
      type: "Physical",
      description:
        "Before taps, Liwa's water came up from wells at the foot of the dunes, one bucket at a time. One team member hauls a 10 L bucket from a mock well by rope and pulley; two carriers take turns running full jerrycans up a 30 m dune lane into a clear tank. First to the 150 L line stops the clock (15-minute cap). Spilled water is lost, and leaving the lane or dropping a jerrycan means a 10-second freeze in the penalty box.",
      judgeRole: "Head marshal with a youth-crew marshal at every tank",
      scoringMode: "time",
      unit: "seconds to the 150 L line (at the 15-min cap: 900 + 5 per litre short)",
      status: "scheduled",
    },
    {
      id: "c2",
      roundId: ROUND_ID,
      order: 2,
      title: "Raise the Arish",
      type: "Heritage skill",
      description:
        "Liwa's families once lived in houses made from their own date palms. After a 10-minute lesson from a master, each team builds a palm-frond arish from the same kit of trunks, frond poles, woven mats and coir rope, then rings its bell (30-minute cap). Then come the penalties, live: +30 s for every lashing the master can pull loose, +1 min for every mat or pole that moves in a 20-second shamal wind test, +1 min if the team can't all sit inside in the shade.",
      judgeRole: "Palm-frond master from the Liwa heritage village",
      scoringMode: "time",
      unit: "build time in seconds, penalties included",
      status: "scheduled",
    },
    {
      id: "c3",
      roundId: ROUND_ID,
      order: 3,
      title: "Firepit Machboos",
      type: "Cooking",
      description:
        "A 10-minute market run with AED 150 in tokens at a table stocked by Liwa farms and village vendors, then 75 minutes to cook machboos over fire. Each team's local mentor can be called in once for 2 minutes, at a cost of 3 points. At lids down, the chicken is probed on camera (under 74\u00b0C scores zero for chicken), three Liwa cooks taste blind, and the visitors' favourite earns a 5-point bonus.",
      judgeRole: "Three Liwa cooks tasting blind, plus the visitors' vote",
      scoringMode: "points",
      unit: "blind tasting out of 30, plus visitor bonus, minus penalties",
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
    hourlyRateAed: 40,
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
