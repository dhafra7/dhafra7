import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore, newId } from "@/lib/store";
import { AL_DHAFRA_TOWNS, CREW_DAYS, CREW_EXPERIENCE, CREW_OCCUPATIONS, CREW_ROLES, type CrewApplicant, type CrewRole } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Body {
  name: string;
  age: number;
  town: string;
  contact: string;
  rolesWanted: CrewRole[];
  languages: string;
  occupation: string;
  experience: string[];
  days: string[];
  why: string;
  guardianName: string;
  guardianContact: string;
  guardianConsent: boolean;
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
  if (!CREW_OCCUPATIONS.includes(b.occupation)) return bad("Tell us whether you study or work");
  const experience = (b.experience ?? []).filter((x) => CREW_EXPERIENCE.includes(x));
  const days = (b.days ?? []).filter((x) => CREW_DAYS.includes(x));
  if (days.length === 0) return bad("Pick at least one day you can work");
  const why = String(b.why ?? "").trim().slice(0, 400);
  if (why.length < 15) return bad("Tell us in a sentence why you want to join the crew");
  const minor = age < 18;
  if (minor && (!b.guardianName?.trim() || !b.guardianContact?.trim() || b.guardianConsent !== true)) {
    return bad("Under 18: a parent or guardian's name, phone and consent are required");
  }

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
    occupation: b.occupation,
    experience,
    days,
    why,
    guardianName: minor ? b.guardianName.trim() : "",
    guardianContact: minor ? b.guardianContact.trim() : "",
    lessons: {},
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
