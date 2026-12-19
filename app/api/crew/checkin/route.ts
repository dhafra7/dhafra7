import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore } from "@/lib/store";
import { digitsText, text } from "@/lib/text";
import type { CrewApplicant, RosterEntry, Shift } from "@/lib/types";

export const dynamic = "force-dynamic";

// The shift lead shows a check-in code on the day; the young person types it in.
export const POST = wrap(async (req) => {
  const b = await readJson<{ code: unknown; shiftId: unknown; checkinCode: unknown }>(req);
  const code = text(b?.code, 20).toUpperCase();
  const shiftId = text(b?.shiftId, 20);
  const checkinCode = digitsText(b?.checkinCode, 20).toUpperCase();
  if (!code || !shiftId || !checkinCode) return bad("Missing fields");
  const store = getStore();
  const [a, shift, entry] = await Promise.all([
    store.get<CrewApplicant>("applicant", code),
    store.get<Shift>("shift", shiftId),
    store.get<RosterEntry>("roster", `${shiftId}:${code}`),
  ]);
  if (!a) return bad("Crew code not found", 404);
  if (!shift) return bad("Shift not found", 404);
  if (!entry) return bad("You are not rostered on this shift", 403);
  if (entry.checkedInAt) return ok({ entry, alreadyCheckedIn: true });
  if (shift.checkinCode.toUpperCase() !== checkinCode) return bad("Check-in code does not match. Ask your shift lead.", 401);
  const updated = { ...entry, checkedInAt: new Date().toISOString() };
  const applicant: CrewApplicant = { ...a, status: "checked-in" };
  await store.putMany([
    { kind: "roster", record: updated },
    { kind: "applicant", record: applicant },
  ]);
  return ok({ entry: updated });
});
