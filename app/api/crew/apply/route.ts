import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore, newId } from "@/lib/store";
import { digitsText, text } from "@/lib/text";
import { AL_DHAFRA_TOWNS, CREW_DAYS, CREW_EXPERIENCE, CREW_OCCUPATIONS, CREW_ROLES, type CrewApplicant, type CrewRole } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Body {
  name: string;
  age: number;
  town: string;
  contact: string;
  rolesWanted: CrewRole[];
  languages: string | string[];
  occupation: string;
  experience: string[];
  days: string[];
  why: string;
  guardianName: string;
  guardianContact: string;
  guardianConsent: boolean;
  townOther: string;
  occupationOther: string;
  experienceOther: string;
  languagesOther: string;
  from: string;
}

/** An email, or a phone number with at least 9 digits. */
const isContact = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) || s.replace(/\D/g, "").length >= 9;

/** "Other" plus what they wrote, e.g. "Other: Abu Dhabi". */
const withOther = (choice: string, other: unknown) => (choice === "Other" ? `Other: ${text(other, 60)}` : choice);

export const POST = wrap(async (req) => {
  const b = await readJson<Body>(req);
  if (!b) return bad("Invalid JSON");
  const name = text(b.name, 100);
  if (!name) return bad("Your name is required");
  const age = Number(digitsText(b.age, 3));
  if (!Number.isFinite(age) || age < 16 || age > 30) return bad("Crew roles are for ages 16 to 30");
  if (!AL_DHAFRA_TOWNS.includes(b.town)) return bad("Pick your town");
  if (b.town === "Other" && !text(b.townOther, 60)) return bad("Write the name of your town");
  const contact = digitsText(b.contact, 200);
  if (!isContact(contact)) return bad("A valid phone number or email is required");
  const list = <T,>(v: T[] | undefined) => (Array.isArray(v) ? v : []);
  const roles = list(b.rolesWanted).filter((r) => CREW_ROLES.includes(r));
  if (roles.length === 0) return bad("Pick at least one role you would like");
  if (!CREW_OCCUPATIONS.includes(b.occupation)) return bad("Tell us whether you study or work");
  if (b.occupation === "Other" && !text(b.occupationOther, 60)) return bad("Tell us what you do");
  const experience = list(b.experience).filter((x) => CREW_EXPERIENCE.includes(x)).map((x) => withOther(x, b.experienceOther));
  if (experience.includes("Other: ")) return bad("Describe your other experience");
  const days = list(b.days).filter((x) => CREW_DAYS.includes(x));
  if (days.length === 0) return bad("Pick at least one day you can work");
  const why = String(b.why ?? "").trim().slice(0, 400);
  if (why.length < 15) return bad("Tell us in a sentence why you want to join the crew");
  const minor = age < 18;
  const guardianName = text(b.guardianName, 100);
  const guardianContact = digitsText(b.guardianContact, 200);
  if (minor && (!guardianName || !isContact(guardianContact) || b.guardianConsent !== true)) {
    return bad("Under 18: a parent or guardian's name, phone and consent are required");
  }

  const languages = (Array.isArray(b.languages) ? b.languages : String(b.languages ?? "").split(","))
    .map((l) => String(l).trim().slice(0, 40)).filter(Boolean).slice(0, 16)
    .flatMap((l) => (l === "Other" ? text(b.languagesOther, 200).split(",").map((x) => x.trim().slice(0, 40)).filter(Boolean) : [l]));
  if (languages.length === 0) return bad("Pick at least one language you speak");
  const from = String(b.from ?? "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);

  const store = getStore();
  let id = newId("CREW");
  while (await store.get("applicant", id)) id = newId("CREW");
  const applicant: CrewApplicant = {
    id,
    name,
    age,
    town: withOther(b.town, b.townOther),
    contact,
    rolesWanted: roles,
    languages: languages.join(", "),
    occupation: withOther(b.occupation, b.occupationOther),
    experience,
    days,
    why,
    guardianName: minor ? guardianName : "",
    guardianContact: minor ? guardianContact : "",
    from,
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
  return { ...a, contact: a.contact ? "on file" : "", guardianContact: a.guardianContact ? "on file" : "" };
}
