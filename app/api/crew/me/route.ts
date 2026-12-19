import { bad, ok, wrap } from "@/lib/api";
import { getStore } from "@/lib/store";
import type { CrewApplicant, Round, RosterEntry, Shift } from "@/lib/types";

export const dynamic = "force-dynamic";

// GET /api/crew/me?code=CREW-XXXX  -> the applicant's own record, roster and hours.
export const GET = wrap(async (req) => {
  const code = new URL(req.url).searchParams.get("code")?.trim().toUpperCase();
  if (!code) return bad("Missing code");
  const store = getStore();
  const a = await store.get<CrewApplicant>("applicant", code);
  if (!a) return bad("Crew code not found", 404);
  const [roster, shifts, rounds] = await Promise.all([store.list<RosterEntry>("roster"), store.list<Shift>("shift"), store.list<Round>("round")]);
  const simulation = rounds.some((r) => r.isSimulation); // only a test round offers its check-in code on screen
  const mine = roster.filter((r) => r.applicantId === a.id);
  const detail = mine.map((r) => {
    const s = shifts.find((x) => x.id === r.shiftId)!;
    const hours = (new Date(s.endsAt).getTime() - new Date(s.startsAt).getTime()) / 36e5;
    return {
      ...r,
      shift: { ...s, checkinCode: undefined },
      testCode: simulation ? s.checkinCode : undefined,
      hours,
      payAed: r.checkedInAt ? Math.round(hours * s.hourlyRateAed) : 0,
    };
  });
  const totals = {
    hoursWorked: detail.filter((d) => d.checkedInAt).reduce((n, d) => n + d.hours, 0),
    payAed: detail.reduce((n, d) => n + d.payAed, 0),
  };
  return ok({ applicant: { ...a, contact: a.contact ? "on file" : "", guardianContact: a.guardianContact ? "on file" : "" }, roster: detail, totals });
});
