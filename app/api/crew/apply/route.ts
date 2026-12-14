import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore, newId } from "@/lib/store";
import { AL_DHAFRA_TOWNS, CREW_ROLES, type CrewApplicant, type CrewRole } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Body {
  name: string;
  age: number;
  town: string;
  contact: string;
  rolesWanted: CrewRole[];
  languages: string;
}

export const POST = wrap(async (req) => {
  const b = await readJson<Body>(req);
  if (!b) return bad("Invalid JSON");
  if (!b.name?.trim()) return bad("Your name is required");
  const age = Number(b.age);
  if (!Number.isFinite(age) || age < 16 || age > 30) return bad("Crew roles are for ages 16 to 30");
  if (!AL_DHAFRA_TOWNS.includes(b.town)) return bad("Pick your town");
  if (!b.contact?.trim()) return bad("A phone number or email is required");
  const roles = (b.rolesWanted ?? []).filter((r) => CREW_ROLES.includes(r));
  if (roles.length === 0) return bad("Pick at least one role you would like");

  const store = getStore();
  let id = newId("CREW");
  while (await store.get("applicant", id)) id = newId("CREW");
  const applicant: CrewApplicant = {
    id,
    name: b.name.trim(),
    age,
    town: b.town,
    contact: b.contact.trim(),
    rolesWanted: roles,
    languages: (b.languages ?? "").trim(),
    status: "applied",
    quizScore: null,
    certificateCode: null,
    appliedAt: new Date().toISOString(),
  };
  await store.put("applicant", applicant);
  return ok({ applicant: safe(applicant) }, 201);
});

function safe(a: CrewApplicant) {
  return { ...a, contact: a.contact ? "on file" : "" };
}
