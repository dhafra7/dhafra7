"use client";
import { useEffect, useState } from "react";
import { postJson } from "@/components/live";
import { getCode } from "@/components/crewCode";
import { CORE_LESSONS, LESSONS, type Lesson } from "@/lib/module";
import type { CrewApplicant } from "@/lib/types";

type Progress = NonNullable<CrewApplicant["lessons"]>;
type Result = { score: number; total: number; passMark: number; passed: boolean; correct: number[]; corePassed: number; coreTotal: number; certificateCode: string | null; lessons: Progress };

// The crew course: pick a lesson, read its cards, take its mini test.
export default function LearnPage() {
  const [code, setCodeState] = useState("");
  const [me, setMe] = useState<CrewApplicant | null>(null);
  const [progress, setProgress] = useState<Progress>({});
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [card, setCard] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const c = getCode();
    setCodeState(c);
    if (!c) return;
    fetch(`/api/crew/me?code=${encodeURIComponent(c)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) { setMe(d.applicant); setProgress(d.applicant.lessons ?? {}); } })
      .catch(() => {});
  }, []);

  function open(l: Lesson) {
    setLesson(l); setCard(0); setResult(null); setError(null);
    setAnswers(Array(l.questions.length).fill(-1));
    window.scrollTo(0, 0);
  }

  async function submit() {
    if (!lesson) return;
    if (answers.some((a) => a < 0)) return setError("Answer every question");
    setError(null);
    const { ok, data } = await postJson<Result>("/api/crew/quiz", { code, lessonId: lesson.id, answers });
    if (!ok) return setError(data.error ?? "Could not submit");
    setResult(data);
    setProgress(data.lessons);
  }

  if (!code) return <main><h1>Crew course</h1><p className="error">No crew code on this phone. <a href="/crew">Apply first</a>, or enter your code there.</p></main>;

  const coreDone = CORE_LESSONS.filter((l) => progress[l.id]?.passed).length;
  const certified = coreDone === CORE_LESSONS.length;
  const myRoles = me?.rolesWanted ?? [];
  const roleLessons = LESSONS.filter((l) => l.role).sort((a, b) => Number(myRoles.includes(b.role!)) - Number(myRoles.includes(a.role!)));

  if (!lesson) {
    const row = (l: Lesson) => {
      const p = progress[l.id];
      return (
        <button key={l.id} type="button" className="lesson-row" onClick={() => open(l)}>
          <span className="lesson-title"><b>{l.title}</b><small>{l.minutes} min · {l.questions.length} questions</small></span>
          <span className={`sel-status ${p?.passed ? "selected" : p ? "reserve" : "applied"}`}>{p?.passed ? `Passed ${p.score}/${p.total}` : p ? `Retry (${p.score}/${p.total})` : "Start"}</span>
        </button>
      );
    };
    return (
      <main>
        <p className="eyebrow">Youth crew · course</p>
        <h1>Crew course</h1>
        <p className="lead">Short lessons, each with a mini test. Pass the four core lessons to get certified, then pass the lesson for each role you want to work. Crew code {code}.</p>
        <div className="course-progress"><div style={{ width: `${(coreDone / CORE_LESSONS.length) * 100}%` }} /></div>
        <p><small>{coreDone} of {CORE_LESSONS.length} core lessons passed{certified && me?.certificateCode ? <> · certificate <b>{me.certificateCode}</b></> : null}</small></p>
        <h2>Core lessons</h2>
        <div className="lesson-list">{CORE_LESSONS.map(row)}</div>
        <h2>Role lessons</h2>
        <p className="muted"><small>Pass a role lesson before booking a shift in that role. Your chosen roles are listed first.</small></p>
        <div className="lesson-list">{roleLessons.map(row)}</div>
        {certified && <p><a className="btn" href="/crew/shifts">Pick a shift</a></p>}
      </main>
    );
  }

  const total = lesson.cards.length;
  const inQuiz = card >= total;

  if (result) {
    return (
      <main>
        <p className="eyebrow">{lesson.title}</p>
        <h1>{result.passed ? "Passed" : "Not yet"}</h1>
        <div className={result.passed ? "success" : "error"}>
          You scored {result.score} out of {result.total}. Pass mark {result.passMark}.
          {result.passed && result.corePassed === result.coreTotal && result.certificateCode && <> You are certified: <strong>{result.certificateCode}</strong>.</>}
        </div>
        <ol>
          {lesson.questions.map((q, i) => (
            <li key={i} style={{ marginBottom: 8 }}>{q.q}<br /><small>{answers[i] === q.answer ? "Correct." : `Correct answer: ${q.options[q.answer]}`}</small></li>
          ))}
        </ol>
        <p className="row">
          {!result.passed && <button className="btn" onClick={() => open(lesson)}>Try again</button>}
          <button className={result.passed ? "btn" : "btn secondary"} onClick={() => setLesson(null)}>Back to the course</button>
        </p>
      </main>
    );
  }

  return (
    <main>
      <p className="eyebrow">Crew course · {lesson.role ? "role lesson" : "core lesson"}</p>
      <h1>{lesson.title}</h1>
      <p className="muted">About {lesson.minutes} minutes.</p>
      {!inQuiz ? (
        <div className="card">
          <small>Card {card + 1} of {total}</small>
          <h2 style={{ marginTop: 4 }}>{lesson.cards[card].heading}</h2>
          <p style={{ fontSize: "1.05rem" }}>{lesson.cards[card].body}</p>
          <p className="row">
            <button className="btn secondary" onClick={() => (card > 0 ? setCard(card - 1) : setLesson(null))}>Back</button>
            <button className="btn" onClick={() => setCard(card + 1)}>{card + 1 === total ? "Take the mini test" : "Next"}</button>
          </p>
        </div>
      ) : (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Mini test</h2>
          {lesson.questions.map((q, i) => (
            <div key={i} style={{ marginBottom: 14 }}>
              <strong>{i + 1}. {q.q}</strong>
              {q.options.map((o, j) => (
                <label className="check" key={j}>
                  <input type="radio" name={`q${i}`} checked={answers[i] === j} onChange={() => setAnswers(answers.map((a, k) => (k === i ? j : a)))} />
                  {o}
                </label>
              ))}
            </div>
          ))}
          {error && <p className="error">{error}</p>}
          <p className="row">
            <button className="btn secondary" onClick={() => setCard(total - 1)}>Back to the lesson</button>
            <button className="btn" onClick={submit}>Submit</button>
          </p>
        </div>
      )}
    </main>
  );
}
