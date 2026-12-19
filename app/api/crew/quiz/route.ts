import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore, newId } from "@/lib/store";
import { text } from "@/lib/text";
import { CORE_LESSONS, LESSONS } from "@/lib/module";
import type { CrewApplicant } from "@/lib/types";

export const dynamic = "force-dynamic";

// Mark one lesson's mini test. POST {code, lessonId, answers}.
// Passing all core lessons certifies the crew member; role lessons unlock shifts in that role.
export const POST = wrap(async (req) => {
  const b = await readJson<{ code: unknown; lessonId: string; answers: number[] }>(req);
  const code = text(b?.code, 20).toUpperCase();
  if (!b || !code) return bad("Missing crew code");
  const lesson = LESSONS.find((l) => l.id === b.lessonId);
  if (!lesson) return bad("Pick a lesson");
  const store = getStore();
  const a = await store.get<CrewApplicant>("applicant", code);
  if (!a) return bad("Crew code not found", 404);
  const answers = Array.isArray(b.answers) ? b.answers : [];
  if (answers.length !== lesson.questions.length) return bad("Answer every question");
  const score = lesson.questions.reduce((n, q, i) => n + (q.answer === answers[i] ? 1 : 0), 0);
  const passed = score >= lesson.passMark;
  const prev = a.lessons?.[lesson.id];
  const lessons = { ...(a.lessons ?? {}), [lesson.id]: prev?.passed && !passed ? prev : { score, total: lesson.questions.length, passed, at: new Date().toISOString() } };
  const corePassed = CORE_LESSONS.filter((l) => lessons[l.id]?.passed).length;
  const certified = corePassed === CORE_LESSONS.length;
  const updated: CrewApplicant = {
    ...a,
    lessons,
    quizScore: corePassed,
    status: certified && a.status === "applied" ? "certified" : a.status,
    certificateCode: certified ? a.certificateCode ?? newId("CERT") : a.certificateCode,
  };
  await store.put("applicant", updated);
  return ok({
    lessonId: lesson.id,
    score,
    total: lesson.questions.length,
    passMark: lesson.passMark,
    passed,
    correct: lesson.questions.map((q) => q.answer),
    corePassed,
    coreTotal: CORE_LESSONS.length,
    certificateCode: updated.certificateCode,
    lessons,
  });
});
