import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore } from "@/lib/store";
import { digitsText } from "@/lib/text";
import { rankEntries } from "@/lib/scoring";
import type { Challenge, ChallengeResult, Judge, Team } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Body {
  pin: string;
  challengeId: string;
  entries: { teamId: string; raw: number }[];
  finalise: boolean; // true = publish to the season table; false = save as a draft (status "live"), not counted
}

export const POST = wrap(async (req) => {
  const b = await readJson<Body>(req);
  if (!b) return bad("Invalid JSON");
  const store = getStore();
  const many = await store.listMany(["judge", "challenge", "team"]);
  const judge = (many.judge as Judge[]).find((j) => j.pin === digitsText(b.pin, 20));
  if (!judge) return bad("PIN not recognised", 401);
  if (!judge.challengeIds.includes(b.challengeId)) return bad("You are not the judge for this challenge", 403);
  const challenge = (many.challenge as Challenge[]).find((c) => c.id === b.challengeId) ?? null;
  if (!challenge) return bad("Challenge not found", 404);
  const teams = many.team as Team[];
  const teamIds = new Set(teams.map((t) => t.id));

  // Reject a bad entry instead of dropping it, so a judge never thinks a typo was saved.
  const entries = Array.isArray(b.entries) ? b.entries : [];
  if (entries.some((e) => !teamIds.has(e?.teamId))) return bad("A result names a team that is not in this round");
  const asNumber = (v: unknown) => { const s = digitsText(v, 20); return s !== "" && Number.isFinite(Number(s)) ? Number(s) : null; };
  const wrong = entries.find((e) => asNumber(e.raw) === null);
  if (wrong) return bad(`${teams.find((t) => t.id === wrong.teamId)?.emirate ?? "A team"}: the result must be a number`);
  const clean = entries.map((e) => ({ teamId: e.teamId, raw: asNumber(e.raw)! }));
  if (clean.length === 0) return bad("Enter at least one team's result");
  if (new Set(clean.map((e) => e.teamId)).size !== clean.length) return bad("Each team can have only one result");
  if (challenge.scoringMode === "points" && clean.some((e) => e.raw < 0 || e.raw > 100)) return bad("Scores must be 0 to 100");
  if (challenge.scoringMode === "time" && clean.some((e) => e.raw <= 0)) return bad("Times must be above zero");
  if (challenge.scoringMode === "rank" && clean.some((e) => e.raw < 1 || e.raw > 7)) return bad("Places must be 1 to 7");
  if (b.finalise && clean.length !== teams.length) return bad(`All ${teams.length} teams need a result before you publish`);

  const result: ChallengeResult = {
    id: challenge.id,
    challengeId: challenge.id,
    entries: rankEntries(challenge.scoringMode, clean),
    enteredBy: judge.name,
    enteredAt: new Date().toISOString(),
  };
  const status = b.finalise ? "final" : "live";
  const updatedChallenge: Challenge = { ...challenge, status };
  await store.putMany([{ kind: "result", record: result }, { kind: "challenge", record: updatedChallenge }]);
  return ok({ result, status });
});
