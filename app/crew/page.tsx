"use client";
import { useEffect, useState } from "react";
import SimBanner from "@/components/SimBanner";
import { postJson } from "@/components/live";
import { getCode, setCode } from "@/components/crewCode";
import { AL_DHAFRA_TOWNS, CREW_DAYS, CREW_EXPERIENCE, CREW_LANGUAGES, CREW_OCCUPATIONS, CREW_ROLES, type CrewApplicant, type CrewRole } from "@/lib/types";

export default function CrewApplyPage() {
  const [f, setF] = useState({ name: "", age: "", town: "", contact: "", occupation: "", why: "", guardianName: "", guardianContact: "", townOther: "", occupationOther: "", experienceOther: "", languagesOther: "" });
  const [languages, setLanguages] = useState<string[]>([]);
  const [roles, setRoles] = useState<CrewRole[]>([]);
  const [experience, setExperience] = useState<string[]>([]);
  const [days, setDays] = useState<string[]>([]);
  const [guardianConsent, setGuardianConsent] = useState(false);
  const minor = Number(f.age) >= 16 && Number(f.age) < 18;
  const toggle = (list: string[], set: (v: string[]) => void, v: string, on: boolean) => set(on ? [...list, v] : list.filter((x) => x !== v));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<CrewApplicant | null>(null);
  const [existing, setExisting] = useState("");
  const [codeIn, setCodeIn] = useState("");
  useEffect(() => setExisting(getCode()), []);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (languages.length === 0) return setError("Pick at least one language you speak");
    setBusy(true); setError(null);
    const { ok, data } = await postJson<{ applicant: CrewApplicant }>("/api/crew/apply", { ...f, age: Number(f.age), rolesWanted: roles, languages, experience, days, guardianConsent });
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
          <li><strong>Next:</strong> <a href="/crew/learn">take the crew course</a>: four short core lessons, each with a mini test, give you your certificate.</li>
          <li>Pass the lesson for each role you want, then <a href="/crew/shifts">pick a paid shift</a> at Round 1.</li>
          <li>On the day, check in with your shift lead&apos;s code on <a href="/crew/me">your crew page</a>.</li>
        </ul>
        <p><a className="btn" href="/crew/learn">Start the course</a></p>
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
        {f.town === "Other" && <input aria-label="Your town" placeholder="Write your town" value={f.townOther} onChange={(e) => setF({ ...f, townOther: e.target.value })} required maxLength={60} />}
        <label>Phone or email</label>
        <input value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} required />
        <label>Roles you would like (pick any)</label>
        {CREW_ROLES.map((r) => (
          <label className="check" key={r}>
            <input type="checkbox" checked={roles.includes(r)} onChange={(e) => setRoles(e.target.checked ? [...roles, r] : roles.filter((x) => x !== r))} />
            {r}
          </label>
        ))}
        <label id="lang-label">Languages you speak</label>
        <details className="multi-select">
          <summary aria-labelledby="lang-label">{languages.length ? languages.join(", ") : "Choose one or more…"}</summary>
          <div className="multi-options">
            {CREW_LANGUAGES.map((l) => (
              <label className="check" key={l}><input type="checkbox" checked={languages.includes(l)} onChange={(e) => toggle(languages, setLanguages, l, e.target.checked)} />{l}</label>
            ))}
          </div>
        </details>
        {languages.includes("Other") && <input aria-label="Other languages" placeholder="Which other languages? e.g. Swahili, Somali" value={f.languagesOther} onChange={(e) => setF({ ...f, languagesOther: e.target.value })} required maxLength={80} />}
        <label>Do you study or work?</label>
        <select value={f.occupation} onChange={(e) => setF({ ...f, occupation: e.target.value })} required>
          <option value="">Choose…</option>
          {CREW_OCCUPATIONS.map((o) => <option key={o}>{o}</option>)}
        </select>
        {f.occupation === "Other" && <input aria-label="What you do" placeholder="Tell us what you do" value={f.occupationOther} onChange={(e) => setF({ ...f, occupationOther: e.target.value })} required maxLength={60} />}
        <label>Experience (pick any)</label>
        {CREW_EXPERIENCE.map((x) => (
          <label className="check" key={x}><input type="checkbox" checked={experience.includes(x)} onChange={(e) => toggle(experience, setExperience, x, e.target.checked)} />{x}</label>
        ))}
        {experience.includes("Other") && <input aria-label="Other experience" placeholder="Describe your other experience" value={f.experienceOther} onChange={(e) => setF({ ...f, experienceOther: e.target.value })} required maxLength={60} />}
        <label>Days you can work at a round</label>
        {CREW_DAYS.map((x) => (
          <label className="check" key={x}><input type="checkbox" checked={days.includes(x)} onChange={(e) => toggle(days, setDays, x, e.target.checked)} />{x}</label>
        ))}
        <label>Why do you want to join the crew?</label>
        <textarea rows={3} value={f.why} onChange={(e) => setF({ ...f, why: e.target.value })} required minLength={15} maxLength={400} placeholder="One or two sentences" />
        {minor && (
          <>
            <p className="muted"><small>You are under 18, so a parent or guardian must agree.</small></p>
            <label>Parent or guardian&apos;s name</label>
            <input value={f.guardianName} onChange={(e) => setF({ ...f, guardianName: e.target.value })} required />
            <label>Parent or guardian&apos;s phone</label>
            <input type="tel" value={f.guardianContact} onChange={(e) => setF({ ...f, guardianContact: e.target.value })} required />
            <label className="check"><input type="checkbox" checked={guardianConsent} onChange={(e) => setGuardianConsent(e.target.checked)} required />My parent or guardian agrees that I join the crew.</label>
          </>
        )}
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
