import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore, newId } from "@/lib/store";
import { digitsText, text } from "@/lib/text";
import type { Feedback } from "@/lib/types";

export const dynamic = "force-dynamic";

const rating = (v: unknown) => { const n = Number(digitsText(v, 2)); return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null; };

export const POST = wrap(async (req) => {
  const b = await readJson<Partial<Feedback>>(req);
  if (!b) return bad("Invalid JSON");
  const testerRole = text(b.testerRole, 80);
  if (!testerRole) return bad("Tell us your role (no full name needed)");
  const minutes = digitsText(b.minutes, 6);
  const f: Feedback = {
    id: newId("FB"),
    testerRole,
    script: (["A", "B", "C", "D", "E", "other"] as const).includes(b.script as "A") ? (b.script as Feedback["script"]) : "other",
    scriptOther: b.script === "other" ? text(b.scriptOther, 200) : "",
    completed: (["yes", "partly", "no"] as const).includes(b.completed as "yes") ? (b.completed as Feedback["completed"]) : "partly",
    minutes: minutes !== "" && Number(minutes) >= 0 && Number(minutes) <= 600 ? Number(minutes) : null,
    confusing: text(b.confusing, 1000),
    wouldUse: text(b.wouldUse, 1000),
    missing: text(b.missing, 1000),
    quote: text(b.quote, 1000),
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
