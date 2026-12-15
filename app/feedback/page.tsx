"use client";
import { useState } from "react";
import { postJson } from "@/components/live";

export default function FeedbackPage() {
  const [f, setF] = useState({ testerRole: "", script: "A", scriptOther: "", completed: "yes", minutes: "", confusing: "", wouldUse: "", missing: "", quote: "", ease: "", excitement: "", wouldTravel: "", dhafraLink: "" });
  const [quoteOk, setQuoteOk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const { ok, data } = await postJson("/api/feedback", { ...f, minutes: f.minutes ? Number(f.minutes) : null, ease: f.ease ? Number(f.ease) : null, excitement: f.excitement ? Number(f.excitement) : null, quoteOk });
    if (!ok) return setError(data.error ?? "Could not save");
    setDone(true);
  }
  if (done) return <main><h1>Thank you</h1><p className="success">Your feedback is saved. It goes into our Milestone 3 write-up under your role only, never your name.</p></main>;
  return (
    <main>
      <p className="eyebrow">Milestone 3 testing</p>
      <h1>Tester feedback</h1>
      <p>Two minutes. We record your role, not your name.</p>
      <form className="card" onSubmit={submit}>
        <label>Your role (e.g. university student, teacher, parent, Al Dhafra resident)</label>
        <input value={f.testerRole} onChange={set("testerRole")} required />
        <label>Which script did you follow?</label>
        <select value={f.script} onChange={set("script")}>
          <option value="A">A: applicant (apply to compete)</option>
          <option value="B">B: judge (score a challenge)</option>
          <option value="C">C: youth crew (application and course)</option>
          <option value="other">Other</option>
        </select>
        {f.script === "other" && <input aria-label="What did you try?" placeholder="What did you try? e.g. browsed the season calendar and visitor guide" value={f.scriptOther} onChange={set("scriptOther")} required maxLength={200} />}
        <label>Did you complete the script?</label>
        <select value={f.completed} onChange={set("completed")}>
          <option value="yes">Yes, all of it</option>
          <option value="partly">Partly</option>
          <option value="no">No</option>
        </select>
        <label>About how many minutes did it take?</label>
        <input inputMode="numeric" value={f.minutes} onChange={set("minutes")} />
        <Scale label="How easy was it? (1 very hard, 5 very easy)" name="ease" value={f.ease} onChange={(v) => setF({ ...f, ease: v })} />
        <Scale label="How exciting does Dhafra7 sound? (1 not at all, 5 very)" name="excitement" value={f.excitement} onChange={(v) => setF({ ...f, excitement: v })} />
        <label>Would you travel to Al Dhafra to watch or compete?</label>
        <select value={f.wouldTravel} onChange={set("wouldTravel")} required>
          <option value="">Choose…</option>
          <option value="yes">Yes</option>
          <option value="maybe">Maybe</option>
          <option value="no">No</option>
        </select>
        <label>Do you live in, or have family in, Al Dhafra? (optional)</label>
        <select value={f.dhafraLink} onChange={set("dhafraLink")}>
          <option value="">Prefer not to say</option>
          <option value="live">I live in Al Dhafra</option>
          <option value="family">I have family there</option>
          <option value="neither">Neither</option>
        </select>
        <label>What confused you, even for a second?</label>
        <textarea rows={3} value={f.confusing} onChange={set("confusing")} />
        <label>Would you take part for real (as a team member, judge or crew)? Why or why not?</label>
        <textarea rows={3} value={f.wouldUse} onChange={set("wouldUse")} />
        <label>What was missing?</label>
        <textarea rows={2} value={f.missing} onChange={set("missing")} />
        <label>One sentence we may quote (optional)</label>
        <input value={f.quote} onChange={set("quote")} />
        {f.quote.trim() && <label className="check"><input type="checkbox" checked={quoteOk} onChange={(e) => setQuoteOk(e.target.checked)} />You may quote this sentence, with my role only, in our submission.</label>}
        {error && <p className="error">{error}</p>}
        <p><button className="btn">Send feedback</button></p>
      </form>
    </main>
  );
}

function Scale({ label, name, value, onChange }: { label: string; name: string; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset className="scale">
      <legend>{label}</legend>
      <div>
        {["1", "2", "3", "4", "5"].map((n) => (
          <label key={n} className={value === n ? "on" : undefined}>
            <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} required />{n}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
