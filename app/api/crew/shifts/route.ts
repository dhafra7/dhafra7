import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore } from "@/lib/store";
import { text } from "@/lib/text";
import { courseBlocksBooking } from "@/lib/module";
import { endsAfterMinorLimit, MINOR_LATEST_END, type CrewApplicant, type Round, type RosterEntry, type Shift } from "@/lib/types";

export const dynamic = "force-dynamic";

// A test round lets crew book before finishing the course.
const isTestRound = async () => (await getStore().list<Round>("round")).some((r) => r.isSimulation);

// GET: open shifts with places left. POST {code, shiftId}: book a place.
export const GET = wrap(async () => {
  const store = getStore();
  const [shifts, roster, testRound] = await Promise.all([store.list<Shift>("shift"), store.list<RosterEntry>("roster"), isTestRound()]);
  shifts.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return ok({
    testRound,
    shifts: shifts.map((s) => ({
      ...s,
      checkinCode: undefined,
      booked: roster.filter((r) => r.shiftId === s.id).length,
    })),
  });
});

export const POST = wrap(async (req) => {
  const b = await readJson<{ code: unknown; shiftId: unknown; cancel?: boolean }>(req);
  const code = text(b?.code, 20).toUpperCase();
  const shiftId = text(b?.shiftId, 20);
  if (!b || !code || !shiftId) return bad("Missing crew code or shift");
  const store = getStore();
  const a = await store.get<CrewApplicant>("applicant", code);
  if (!a) return bad("Crew code not found", 404);
  const shift = await store.get<Shift>("shift", shiftId);
  if (!shift) return bad("Shift not found", 404);
  const roster = await store.list<RosterEntry>("roster");
  const entryId = `${shift.id}:${a.id}`;

  if (b.cancel) {
    await store.remove("roster", entryId);
    const still = roster.some((r) => r.applicantId === a.id && r.id !== entryId);
    if (!still && a.status === "rostered") await store.put("applicant", { ...a, status: a.certificateCode ? "certified" : "applied" });
    return ok({ cancelled: true });
  }

  const blocked = courseBlocksBooking(a, shift.role, await isTestRound());
  if (blocked) return bad(blocked, 403);
  if (a.age < 18 && endsAfterMinorLimit(shift)) return bad(`Crew under 18 can book only shifts that end by ${MINOR_LATEST_END}`, 403);
  if (roster.some((r) => r.id === entryId)) return bad("You are already on this shift", 409);
  const taken = roster.filter((r) => r.shiftId === shift.id).length;
  if (taken >= shift.capacity) return bad("This shift is full; pick another", 409);

  const entry: RosterEntry = { id: entryId, shiftId: shift.id, applicantId: a.id, bookedAt: new Date().toISOString(), checkedInAt: null };
  await store.put("roster", entry);
  if (a.status === "certified" || a.status === "applied") await store.put("applicant", { ...a, status: "rostered" });
  return ok({ entry }, 201);
});
