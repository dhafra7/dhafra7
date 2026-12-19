import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore } from "@/lib/store";
import { digitsText } from "@/lib/text";
import { listCafes, type Cafe, type FanPass, type Redemption } from "@/lib/fanpass";
import { SELECTION_STATUSES, SQUAD_MAX, SQUAD_MIN, type Application, type Challenge, type ChallengeResult, type CrewApplicant, type Emirate, type ContactMessage, type Feedback, type JoinDoc, type Judge, type RosterEntry, type SelectionStatus, type Shift, type Team } from "@/lib/types";

export const dynamic = "force-dynamic";

const PIN = () => process.env.ORGANISER_PIN || "7777";
// A look-only PIN for judges and testers. It sees the season book with names and contacts hidden, and cannot change anything.
const DEMO_PIN = () => process.env.ORGANISER_DEMO_PIN || "0000";

const hide = (v?: string) => (v ? v.slice(0, 2) + "•••" + v.slice(-2) : v);
const initials = (v?: string) => (v ? v.trim().split(/\s+/).map((w) => w[0] + ".").join(" ") : v);

// Organiser's season book. POST {pin, action}
//   action: "view" | "reset" | "release-team" | "reopen-challenge"
//         | "set-cafe" {cafeId, name, town, offer, placeholder}
//         | "doc" {docId} | "set-status" {applicationId, status} | "set-captain" {applicationId} | "announce-squad" {emirate, teamName}
export const POST = wrap(async (req) => {
  const b = await readJson<{ pin: string; action: string; teamId?: string; challengeId?: string; applicationId?: string; status?: SelectionStatus; emirate?: Emirate; teamName?: string; docId?: string; cafeId?: string; name?: string; town?: string; offer?: string; placeholder?: boolean }>(req);
  const pin = digitsText(b?.pin, 100);
  const demo = pin === DEMO_PIN() && pin !== PIN();
  if (!b || (pin !== PIN() && !demo)) return bad("Organiser PIN not recognised", 401);
  if (demo && b.action !== "view") return bad("This demo PIN can only look. It cannot change anything.", 403);
  const store = getStore();

  // One supporting document, returned on its own so the season book stays light.
  if (b.action === "doc") {
    const doc = b.docId ? await store.get<JoinDoc>("join-doc", b.docId) : null;
    return doc ? ok(doc) : bad("Document not found", 404);
  }
  if (b.action === "reset") {
    await store.reset();
  }
  if (b.action === "release-team" && b.teamId) {
    const t = await store.get<Team>("team", b.teamId);
    if (t) await store.put("team", { ...t, name: `Team ${t.emirate}`, captainName: "Placeholder captain", captainContact: "", members: [], squad: [], placeholder: true });
  }
  if (b.action === "set-status" || b.action === "set-captain") {
    const a = b.applicationId ? await store.get<Application>("application", b.applicationId) : null;
    if (!a) return bad("Application not found", 404);
    if (b.action === "set-status") {
      if (!b.status || !SELECTION_STATUSES.includes(b.status)) return bad("Unknown status");
      if (b.status === "selected" && (a.status ?? "applied") !== "selected") {
        const picked = (await store.list<Application>("application")).filter((x) => x.emirate === a.emirate && x.status === "selected");
        if (picked.length >= SQUAD_MAX) return bad(`${a.emirate} already has ${SQUAD_MAX} people selected. Move someone to reserve first.`, 409);
      }
      await store.put("application", { ...a, status: b.status, captain: b.status === "selected" ? !!a.captain : false, updatedAt: new Date().toISOString() });
    } else {
      if (a.status !== "selected") return bad("Only a selected person can be captain", 409);
      for (const x of await store.list<Application>("application")) {
        if (x.emirate === a.emirate && x.captain && x.id !== a.id) await store.put("application", { ...x, captain: false });
      }
      await store.put("application", { ...a, captain: true });
    }
  }
  if (b.action === "announce-squad") {
    const team = (await store.list<Team>("team")).find((t) => t.emirate === b.emirate);
    if (!team) return bad("Unknown emirate");
    const picked = (await store.list<Application>("application")).filter((x) => x.emirate === b.emirate && x.status === "selected");
    const captain = picked.find((x) => x.captain);
    if (picked.length < SQUAD_MIN || picked.length > SQUAD_MAX) return bad(`Select ${SQUAD_MIN} to ${SQUAD_MAX} people for ${b.emirate} first (now ${picked.length})`, 409);
    if (!captain) return bad(`Choose a captain for ${b.emirate} first`, 409);
    const name = String(b.teamName ?? "").trim().slice(0, 60) || `Team ${b.emirate}`;
    const others = picked.filter((x) => x !== captain);
    await store.put("team", {
      ...team, name, placeholder: false, registeredAt: new Date().toISOString(),
      captainName: captain.name, captainContact: captain.whatsapp || captain.email,
      members: others.map((x) => x.name), squad: [captain.id, ...others.map((x) => x.id)],
    });
  }
  if (b.action === "set-cafe") {
    const cafe = b.cafeId ? (await listCafes(store)).find((c) => c.id === b.cafeId) : undefined;
    if (!cafe) return bad("Cafe not found", 404);
    const name = String(b.name ?? "").trim().slice(0, 60);
    const offer = String(b.offer ?? "").trim().slice(0, 160);
    if (!name || !offer) return bad("A cafe needs a name and an offer");
    await store.put<Cafe>("cafe", { ...cafe, name, offer, town: String(b.town ?? "").trim().slice(0, 60), placeholder: b.placeholder !== false });
  }
  if (b.action === "reopen-challenge" && b.challengeId) {
    const c = await store.get<Challenge>("challenge", b.challengeId);
    if (c) await store.put("challenge", { ...c, status: "live" });
  }

  const [cafes, fanPasses, redemptions] = await Promise.all([
    listCafes(store),
    store.list<FanPass>("fanpass"),
    store.list<Redemption>("redemption"),
  ]);
  redemptions.sort((a, z) => z.redeemedAt.localeCompare(a.redeemedAt));
  const fan = { cafes, passCount: fanPasses.length, passesByEmirate: Object.fromEntries(fanPasses.reduce((m, p) => m.set(p.emirate, (m.get(p.emirate) ?? 0) + 1), new Map<string, number>())), redemptions };
  const [teams, challenges, results, judges, applicants, shifts, roster, feedback, applications, messages] = await Promise.all([
    store.list<Team>("team"),
    store.list<Challenge>("challenge"),
    store.list<ChallengeResult>("result"),
    store.list<Judge>("judge"),
    store.list<CrewApplicant>("applicant"),
    store.list<Shift>("shift"),
    store.list<RosterEntry>("roster"),
    store.list<Feedback>("feedback"),
    store.list<Application>("application"),
    store.list<ContactMessage>("message"),
  ]);
  teams.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  challenges.sort((a, b) => a.order - b.order);
  shifts.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  applicants.sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
  feedback.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  applications.sort((a, b) => b.appliedAt.localeCompare(a.appliedAt) || a.id.localeCompare(b.id)); // by first application, so a row stays put while the organiser acts on it
  messages.sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  if (demo) {
    return ok({
      storage: store.mode, demo: true, fan, challenges, results, judges, shifts, roster, feedback,
      teams: teams.map((t) => ({ ...t, captainName: t.placeholder ? t.captainName : initials(t.captainName), captainContact: hide(t.captainContact), members: t.members.map((m) => initials(m) ?? m) })),
      applicants: applicants.map((a) => ({ ...a, name: initials(a.name) ?? "", contact: hide(a.contact) ?? "", guardianName: initials(a.guardianName), guardianContact: hide(a.guardianContact), why: "(hidden in the demo view)" })),
      applications: applications.map((a) => ({ ...a, name: initials(a.name) ?? "", whatsapp: hide(a.whatsapp) ?? "", email: hide(a.email) ?? "", docLink: a.docLink ? "(hidden)" : a.docLink, about: a.about ? "(hidden in the demo view)" : a.about })),
      messages: messages.map((m) => ({ ...m, name: initials(m.name) ?? "", contact: hide(m.contact) ?? "", message: "(hidden in the demo view)" })),
    });
  }
  return ok({ storage: store.mode, fan, teams, challenges, results, judges, applicants, shifts, roster, feedback, applications, messages });
});
