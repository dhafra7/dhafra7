"use client";
import { useEffect, useState } from "react";
import SimBanner from "@/components/SimBanner";
import { postJson } from "@/components/live";
import { getCode, setCode } from "@/components/crewCode";
import { AL_DHAFRA_TOWNS, CREW_ROLES, type CrewApplicant, type CrewRole } from "@/lib/types";

export default function CrewApplyPage() {
  const [f, setF] = useState({ name: "", age: "", town: "", contact: "", languages: "" });
  const [roles, setRoles] = useState<CrewRole[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<CrewApplicant | null>(null);
  const [existing, setExisting] = useState("");
  const [codeIn, setCodeIn] = useState("");
  useEffect(() => setExisting(getCode()), []);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true); setError(null);
    const { ok, data } = await postJson<{ applicant: CrewApplicant }>("/api/crew/apply", { ...f, age: Number(f.age), rolesWanted: roles });
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not apply");
    setCode(data.applicant.id);
    setDone(data.applicant);
  }

  if (done) {
    return (
      <main>
        <h1>Welcome to the crew, {done.name.split(" ")[0]}</h1>
        <div className="success">
          Your crew code is <strong style={{ fontSize: "1.3rem" }}>{done.id}</strong>. Write it down. It is your login on this phone and any other.
        </div>
        <ul className="steps">
          <li><strong>Next:</strong> <a href="/crew/learn">do the five-minute module</a> and get your certificate.</li>
          <li>Then <a href="/crew/shifts">pick a paid shift</a> at Round 1.</li>
          <li>On the day, check in with your shift lead&apos;s code on <a href="/crew/me">your crew page</a>.</li>
        </ul>
        <p><a className="btn" href="/crew/learn">Start the module</a></p>
      </main>
    );
  }

  return (
    <main>
      <p className="eyebrow">Al Dhafra youth · ages 16 to 30</p>
      <h1>Join the youth crew</h1>
      <SimBanner />
      <p>
        Paid, certified shifts at every round: ushers, marshal assistants, camera assistants, social presenters and souq staff.
        Ages 16 to 30, no driving licence needed. Hours are logged for your CV. Round 1 shifts pay AED 40 an hour (simulation figure).
      </p>
      {existing && (
        <div className="card">
          <p>You already have a crew code on this phone: <strong>{existing}</strong>. <a href="/crew/me">Go to my crew page</a>.</p>
        </div>
      )}
      <form className="card" onSubmit={submit}>
        <h2 style={{ marginTop: 0 }}>Apply</h2>
        <label>Full name</label>
        <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
        <label>Age</label>
        <input inputMode="numeric" value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} required />
        <label>Your town</label>
        <select value={f.town} onChange={(e) => setF({ ...f, town: e.target.value })} required>
          <option value="">Choose…</option>
          {AL_DHAFRA_TOWNS.map((t) => <option key={t}>{t}</option>)}
        </select>
        <label>Phone or email</label>
        <input value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} required />
        <label>Roles you would like (pick any)</label>
        {CREW_ROLES.map((r) => (
          <label className="check" key={r}>
            <input type="checkbox" checked={roles.includes(r)} onChange={(e) => setRoles(e.target.checked ? [...roles, r] : roles.filter((x) => x !== r))} />
            {r}
          </label>
        ))}
        <label>Languages you speak</label>
        <input value={f.languages} onChange={(e) => setF({ ...f, languages: e.target.value })} placeholder="Arabic, English, …" />
        {error && <p className="error">{error}</p>}
        <p><button className="btn" disabled={busy}>{busy ? "Sending…" : "Apply"}</button></p>
      </form>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Already applied on another phone?</h3>
        <div className="row">
          <input style={{ maxWidth: 200 }} placeholder="CREW-XXXX" value={codeIn} onChange={(e) => setCodeIn(e.target.value)} />
          <button className="btn small secondary" onClick={() => { if (codeIn.trim()) { setCode(codeIn.trim()); location.href = "/crew/me"; } }}>Open my crew page</button>
        </div>
      </div>
    </main>
  );
}
