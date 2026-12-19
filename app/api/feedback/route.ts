import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore, newId } from "@/lib/store";
import type { Feedback } from "@/lib/types";

export const dynamic = "force-dynamic";

const rating = (v: unknown) => { const n = Number(v); return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null; };

export const POST = wrap(async (req) => {
  const b = await readJson<Partial<Feedback>>(req);
  if (!b) return bad("Invalid JSON");
  if (!b.testerRole?.trim()) return bad("Tell us your role (no full name needed)");
  const f: Feedback = {
    id: newId("FB"),
    testerRole: b.testerRole.trim(),
    script: (["A", "B", "C", "D", "other"] as const).includes(b.script as "A") ? (b.script as Feedback["script"]) : "other",
    scriptOther: b.script === "other" ? String(b.scriptOther ?? "").trim().slice(0, 200) : "",
    completed: (["yes", "partly", "no"] as const).includes(b.completed as "yes") ? (b.completed as Feedback["completed"]) : "partly",
    minutes: b.minutes != null && Number.isFinite(Number(b.minutes)) ? Number(b.minutes) : null,
    confusing: (b.confusing ?? "").trim(),
    wouldUse: (b.wouldUse ?? "").trim(),
    missing: (b.missing ?? "").trim(),
    quote: (b.quote ?? "").trim(),
    quoteOk: b.quoteOk === true,
    ease: rating(b.ease),
    excitement: rating(b.excitement),
    wouldTravel: (["yes", "maybe", "no"] as const).includes(b.wouldTravel as "yes") ? b.wouldTravel! : "",
    dhafraLink: (["live", "family", "neither"] as const).includes(b.dhafraLink as "live") ? b.dhafraLink! : "",
    submittedAt: new Date().toISOString(),
  };
  await getStore().put("feedback", f);
  return ok({ feedback: f }, 201);
});
