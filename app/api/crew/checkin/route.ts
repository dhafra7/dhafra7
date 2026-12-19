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
  const a = await store.get<CrewApplicant>("applicant", code);
  if (!a) return bad("Crew code not found", 404);
  const shift = await store.get<Shift>("shift", shiftId);
  if (!shift) return bad("Shift not found", 404);
  const entry = await store.get<RosterEntry>("roster", `${shift.id}:${a.id}`);
  if (!entry) return bad("You are not rostered on this shift", 403);
  if (entry.checkedInAt) return ok({ entry, alreadyCheckedIn: true });
  if (shift.checkinCode.toUpperCase() !== checkinCode) return bad("Check-in code does not match. Ask your shift lead.", 401);
  const updated = { ...entry, checkedInAt: new Date().toISOString() };
  await store.put("roster", updated);
  await store.put("applicant", { ...a, status: "checked-in" });
  return ok({ entry: updated });
});
