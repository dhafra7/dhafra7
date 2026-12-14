"use client";
import { useState } from "react";
import SimBanner from "@/components/SimBanner";
import { postJson, useLiveState } from "@/components/live";
import { EMIRATES, EMIRATE_ARABIC, type Emirate, type Team } from "@/lib/types";

export default function RegisterPage() {
  const { state } = useLiveState(5000);
  const [emirate, setEmirate] = useState<Emirate | "">("");
  const [name, setName] = useState("");
  const [captainName, setCaptainName] = useState("");
  const [captainContact, setCaptainContact] = useState("");
  const [members, setMembers] = useState(["", "", "", ""]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Team | null>(null);

  const taken = (e: Emirate) => state?.teams.find((t) => t.emirate === e && !t.placeholder);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true); setError(null);
    const { ok, data } = await postJson<{ team: Team }>("/api/teams", { emirate, name, captainName, captainContact, members });
    setBusy(false);
    if (!ok) return setError(data.error ?? "Something went wrong");
    setDone(data.team);
  }

  if (done) {
    return (
      <main>
        <h1>You are in</h1>
        <div className="success">
          <strong>{done.name}</strong> now represents <strong>{done.emirate}</strong> in The Seven. Captain: {done.captainName}.
          {done.members.length > 0 && <> Members: {done.members.join(", ")}.</>}
        </div>
        <p>Your team appears on the <a href="/table">season table</a> straight away. Scores arrive once the judges publish each challenge.</p>
        <p><a className="btn secondary" href="/register" onClick={() => setDone(null)}>Register another emirate</a></p>
      </main>
    );
  }

  return (
    <main>
      <h1>Register your emirate&apos;s team</h1>
      <SimBanner />
      <p>One team per emirate, five people: a captain plus up to four members. Placeholder teams can be claimed; a registered team can only be changed by the organiser.</p>
      <form className="card" onSubmit={submit}>
        <label>Emirate</label>
        <select value={emirate} onChange={(e) => setEmirate(e.target.value as Emirate)} required>
          <option value="">Choose…</option>
          {EMIRATES.map((e) => (
            <option key={e} value={e} disabled={!!taken(e)}>
              {e} {EMIRATE_ARABIC[e]} {taken(e) ? `· taken by ${taken(e)!.name}` : "· open"}
            </option>
          ))}
        </select>
        <label>Team name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sharjah Sands" required minLength={3} />
        <label>Captain&apos;s name</label>
        <input value={captainName} onChange={(e) => setCaptainName(e.target.value)} required />
        <label>Captain&apos;s phone or email</label>
        <input value={captainContact} onChange={(e) => setCaptainContact(e.target.value)} placeholder="Only the organiser sees this" required />
        <label>Members (optional, up to four)</label>
        {members.map((m, i) => (
          <input key={i} value={m} style={{ marginBottom: 6 }} placeholder={`Member ${i + 1}`} onChange={(e) => setMembers(members.map((x, j) => (j === i ? e.target.value : x)))} />
        ))}
        {error && <p className="error">{error}</p>}
        <p><button className="btn" disabled={busy || !emirate}>{busy ? "Saving…" : "Register team"}</button></p>
      </form>
    </main>
  );
}
