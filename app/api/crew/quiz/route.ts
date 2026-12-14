import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore, newId } from "@/lib/store";
import { MODULE } from "@/lib/module";
import type { CrewApplicant } from "@/lib/types";

export const dynamic = "force-dynamic";

export const POST = wrap(async (req) => {
  const b = await readJson<{ code: string; answers: number[] }>(req);
  if (!b?.code) return bad("Missing crew code");
  const store = getStore();
  const a = await store.get<CrewApplicant>("applicant", b.code.trim().toUpperCase());
  if (!a) return bad("Crew code not found", 404);
  const answers = b.answers ?? [];
  if (answers.length !== MODULE.questions.length) return bad("Answer every question");
  const score = MODULE.questions.reduce((n, q, i) => n + (q.answer === answers[i] ? 1 : 0), 0);
  const passed = score >= MODULE.passMark;
  const updated: CrewApplicant = {
    ...a,
    quizScore: score,
    status: passed && a.status === "applied" ? "certified" : a.status,
    certificateCode: passed ? a.certificateCode ?? newId("CERT") : a.certificateCode,
  };
  await store.put("applicant", updated);
  return ok({
    score,
    passMark: MODULE.passMark,
    passed,
    certificateCode: updated.certificateCode,
    correct: MODULE.questions.map((q) => q.answer),
  });
});
