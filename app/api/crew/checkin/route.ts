import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore } from "@/lib/store";
import type { CrewApplicant, RosterEntry, Shift } from "@/lib/types";

export const dynamic = "force-dynamic";

// The shift lead shows a check-in code on the day; the young person types it in.
export const POST = wrap(async (req) => {
  const b = await readJson<{ code: string; shiftId: string; checkinCode: string }>(req);
  if (!b?.code || !b.shiftId || !b.checkinCode) return bad("Missing fields");
  const store = getStore();
  const a = await store.get<CrewApplicant>("applicant", b.code.trim().toUpperCase());
  if (!a) return bad("Crew code not found", 404);
  const shift = await store.get<Shift>("shift", b.shiftId);
  if (!shift) return bad("Shift not found", 404);
  const entry = await store.get<RosterEntry>("roster", `${shift.id}:${a.id}`);
  if (!entry) return bad("You are not rostered on this shift", 403);
  if (entry.checkedInAt) return ok({ entry, alreadyCheckedIn: true });
  if (shift.checkinCode.toUpperCase() !== b.checkinCode.trim().toUpperCase()) return bad("Check-in code does not match. Ask your shift lead.", 401);
  const updated = { ...entry, checkedInAt: new Date().toISOString() };
  await store.put("roster", updated);
  await store.put("applicant", { ...a, status: "checked-in" });
  return ok({ entry: updated });
});
