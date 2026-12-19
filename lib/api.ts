import { NextResponse } from "next/server";
import { getStore } from "./store";
import { computeStandings } from "./scoring";
import type { Challenge, ChallengeResult, RosterEntry, Round, Shift, Team } from "./types";

export const ok = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const bad = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

/** The request body as a JSON object, or null when it is malformed or not an object. */
export async function readJson<T>(req: Request): Promise<T | null> {
  try {
    const body: unknown = await req.json();
    return body && typeof body === "object" && !Array.isArray(body) ? (body as T) : null;
  } catch {
    return null;
  }
}

/** Everything the public pages need in one call. Judges' PINs are never included. */
export async function publicState() {
  const store = getStore();
  const many = await store.listMany(["round", "challenge", "team", "result"]);
  const rounds = many.round as Round[];
  const challenges = many.challenge as Challenge[];
  const teams = many.team as Team[];
  const results = many.result as ChallengeResult[];
  challenges.sort((a, b) => a.order - b.order);
  teams.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  const standings = computeStandings(teams, challenges, results);
  return {
    storage: store.mode,
    round: rounds[0] ?? null,
    challenges,
    teams: teams.map((t) => ({ ...t, captainContact: t.captainContact ? "on file" : "" })),
    results,
    standings,
    generatedAt: new Date().toISOString(),
  };
}

// A test round lets crew book before finishing the course.
export const isTestRound = async () => (await getStore().list<Round>("round")).some((r) => r.isSimulation);

/** The shift list as the crew pages show it: places taken per shift, check-in codes left out. */
export async function shiftList() {
  const store = getStore();
  const [shifts, roster, testRound] = await Promise.all([store.list<Shift>("shift"), store.list<RosterEntry>("roster"), isTestRound()]);
  shifts.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return {
    testRound,
    shifts: shifts.map((s) => ({
      ...s,
      checkinCode: undefined,
      booked: roster.filter((r) => r.shiftId === s.id).length,
    })),
  };
}

export function wrap(handler: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    try {
      return await handler(req);
    } catch (e) {
      console.error(e);
      return bad("Something went wrong. Please try again.", 500);
    }
  };
}
