"use client";
import { useEffect, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import { postJson } from "@/components/live";
import "./feedback.css";

const SCRIPTS = "https://github.com/dhafra7/dhafra7/blob/main/docs/TESTER_SCRIPT_";

export default function FeedbackPage() {
  const [f, setF] = useState({ testerRole: "", script: "A", scriptOther: "", completed: "yes", minutes: "", confusing: "", wouldUse: "", missing: "", quote: "", ease: "", excitement: "", wouldTravel: "", dhafraLink: "" });
  const [quoteOk, setQuoteOk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false); // a second tap while the feedback is on its way is ignored
  const confirmation = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (done) confirmation.current?.focus(); }, [done]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setBusy(true); setError(null);
    const { ok, data } = await postJson("/api/feedback", { ...f, ease: f.ease ? Number(f.ease) : null, excitement: f.excitement ? Number(f.excitement) : null, quoteOk });
    sending.current = false;
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not save");
    setDone(true);
  }
  if (done) {
    return (
      <main className="feedback">
        <header className="page-header">
          <p className="eyebrow">Testing</p>
          <h1 ref={confirmation} tabIndex={-1}>Thank you</h1>
        </header>
        <p className="success feedback-sheet">Saved. We only use your role, never your name.</p>
      </main>
    );
  }
  return (
    <main className="feedback">
      <header className="page-header">
        <p className="eyebrow">Testing</p>
        <h1>Tester feedback</h1>
        <p className="lead">Two minutes. We record your role, not your name.</p>
      </header>
      <form className="sheet feedback-sheet" onSubmit={submit}>
        <label className="field">Your role <span className="opt">(e.g. university student, teacher, parent, Al Dhafra resident)</span>
          <input value={f.testerRole} onChange={set("testerRole")} required />
        </label>
        <label className="field">Which script did you follow? <span className="opt">(read {["A", "B", "C", "D", "E"].map((x, i, all) => (
            <span key={x}>{i ? (i === all.length - 1 ? " or " : ", ") : ""}<a href={`${SCRIPTS}${x}.md`} target="_blank" rel="noreferrer" aria-label={`Tester script ${x}, opens in a new tab`}>{x}</a></span>
          ))})</span>
          <select value={f.script} onChange={set("script")}>
            <option value="A">A: applicant (apply to compete)</option>
            <option value="B">B: judge (score a challenge)</option>
            <option value="C">C: youth crew (application and course)</option>
            <option value="D">D: fan (predict and watch)</option>
            <option value="E">E: fan pass, cafe and judging</option>
            <option value="other">Other</option>
          </select>
        </label>
        {f.script === "other" && (
          <label className="field">What did you try?
            <input placeholder="e.g. browsed the season calendar and visitor guide" value={f.scriptOther} onChange={set("scriptOther")} required maxLength={200} />
          </label>
        )}
        <div className="feedback-pair">
          <label className="field">Did you complete the script?
            <select value={f.completed} onChange={set("completed")}>
              <option value="yes">Yes, all of it</option>
              <option value="partly">Partly</option>
              <option value="no">No</option>
            </select>
          </label>
          <label className="field">About how many minutes did it take?
            <input inputMode="numeric" value={f.minutes} onChange={set("minutes")} />
          </label>
        </div>
        <Scale label="How easy was it?" low="Very hard" high="Very easy" name="ease" value={f.ease} onChange={(v) => setF({ ...f, ease: v })} />
        <Scale label="How exciting does Dhafra7 sound?" low="Not at all" high="Very" name="excitement" value={f.excitement} onChange={(v) => setF({ ...f, excitement: v })} />
        <label className="field">Would you travel to Al Dhafra to watch or compete?
          <select value={f.wouldTravel} onChange={set("wouldTravel")} required>
            <option value="">Choose…</option>
            <option value="yes">Yes</option>
            <option value="maybe">Maybe</option>
            <option value="no">No</option>
          </select>
        </label>
        <label className="field">Do you live in, or have family in, Al Dhafra? <span className="opt">(optional)</span>
          <select value={f.dhafraLink} onChange={set("dhafraLink")}>
            <option value="">Prefer not to say</option>
            <option value="live">I live in Al Dhafra</option>
            <option value="family">I have family there</option>
            <option value="neither">Neither</option>
          </select>
        </label>
        <label className="field">What confused you, even for a second?
          <textarea rows={3} value={f.confusing} onChange={set("confusing")} />
        </label>
        <label className="field">Would you take part for real (as a team member, judge or crew)? Why or why not?
          <textarea rows={3} value={f.wouldUse} onChange={set("wouldUse")} />
        </label>
        <label className="field">What was missing?
          <textarea rows={2} value={f.missing} onChange={set("missing")} />
        </label>
        <label className="field">One sentence we may quote <span className="opt">(optional)</span>
          <input value={f.quote} onChange={set("quote")} />
        </label>
        {f.quote.trim() && <label className="check"><input type="checkbox" checked={quoteOk} onChange={(e) => setQuoteOk(e.target.checked)} />You may quote this sentence, with my role only, in our submission.</label>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="send"><span /><button className="btn" disabled={busy}>{busy ? "Sending…" : "Send feedback"} <Arrow /></button></div>
      </form>
    </main>
  );
}

function Scale({ label, low, high, name, value, onChange }: { label: string; low: string; high: string; name: string; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset className="scale">
      <legend className="prompt">{label} <span className="sr-only">(1 {low.toLowerCase()}, 5 {high.toLowerCase()})</span></legend>
      <div className="scale-strip">
        {["1", "2", "3", "4", "5"].map((n) => (
          <label key={n}>
            <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} required />{n}
          </label>
        ))}
      </div>
      <div className="scale-ends" aria-hidden="true"><span>{low}</span><span>{high}</span></div>
    </fieldset>
  );
}
