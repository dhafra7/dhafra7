import { bad, isTestRound, ok, readJson, shiftList, wrap } from "@/lib/api";
import { getStore } from "@/lib/store";
import { text } from "@/lib/text";
import { courseBlocksBooking } from "@/lib/module";
import { endsAfterMinorLimit, MINOR_LATEST_END, type CrewApplicant, type RosterEntry, type Shift } from "@/lib/types";

export const dynamic = "force-dynamic";

// The same formats as the shifts page, in English; the page translates the message.
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
const time = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });

// GET: open shifts with places left. POST {code, shiftId}: book a place.
export const GET = wrap(async () => ok(await shiftList()));

export const POST = wrap(async (req) => {
  const b = await readJson<{ code: unknown; shiftId: unknown; cancel?: boolean }>(req);
  const code = text(b?.code, 20).toUpperCase();
  const shiftId = text(b?.shiftId, 20);
  if (!b || !code || !shiftId) return bad("Missing crew code or shift");
  const store = getStore();
  const [a, shift, roster, testRound] = await Promise.all([
    store.get<CrewApplicant>("applicant", code),
    store.get<Shift>("shift", shiftId),
    store.list<RosterEntry>("roster"),
    isTestRound(),
  ]);
  if (!a) return bad("Crew code not found", 404);
  if (!shift) return bad("Shift not found", 404);
  const entryId = `${shift.id}:${a.id}`;

  if (b.cancel) {
    await store.remove("roster", entryId);
    const still = roster.some((r) => r.applicantId === a.id && r.id !== entryId);
    if (!still && a.status === "rostered") await store.put("applicant", { ...a, status: a.certificateCode ? "certified" : "applied" });
    return ok({ cancelled: true });
  }

  const blocked = courseBlocksBooking(a, shift.role, testRound);
  if (blocked) return bad(blocked, 403);
  if (a.age < 18 && endsAfterMinorLimit(shift)) return bad(`Crew under 18 can book only shifts that end by ${MINOR_LATEST_END}`, 403);
  if (roster.some((r) => r.id === entryId)) return bad("You are already on this shift", 409);
  // Shifts that only touch (one ends as the next starts) do not overlap.
  const start = new Date(shift.startsAt).getTime(), end = new Date(shift.endsAt).getTime();
  for (const r of roster.filter((x) => x.applicantId === a.id)) {
    const other = await store.get<Shift>("shift", r.shiftId);
    if (other && start < new Date(other.endsAt).getTime() && new Date(other.startsAt).getTime() < end)
      return bad(`You're already booked for ${other.title}, ${when(other.startsAt)}–${time(other.endsAt)}. Choose a different time.`, 409);
  }
  const taken = roster.filter((r) => r.shiftId === shift.id).length;
  if (taken >= shift.capacity) return bad("This shift is full; pick another", 409);

  const entry: RosterEntry = { id: entryId, shiftId: shift.id, applicantId: a.id, bookedAt: new Date().toISOString(), checkedInAt: null };
  const writes: { kind: string; record: { id: string } }[] = [{ kind: "roster", record: entry }];
  if (a.status === "certified" || a.status === "applied") {
    const applicant: CrewApplicant = { ...a, status: "rostered" };
    writes.push({ kind: "applicant", record: applicant });
  }
  await store.putMany(writes);
  return ok({ entry }, 201);
});
