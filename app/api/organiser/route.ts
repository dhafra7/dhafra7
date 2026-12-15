import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore } from "@/lib/store";
import type { Application, Challenge, ChallengeResult, CrewApplicant, Feedback, Judge, RosterEntry, Shift, Team } from "@/lib/types";

export const dynamic = "force-dynamic";

const PIN = () => process.env.ORGANISER_PIN || "7777";

// Organiser's season book. POST {pin, action}
//   action: "view" | "reset" | "release-team" | "reopen-challenge"
export const POST = wrap(async (req) => {
  const b = await readJson<{ pin: string; action: string; teamId?: string; challengeId?: string }>(req);
  if (!b || String(b.pin ?? "").trim() !== PIN()) return bad("Organiser PIN not recognised", 401);
  const store = getStore();

  if (b.action === "reset") {
    await store.reset();
  }
  if (b.action === "release-team" && b.teamId) {
    const t = await store.get<Team>("team", b.teamId);
    if (t) await store.put("team", { ...t, name: `Team ${t.emirate}`, captainName: "Placeholder captain", captainContact: "", members: [], placeholder: true });
  }
  if (b.action === "reopen-challenge" && b.challengeId) {
    const c = await store.get<Challenge>("challenge", b.challengeId);
    if (c) await store.put("challenge", { ...c, status: "live" });
  }

  const [teams, challenges, results, judges, applicants, shifts, roster, feedback, applications] = await Promise.all([
    store.list<Team>("team"),
    store.list<Challenge>("challenge"),
    store.list<ChallengeResult>("result"),
    store.list<Judge>("judge"),
    store.list<CrewApplicant>("applicant"),
    store.list<Shift>("shift"),
    store.list<RosterEntry>("roster"),
    store.list<Feedback>("feedback"),
    store.list<Application>("application"),
  ]);
  teams.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  challenges.sort((a, b) => a.order - b.order);
  shifts.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  applicants.sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
  feedback.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  applications.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return ok({ storage: store.mode, teams, challenges, results, judges, applicants, shifts, roster, feedback, applications });
});
