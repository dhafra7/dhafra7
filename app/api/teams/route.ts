import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore } from "@/lib/store";
import { EMIRATES, type Emirate, type Team } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Body {
  emirate: Emirate;
  name: string;
  captainName: string;
  captainContact: string;
  members: string[];
}

// Register (or claim) the team for an emirate. Each emirate has exactly one
// team. A placeholder team can be claimed by a real captain; a real team can
// only be changed by the organiser.
export const POST = wrap(async (req) => {
  const b = await readJson<Body>(req);
  if (!b) return bad("Invalid JSON");
  if (!EMIRATES.includes(b.emirate)) return bad("Pick one of the seven emirates");
  if (!b.name?.trim() || b.name.trim().length < 3) return bad("Team name needs at least 3 characters");
  if (!b.captainName?.trim()) return bad("Captain name is required");
  if (!b.captainContact?.trim()) return bad("A phone or email for the captain is required");
  const members = (b.members ?? []).map((m) => m.trim()).filter(Boolean).slice(0, 4);

  const store = getStore();
  const teams = await store.list<Team>("team");
  const existing = teams.find((t) => t.emirate === b.emirate);
  if (existing && !existing.placeholder) {
    return bad(`${b.emirate} already has a registered team (${existing.name}). Ask the organiser to change it.`, 409);
  }
  const team: Team = {
    id: existing?.id ?? `t${teams.length + 1}`,
    emirate: b.emirate,
    name: b.name.trim(),
    captainName: b.captainName.trim(),
    captainContact: b.captainContact.trim(),
    members,
    placeholder: false,
    registeredAt: new Date().toISOString(),
  };
  await store.put("team", team);
  return ok({ team: { ...team, captainContact: "on file" } }, 201);
});
