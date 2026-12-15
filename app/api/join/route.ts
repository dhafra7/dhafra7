import { NextResponse } from "next/server";
import { ok, readJson, wrap } from "@/lib/api";
import { getStore, newId } from "@/lib/store";
import { AVAILABILITY, EMIRATES, FITNESS, JOIN_CHALLENGES, STRENGTHS, type Application, type Availability, type Emirate, type Fitness, type Strength } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Body {
  emirate: Emirate;
  name: string;
  whatsapp: string;
  email: string;
  adult: boolean;
  consent: boolean;
  challenge: string;
  from: string;
  age: number | string;
  town: string;
  strengths: string[];
  fitness: string;
  availability: string;
  about: string;
  website: string; // honeypot: hidden from people, so only bots fill it
}

// `code` lets the page show the message in its own language.
const reject = (code: string, error: string) => NextResponse.json({ code, error }, { status: 400 });

/** Digits with a leading "+"; a local 05x number becomes +9715x. Empty when it is not a phone number. */
function normalisePhone(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = "971" + d.slice(1);
  return d.length >= 8 && d.length <= 15 ? `+${d}` : "";
}

async function counts() {
  const apps = await getStore().list<Application>("application");
  const byEmirate = Object.fromEntries(EMIRATES.map((e) => [e, 0])) as Record<Emirate, number>;
  for (const a of apps) byEmirate[a.emirate]++;
  return { counts: byEmirate, total: apps.length };
}

// Public: applications per emirate, never names or contacts.
export const GET = wrap(async () => ok(await counts()));

// Apply, or update the earlier application made with the same phone or email.
export const POST = wrap(async (req) => {
  const b = await readJson<Partial<Body>>(req);
  if (!b) return reject("invalid", "Invalid JSON");
  if (b.website) return reject("invalid", "Application not accepted");
  if (!EMIRATES.includes(b.emirate as Emirate)) return reject("emirate", "Choose your emirate");
  const name = String(b.name ?? "").trim().slice(0, 100);
  if (name.length < 2) return reject("name", "Your full name is required");
  const rawPhone = String(b.whatsapp ?? "").trim();
  const email = String(b.email ?? "").trim().toLowerCase().slice(0, 200);
  const whatsapp = rawPhone ? normalisePhone(rawPhone) : "";
  if (rawPhone && !whatsapp) return reject("whatsapp", "That WhatsApp number does not look right");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reject("email", "That email does not look right");
  if (!whatsapp && !email) return reject("contact", "Give a WhatsApp number or an email");
  if (b.adult !== true) return reject("adult", "You need to be 18 or older to apply");
  if (b.consent !== true) return reject("consent", "Tick the box to agree that we may contact you");
  const age = Number(b.age);
  if (!Number.isInteger(age) || age < 18 || age > 70) return reject("age", "Give your age (18 or older)");
  const town = String(b.town ?? "").trim().slice(0, 80);
  if (town.length < 2) return reject("town", "Tell us where you live");
  const strengths = [...new Set((Array.isArray(b.strengths) ? b.strengths : []).filter((s) => STRENGTHS.some((x) => x.id === s)))] as Strength[];
  if (strengths.length === 0) return reject("strengths", "Pick at least one strength");
  const fitness = FITNESS.find((x) => x.id === b.fitness)?.id as Fitness | undefined;
  if (!fitness) return reject("fitness", "Tell us how active you are");
  const availability = AVAILABILITY.find((x) => x.id === b.availability)?.id as Availability | undefined;
  if (!availability) return reject("availability", "Tell us which rounds you can attend");
  const about = String(b.about ?? "").trim().slice(0, 400);
  if (about.length < 20) return reject("about", "Tell us in a sentence or two why you should be picked");
  const challenge = JOIN_CHALLENGES.find((c) => c.id === b.challenge)?.id ?? "";
  const from = String(b.from ?? "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);

  const store = getStore();
  const apps = await store.list<Application>("application");
  const existing = apps.find((a) => (whatsapp && a.whatsapp === whatsapp) || (email && a.email === email));
  const now = new Date().toISOString();
  let id = existing?.id ?? newId("JOIN");
  while (!existing && apps.some((a) => a.id === id)) id = newId("JOIN");
  const app: Application = {
    id,
    emirate: b.emirate as Emirate,
    name,
    whatsapp: whatsapp || existing?.whatsapp || "",
    email: email || existing?.email || "",
    adult: true,
    challenge,
    from: from || existing?.from || "",
    age,
    town,
    strengths,
    fitness,
    availability,
    about,
    status: existing?.status ?? "applied",
    captain: existing?.captain ?? false,
    appliedAt: existing?.appliedAt ?? now,
    updatedAt: now,
  };
  await store.put("application", app);
  return ok({ ...(await counts()), id: app.id, updated: !!existing }, existing ? 200 : 201);
});
