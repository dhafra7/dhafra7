"use client";
import { useState } from "react";
import { postJson } from "@/components/live";

export default function FeedbackPage() {
  const [f, setF] = useState({ testerRole: "", script: "A", completed: "yes", minutes: "", confusing: "", wouldUse: "", missing: "", quote: "" });
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const { ok, data } = await postJson("/api/feedback", { ...f, minutes: f.minutes ? Number(f.minutes) : null });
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
          <option value="A">A: team captain, then judge</option>
          <option value="B">B: Al Dhafra youth crew</option>
          <option value="other">Other / just explored</option>
        </select>
        <label>Did you complete the script?</label>
        <select value={f.completed} onChange={set("completed")}>
          <option value="yes">Yes, all of it</option>
          <option value="partly">Partly</option>
          <option value="no">No</option>
        </select>
        <label>About how many minutes did it take?</label>
        <input inputMode="numeric" value={f.minutes} onChange={set("minutes")} />
        <label>What confused you, even for a second?</label>
        <textarea rows={3} value={f.confusing} onChange={set("confusing")} />
        <label>Would you take part for real (as a team member, judge or crew)? Why or why not?</label>
        <textarea rows={3} value={f.wouldUse} onChange={set("wouldUse")} />
        <label>What was missing?</label>
        <textarea rows={2} value={f.missing} onChange={set("missing")} />
        <label>One sentence we may quote (optional)</label>
        <input value={f.quote} onChange={set("quote")} />
        {error && <p className="error">{error}</p>}
        <p><button className="btn">Send feedback</button></p>
      </form>
    </main>
  );
}
