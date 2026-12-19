import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore } from "@/lib/store";
import { digitsText } from "@/lib/text";
import type { Challenge, ChallengeResult, Judge, Team } from "@/lib/types";

export const dynamic = "force-dynamic";

// Judge sign-in by PIN. Returns the judge, their challenges, the teams and
// any result already entered, so the phone screen can be filled in one go.
export const POST = wrap(async (req) => {
  const b = await readJson<{ pin: unknown }>(req);
  const pin = digitsText(b?.pin, 20);
  if (!pin) return bad("Enter your PIN");
  const store = getStore();
  const many = await store.listMany(["judge", "challenge", "team", "result"]);
  const judge = (many.judge as Judge[]).find((j) => j.pin === pin);
  if (!judge) return bad("PIN not recognised", 401);
  const challenges = many.challenge as Challenge[];
  const teams = many.team as Team[];
  const results = many.result as ChallengeResult[];
  const mine = challenges.filter((c) => judge.challengeIds.includes(c.id)).sort((a, b) => a.order - b.order);
  teams.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  return ok({
    judge: { id: judge.id, name: judge.name, role: judge.role },
    challenges: mine,
    teams: teams.map((t) => ({ id: t.id, emirate: t.emirate, name: t.name })),
    results: results.filter((r) => judge.challengeIds.includes(r.challengeId)),
  });
});
