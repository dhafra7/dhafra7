"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import { useT } from "@/components/LangProvider";
import { postJson } from "@/components/live";
import { rich } from "@/lib/i18n/rich";
import { useCrewCode } from "@/components/crewCode";
import { CORE_LESSONS, LESSONS, type Lesson } from "@/lib/module";
import type { CrewApplicant } from "@/lib/types";

type Progress = NonNullable<CrewApplicant["lessons"]>;
type Result = { score: number; total: number; passMark: number; passed: boolean; correct: number[]; corePassed: number; coreTotal: number; certificateCode: string | null; lessons: Progress };

// The crew course: pick a lesson, read its cards, take its mini test.
export default function LearnPage() {
  const code = useCrewCode();
  const [me, setMe] = useState<CrewApplicant | null>(null);
  // A member's progress changes the list, so it stays hidden until their details load.
  const [known, setKnown] = useState(false);
  const [progress, setProgress] = useState<Progress>({});
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [card, setCard] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false); // a second tap while answers are on their way is ignored
  const t = useT();
  const opt = (o: string) => (/^\d+$/.test(o) ? o : t(o));

  useEffect(() => {
    if (result) {
      resultHeading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [result]);

  useEffect(() => {
    if (!code) return;
    fetch(`/api/crew/me?code=${encodeURIComponent(code)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        setMe(d.applicant);
        setProgress(d.applicant.lessons ?? {});
        const target = LESSONS.find((l) => l.id === new URLSearchParams(location.search).get("lesson"));
        if (target) {
          open(target);
          window.history.replaceState(null, "", "/crew/learn");
        }
      })
      .catch(() => {})
      .finally(() => setKnown(true));
  }, [code]);

  function open(l: Lesson) {
    setLesson(l); setCard(0); setResult(null); setError(null);
    setAnswers(Array(l.questions.length).fill(-1));
    window.scrollTo(0, 0);
  }

  async function submit() {
    if (!lesson || sending.current) return;
    if (answers.some((a) => a < 0)) return setError("Answer every question");
    sending.current = true;
    setBusy(true); setError(null);
    const { ok, data } = await postJson<Result>("/api/crew/quiz", { code, lessonId: lesson.id, answers });
    sending.current = false;
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not submit");
    setResult(data);
    setProgress(data.lessons);
  }

  const notice = <>{rich(t("No crew code is saved on this device yet. <0>Apply first</0>, or enter your code there."), [(x) => <Link href="/crew">{x}</Link>])}</>;
  if (code === null) {
    return (
      <main className="crew">
        <header className="page-header"><p className="eyebrow">{t("Youth crew, course")}</p><h1>{t("Crew course")}</h1></header>
        <p className="notice crew-out">{notice}</p>
        <p className="muted crew-in" role="status">{t("Loading…")}</p>
      </main>
    );
  }
  if (!code) {
    return (
      <main className="crew">
        <header className="page-header"><p className="eyebrow">{t("Youth crew, course")}</p><h1>{t("Crew course")}</h1></header>
        <p className="notice">{notice}</p>
      </main>
    );
  }

  const coreDone = CORE_LESSONS.filter((l) => progress[l.id]?.passed).length;
  const certified = coreDone === CORE_LESSONS.length;
  const myRoles = me?.rolesWanted ?? [];
  const roleLessons = LESSONS.filter((l) => l.role).sort((a, b) => Number(myRoles.includes(b.role!)) - Number(myRoles.includes(a.role!)));

  if (!lesson) {
    const row = (l: Lesson) => {
      const p = progress[l.id];
      return (
        <li key={l.id}>
          <button type="button" className="lesson-row" onClick={() => open(l)}>
            <span className="lesson-title"><b>{t(l.title)}</b><small>{t("{min} min, {n} questions", { min: l.minutes, n: l.questions.length })}</small></span>
            <span className={`sel-status ${p?.passed ? "selected" : p ? "reserve" : "applied"}`}>{p?.passed ? t("Passed {score}/{total}", { score: p.score, total: p.total }) : p ? t("Retry ({score}/{total})", { score: p.score, total: p.total }) : t.ctx("action", "Start")}</span>
            <Arrow />
          </button>
        </li>
      );
    };
    return (
      <main className="crew">
        <header className="page-header">
          <p className="eyebrow">{t("Youth crew, course")}</p>
          <h1>{t("Crew course")}</h1>
          <p className="lead">{t("Pass the 4 main lessons. Then pass the lesson for the job you want.")}</p>
          <p className="crew-meta">{t("Crew code")} <b dir="ltr">{code}</b></p>
        </header>
        <div className="course-progress" data-pending={!known || undefined}>
          <div className="course-bar" style={{ "--steps": CORE_LESSONS.length } as React.CSSProperties} aria-hidden="true">
            {CORE_LESSONS.map((l) => <span key={l.id} className={progress[l.id]?.passed ? "on" : undefined} />)}
          </div>
          <p>{rich(t("<0>{n} of {total}</0> core lessons passed", { n: coreDone, total: CORE_LESSONS.length }), [(x) => <b>{x}</b>])}{certified && me?.certificateCode ? <>, {t("certificate")} <b dir="ltr">{me.certificateCode}</b></> : null}</p>
        </div>
        <section className="course-section" data-pending={!known || undefined}>
          <h2>{t("Core lessons")}</h2>
          <ul className="lesson-list">{CORE_LESSONS.map(row)}</ul>
        </section>
        <section className="course-section" data-pending={!known || undefined}>
          <h2>{t("Role lessons")}</h2>
          <p className="muted">{t("Pass this before you book a shift in that job.")}</p>
          <ul className="lesson-list">{roleLessons.map(row)}</ul>
        </section>
        {certified && <p className="course-shift"><Link className="btn" href="/crew/shifts">{t("Pick a shift")} <Arrow /></Link></p>}
      </main>
    );
  }

  const total = lesson.cards.length;
  const inQuiz = card >= total;

  if (result) {
    const next = CORE_LESSONS.find((l) => !result.lessons[l.id]?.passed);
    return (
      <main className="crew">
        <header className="page-header">
          <p className="eyebrow">{t(lesson.title)}</p>
          <h1 ref={resultHeading} tabIndex={-1}>{t(result.passed ? "Passed" : "Not yet")}</h1>
        </header>
        <p className="quiz-score" dir="ltr">{result.score}/{result.total}</p>
        <div className={result.passed ? "success" : "error"}>
          {t("You scored {score} out of {total}. Pass mark {mark}.", { score: result.score, total: result.total, mark: result.passMark })}
          {result.passed && result.corePassed === result.coreTotal && result.certificateCode && <> {rich(t("You are certified: <0>{code}</0>.", { code: result.certificateCode }), [(s) => <strong dir="ltr">{s}</strong>])}</>}
        </div>
        <ol className="quiz-results">
          {lesson.questions.map((q, i) => (
            <li key={i}>
              <span>{t(q.q)}</span>
              {answers[i] === q.answer ? <small className="right">{t("Correct.")}</small> : <small className="wrong">{t("Correct answer: {answer}", { answer: opt(q.options[q.answer]) })}</small>}
            </li>
          ))}
        </ol>
        <div className="actions crew-after">
          {!result.passed && <button className="btn" onClick={() => open(lesson)}>{t("Try again")}</button>}
          {result.passed && next && (
            <button className="btn" onClick={() => open(next)}>{t("Next lesson")} <Arrow /></button>
          )}
          {result.passed && !lesson.role && !next && (
            <Link className="btn" href="/crew/shifts">{t("Pick a shift")} <Arrow /></Link>
          )}
          {result.passed && lesson.role && result.corePassed === result.coreTotal && result.lessons[lesson.id]?.passed && (
            <Link className="btn" href="/crew/shifts">{t("Pick a shift")} <Arrow /></Link>
          )}
          <button className="btn secondary" onClick={() => setLesson(null)}>{t("Back to the course")}</button>
        </div>
      </main>
    );
  }

  return (
    <main className="crew">
      <header className="page-header">
        <p className="eyebrow">{lesson.role ? t("Crew course, role lesson") : t("Crew course, core lesson")}</p>
        <h1>{t(lesson.title)}</h1>
        <p className="muted">{t("About {n} minutes.", { n: lesson.minutes })}</p>
      </header>
      {!inQuiz ? (
        <section className="sheet lesson-card">
          <div className="lesson-steps" style={{ "--steps": total + 1 } as React.CSSProperties} aria-hidden="true">
            {Array.from({ length: total + 1 }, (_, i) => <span key={i} className={i <= card ? "on" : undefined} />)}
          </div>
          <div className="lesson-card-body" key={card}>
            <span className="label">{t("Card {n} of {total}", { n: card + 1, total })}</span>
            <h2>{t(lesson.cards[card].heading)}</h2>
            <p>{t(lesson.cards[card].body)}</p>
          </div>
          <div className="actions">
            <button className="btn secondary" onClick={() => (card > 0 ? setCard(card - 1) : setLesson(null))}>{t("Back")}</button>
            <button className="btn" onClick={() => setCard(card + 1)}>{t(card + 1 === total ? "Take the mini test" : "Next")} <Arrow /></button>
          </div>
        </section>
      ) : (
        <section className="sheet lesson-card quiz">
          <div className="lesson-steps" style={{ "--steps": total + 1 } as React.CSSProperties} aria-hidden="true">
            {Array.from({ length: total + 1 }, (_, i) => <span key={i} className="on" />)}
          </div>
          <h2>{t("Mini test")}</h2>
          <div className="quiz-questions">
            {lesson.questions.map((q, i) => (
              <fieldset key={i}>
                <legend>{i + 1}. {t(q.q)}</legend>
                {q.options.map((o, j) => (
                  <label className="check quiz-option" key={j}>
                    <input type="radio" name={`q${i}`} checked={answers[i] === j} onChange={() => setAnswers(answers.map((a, k) => (k === i ? j : a)))} />
                    {opt(o)}
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
          {error && <p className="error" role="alert">{t(error)}</p>}
          <div className="actions">
            <button className="btn secondary" onClick={() => setCard(total - 1)}>{t("Back to the lesson")}</button>
            <button className="btn" disabled={busy} onClick={submit}>{t(busy ? "Checking…" : "Submit")}</button>
          </div>
        </section>
      )}
    </main>
  );
}
