import { NextResponse } from "next/server";
import { ok, readJson, wrap } from "@/lib/api";
import { getStore, newId } from "@/lib/store";
import { AVAILABILITY, DOC_MAX_BYTES, DOC_MAX_FILES, DOC_TYPES, EMIRATES, FITNESS, GENDERS, JOIN_CHALLENGES, STRENGTHS, type Application, type Gender, type JoinDoc, type Availability, type Emirate, type Fitness, type Strength } from "@/lib/types";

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
  gender: string;
  strengthOther: string;
  docs: { name: string; type: string; data: string }[];
  docLink: string;
  website: string; // honeypot: hidden from people, so only bots fill it
}

// `code` lets the page show the message in its own language.
const reject = (code: string, error: string) => NextResponse.json({ code, error }, { status: 400 });

/** Number the same digit repeats or counts up/down in, like 1111111 or 1234567: typed to get past the form. */
function looksMadeUp(subscriber: string): boolean {
  if (/(\d)\1{5,}/.test(subscriber)) return true;
  let up = 1, down = 1;
  for (let i = 1; i < subscriber.length; i++) {
    const step = Number(subscriber[i]) - Number(subscriber[i - 1]);
    up = step === 1 ? up + 1 : 1;
    down = step === -1 ? down + 1 : 1;
    if (up >= 6 || down >= 6) return true;
  }
  return false;
}

/**
 * Digits with a leading "+"; a local 05x number becomes +9715x. Empty when it is not a real-looking number.
 * UAE numbers must be mobiles (050, 052, 054, 055, 056, 058 + 7 digits), since we reach people on WhatsApp.
 * This catches typos and made-up numbers; it cannot prove the number is theirs (that needs a code by SMS).
 */
function normalisePhone(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = "971" + d.slice(1);
  if (d.startsWith("971")) {
    if (!/^9715[024568]\d{7}$/.test(d) || looksMadeUp(d.slice(5))) return "";
    return `+${d}`;
  }
  if (d.length < 9 || d.length > 15 || looksMadeUp(d.slice(-8))) return "";
  return `+${d}`;
}

const B64 = /^[A-Za-z0-9+/]+={0,2}$/;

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
  const strengthOther = strengths.includes("other" as Strength) ? String(b.strengthOther ?? "").trim().slice(0, 80) : "";
  if (strengths.includes("other" as Strength) && !strengthOther) return reject("strengthOther", "Tell us your other strength");
  const fitness = FITNESS.find((x) => x.id === b.fitness)?.id as Fitness | undefined;
  if (!fitness) return reject("fitness", "Tell us how active you are");
  const availability = AVAILABILITY.find((x) => x.id === b.availability)?.id as Availability | undefined;
  if (!availability) return reject("availability", "Tell us which rounds you can attend");
  const about = String(b.about ?? "").trim().slice(0, 400);
  if (about.length < 20) return reject("about", "Tell us in a sentence or two why you should be picked");
  const gender = GENDERS.find((g) => g.id === b.gender)?.id as Gender | undefined;
  if (!gender) return reject("gender", "Choose your gender");
  const docLink = String(b.docLink ?? "").trim().slice(0, 300);
  if (docLink && !/^https:\/\/[^\s]+\.[^\s]+$/.test(docLink)) return reject("docLink", "The link must start with https://");
  const rawDocs = Array.isArray(b.docs) ? b.docs : [];
  if (rawDocs.length > DOC_MAX_FILES) return reject("docs", `Attach at most ${DOC_MAX_FILES} files`);
  const docs: { name: string; type: string; data: string; size: number }[] = [];
  for (const d of rawDocs) {
    const type = String(d?.type ?? "");
    const data = String(d?.data ?? "");
    const size = Math.floor((data.length * 3) / 4) - (data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0);
    if (!DOC_TYPES.includes(type) || !B64.test(data)) return reject("docs", "Files must be PDF, JPG or PNG");
    if (size > DOC_MAX_BYTES) return reject("docSize", "Each file must be 1 MB or smaller");
    docs.push({ name: String(d?.name ?? "document").replace(/[^\w.\- ]/g, "_").slice(0, 80), type, data, size });
  }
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
    gender,
    strengthOther,
    docLink: docLink || existing?.docLink || "",
    docs: existing?.docs ?? [],
    status: existing?.status ?? "applied",
    captain: existing?.captain ?? false,
    appliedAt: existing?.appliedAt ?? now,
    updatedAt: now,
  };
  if (docs.length) {
    // New files replace the ones sent earlier with this application.
    for (const old of app.docs ?? []) await store.remove("join-doc", old.id);
    app.docs = [];
    for (const [i, d] of docs.entries()) {
      const doc: JoinDoc = { id: `${id}-${Date.now().toString(36)}-${i}`, applicationId: id, name: d.name, type: d.type, size: d.size, data: d.data, uploadedAt: now };
      await store.put("join-doc", doc);
      app.docs.push({ id: doc.id, name: doc.name, type: doc.type, size: doc.size });
    }
  }
  await store.put("application", app);
  return ok({ ...(await counts()), id: app.id, updated: !!existing }, existing ? 200 : 201);
});
