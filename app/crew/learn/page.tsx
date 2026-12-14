"use client";
import { useEffect, useState } from "react";
import { postJson } from "@/components/live";
import { getCode } from "@/components/crewCode";
import { MODULE } from "@/lib/module";

export default function LearnPage() {
  const [code, setCodeState] = useState("");
  const [card, setCard] = useState(0);
  const [answers, setAnswers] = useState<number[]>(Array(MODULE.questions.length).fill(-1));
  const [result, setResult] = useState<{ score: number; passMark: number; passed: boolean; certificateCode: string | null; correct: number[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => setCodeState(getCode()), []);

  const total = MODULE.cards.length;
  const inQuiz = card >= total;

  async function submit() {
    if (answers.some((a) => a < 0)) return setError("Answer every question");
    setError(null);
    const { ok, data } = await postJson<typeof result>("/api/crew/quiz", { code, answers });
    if (!ok || !data) return setError((data as { error?: string })?.error ?? "Could not submit");
    setResult(data);
  }

  if (!code) return <main><h1>Training module</h1><p className="error">No crew code on this phone. <a href="/crew">Apply first</a>, or enter your code there.</p></main>;

  if (result) {
    return (
      <main>
        <h1>{result.passed ? "Certified" : "Not yet"}</h1>
        <div className={result.passed ? "success" : "error"}>
          You scored {result.score} out of {MODULE.questions.length}. Pass mark {result.passMark}.
          {result.passed && <> Certificate <strong>{result.certificateCode}</strong> is on your record.</>}
        </div>
        {!result.passed && <p>Read the cards again and retry. The answers you missed are marked below.</p>}
        <ol>
          {MODULE.questions.map((q, i) => (
            <li key={i} style={{ marginBottom: 8 }}>
              {q.q}<br />
              <small>{answers[i] === q.answer ? "Correct." : `Correct answer: ${q.options[q.answer]}`}</small>
            </li>
          ))}
        </ol>
        {result.passed ? <p><a className="btn" href="/crew/shifts">Pick a shift</a></p> : <p><button className="btn" onClick={() => { setResult(null); setCard(0); setAnswers(Array(MODULE.questions.length).fill(-1)); }}>Try again</button></p>}
      </main>
    );
  }

  return (
    <main>
      <p className="eyebrow">Youth crew · training</p>
      <h1>{MODULE.title}</h1>
      <p className="muted">About {MODULE.minutes} minutes. Crew code {code}.</p>
      {!inQuiz ? (
        <div className="card">
          <small>Card {card + 1} of {total}</small>
          <h2 style={{ marginTop: 4 }}>{MODULE.cards[card].heading}</h2>
          <p style={{ fontSize: "1.05rem" }}>{MODULE.cards[card].body}</p>
          <p className="row">
            {card > 0 && <button className="btn secondary" onClick={() => setCard(card - 1)}>Back</button>}
            <button className="btn" onClick={() => setCard(card + 1)}>{card + 1 === total ? "Take the check" : "Next"}</button>
          </p>
        </div>
      ) : (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Five quick questions</h2>
          {MODULE.questions.map((q, i) => (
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
            <button className="btn secondary" onClick={() => setCard(total - 1)}>Back to the cards</button>
            <button className="btn" onClick={submit}>Submit</button>
          </p>
        </div>
      )}
    </main>
  );
}
