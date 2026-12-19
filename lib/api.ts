import { NextResponse } from "next/server";
import { getStore } from "./store";
import { computeStandings } from "./scoring";
import type { Challenge, ChallengeResult, Round, Team } from "./types";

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
  const [rounds, challenges, teams, results] = await Promise.all([
    store.list<Round>("round"),
    store.list<Challenge>("challenge"),
    store.list<Team>("team"),
    store.list<ChallengeResult>("result"),
  ]);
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
