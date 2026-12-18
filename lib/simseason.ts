// The simulated two-episode season behind /experience ("Predict, then watch live").
// Shared by the server (which decides results) and the browser (which replays them).
// Nothing here is a real result: rival performances are generated, and labelled as simulated.

import type { ScoringMode } from "./types";

export type SimKind = "race" | "count" | "tasting";

export interface SimChallenge {
  id: string;
  title: string;
  how: string; // one short line: how to win
  mode: ScoringMode; // time: lower wins; points: higher wins
  kind: SimKind;
  unit: string; // shown on the live bars, e.g. "L", "%", "m", "oysters"
  target?: number; // race: the finish (150 L, 100 %, 500 m)
  lo: number; // range of simulated results
  hi: number;
  clock: number; // race-clock length in seconds for count and tasting challenges
  outOf?: number; // tasting: score out of
}

export interface SimEpisode {
  number: 1 | 2;
  place: string;
  festival: string;
  challenges: SimChallenge[];
}

export const SIM_EPISODES: SimEpisode[] = [
  {
    number: 1,
    place: "Liwa",
    festival: "Liwa International Festival",
    challenges: [
      { id: "l1", title: "The Well Run", how: "First team to fill 150 litres", mode: "time", kind: "race", unit: "L", target: 150, lo: 400, hi: 560, clock: 0 },
      { id: "l2", title: "Raise the Arish", how: "Fastest strong arish, after the wind test", mode: "time", kind: "race", unit: "%", target: 100, lo: 1250, hi: 1800, clock: 0 },
      { id: "l3", title: "Firepit Machboos", how: "Best blind tasting score", mode: "points", kind: "tasting", unit: "pts", lo: 15, hi: 29, clock: 75 * 60, outOf: 30 },
    ],
  },
  {
    number: 2,
    place: "Dalma Island",
    festival: "Historic Dalma Race Festival",
    challenges: [
      { id: "d1", title: "Pearl Dive Relay", how: "Most oysters landed in 20 minutes", mode: "points", kind: "count", unit: "oysters", lo: 18, hi: 42, clock: 20 * 60 },
      { id: "d2", title: "Dhow Rowing Sprint", how: "First boat over 500 metres", mode: "time", kind: "race", unit: "m", target: 500, lo: 230, hi: 330, clock: 0 },
      { id: "d3", title: "Hammour on the Grill", how: "Best blind tasting score", mode: "points", kind: "tasting", unit: "pts", lo: 15, hi: 29, clock: 45 * 60, outOf: 30 },
    ],
  },
];

export interface SimEvent {
  challengeId: string;
  teamId: string;
  at: number; // seconds on the race clock
  text: string; // e.g. "drops a can. 10 seconds added."
}

export const PICK_POINTS = 3; // right winner
export const OWN_TEAM_BONUS = 1; // you picked your own team, and it won

export function fmtClock(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}
