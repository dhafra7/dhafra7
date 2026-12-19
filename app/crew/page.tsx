"use client";
import { useEffect, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import LiwaBackdrop from "@/components/LiwaBackdrop";
import SimBanner from "@/components/SimBanner";
import { postJson } from "@/components/live";
import { setCode, useCrewCode } from "@/components/crewCode";
import { latinDigits } from "@/lib/text";
import { AL_DHAFRA_TOWNS, CREW_DAYS, CREW_EXPERIENCE, CREW_LANGUAGES, CREW_OCCUPATIONS, CREW_ROLES, type CrewApplicant, type CrewRole } from "@/lib/types";

export default function CrewApplyPage() {
  const [f, setF] = useState({ name: "", age: "", town: "", contact: "", occupation: "", why: "", guardianName: "", guardianContact: "", townOther: "", occupationOther: "", experienceOther: "", languagesOther: "" });
  const [languages, setLanguages] = useState<string[]>([]);
  const [roles, setRoles] = useState<CrewRole[]>([]);
  const [experience, setExperience] = useState<string[]>([]);
  const [days, setDays] = useState<string[]>([]);
  const [guardianConsent, setGuardianConsent] = useState(false);
  const age = Number(latinDigits(f.age.trim()));
  const minor = age >= 16 && age < 18;
  const toggle = (list: string[], set: (v: string[]) => void, v: string, on: boolean) => set(on ? [...list, v] : list.filter((x) => x !== v));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<CrewApplicant | null>(null);
  const existing = useCrewCode();
  const [codeIn, setCodeIn] = useState("");
  const [from, setFrom] = useState("");
  const confirmation = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    setFrom(new URLSearchParams(location.search).get("from") ?? "");
  }, []);
  useEffect(() => { if (done) confirmation.current?.focus(); }, [done]);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (languages.length === 0) return setError("Pick at least one language you speak");
    setBusy(true); setError(null);
    try {
      const { ok, data } = await postJson<{ applicant: CrewApplicant }>("/api/crew/apply", { ...f, rolesWanted: roles, languages, experience, days, guardianConsent, from });
      if (!ok) return setError(data.error ?? "Could not apply");
      setCode(data.applicant.id);
      setDone(data.applicant);
    } catch {
      setError("Could not apply");
    } finally {
      setBusy(false);
    }
  }

  const chips = (list: readonly string[], chosen: string[], onToggle: (v: string, on: boolean) => void, labelId: string) => (
    <div className="chips" role="group" aria-labelledby={labelId}>
      {list.map((v) => (
        <label className="chip" key={v}>
          <input type="checkbox" checked={chosen.includes(v)} onChange={(e) => onToggle(v, e.target.checked)} />
          <span className="box" aria-hidden="true" />
          {v}
        </label>
      ))}
    </div>
  );

  if (done) {
    return (
      <main className="crew">
        <header className="page-header">
          <p className="eyebrow">Youth crew, application received</p>
          <h1 ref={confirmation} tabIndex={-1}>Welcome to the crew, {done.name.split(" ")[0]}</h1>
        </header>
        <div className="crew-done">
          <section className="crew-code-card">
            <span className="label">Your crew code</span>
            <b>{done.id}</b>
            <p>Write it down. You need it to log in.</p>
          </section>
          <section className="sheet">
            <h2>What to do next</h2>
            <ol className="crew-next">
              <li><a href="/crew/learn">Do the crew course</a>: 4 short lessons, each with a quick test.</li>
              <li>Pass the lesson for your role, then <a href="/crew/shifts">book a shift</a>.</li>
              <li>On the day, check in on <a href="/crew/me">your crew page</a> with the code your leader gives you.</li>
            </ol>
            <a className="btn" href="/crew/learn">Start the course <Arrow /></a>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="full-bleed crew">
      <section className="land on-dark intro">
        <LiwaBackdrop />
        <div className="wrap">
          <p className="eyebrow">Al Dhafra youth, ages 16 to 30</p>
          <h1>Join the youth crew</h1>
          <p className="lead">
            Paid work at every round for ages 16 to 30. Do a short course, then book shifts. No driving licence needed.
          </p>
        </div>
      </section>
      <div className="wrap crew-apply">
        <SimBanner />
        {existing !== "" && (
          <div className={existing === null ? "card crew-saved crew-in" : "card crew-saved"}>
            <span className="label">On this device</span>
            {/* Until the saved code is read, a hidden stand-in of the same length keeps the line breaks. */}
            <p>You already have a crew code on this device: <strong dir="ltr" data-pending={existing === null || undefined}>{existing ?? "CREW-0000"}</strong>.</p>
            <a className="go" href="/crew/me">Go to my crew page <Arrow /></a>
          </div>
        )}
        <form className="sheet crew-form" onSubmit={submit}>
          <fieldset disabled={busy}>
            <legend><span className="step">01</span>About you</legend>
            <div className="fields">
              <label className="field wide">Full name
                <input autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
              </label>
              <label className="field">Age
                <input inputMode="numeric" value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} required />
              </label>
              <label className="field">Your town
                <select value={f.town} onChange={(e) => setF({ ...f, town: e.target.value })} required>
                  <option value="">Choose…</option>
                  {AL_DHAFRA_TOWNS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              {f.town === "Other" && (
                <label className="field wide">Your town
                  <input placeholder="Write your town" value={f.townOther} onChange={(e) => setF({ ...f, townOther: e.target.value })} required maxLength={60} />
                </label>
              )}
              <label className="field wide">Phone or email
                <input dir="ltr" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} required />
              </label>
            </div>
          </fieldset>

          <fieldset disabled={busy}>
            <legend><span className="step">02</span>Your crew work</legend>
            <div className="fields">
              <div className="wide">
                <p className="prompt" id="roles-label">Roles you would like <span className="opt">(pick any)</span></p>
                {chips(CREW_ROLES, roles, (v, on) => toggle(roles, (x) => setRoles(x as CrewRole[]), v, on), "roles-label")}
              </div>
              <div className="wide">
                <p className="prompt" id="lang-label">Languages you speak</p>
                <small>Choose one or more.</small>
                {chips(CREW_LANGUAGES, languages, (v, on) => toggle(languages, setLanguages, v, on), "lang-label")}
              </div>
              {languages.includes("Other") && (
                <label className="field wide">Other languages
                  <input placeholder="e.g. Swahili, Somali" value={f.languagesOther} onChange={(e) => setF({ ...f, languagesOther: e.target.value })} required maxLength={80} />
                </label>
              )}
              <label className="field wide">Do you study or work?
                <select value={f.occupation} onChange={(e) => setF({ ...f, occupation: e.target.value })} required>
                  <option value="">Choose…</option>
                  {CREW_OCCUPATIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
              {f.occupation === "Other" && (
                <label className="field wide">What you do
                  <input placeholder="Tell us what you do" value={f.occupationOther} onChange={(e) => setF({ ...f, occupationOther: e.target.value })} required maxLength={60} />
                </label>
              )}
              <div className="wide">
                <p className="prompt" id="exp-label">Experience <span className="opt">(pick any)</span></p>
                {chips(CREW_EXPERIENCE, experience, (v, on) => toggle(experience, setExperience, v, on), "exp-label")}
              </div>
              {experience.includes("Other") && (
                <label className="field wide">Other experience
                  <input placeholder="Describe your other experience" value={f.experienceOther} onChange={(e) => setF({ ...f, experienceOther: e.target.value })} required maxLength={60} />
                </label>
              )}
              <div className="wide">
                <p className="prompt" id="days-label">Days you can work at a round</p>
                {chips(CREW_DAYS, days, (v, on) => toggle(days, setDays, v, on), "days-label")}
              </div>
              <label className="field wide">Why do you want to join the crew?
                <textarea rows={3} value={f.why} onChange={(e) => setF({ ...f, why: e.target.value })} required minLength={15} maxLength={400} placeholder="One or two sentences" />
              </label>
            </div>
          </fieldset>

          {minor && (
            <fieldset disabled={busy} className="crew-minor-fieldset">
              <legend><span className="step">03</span>Parent or guardian</legend>
              <p className="hint">You are under 18, so a parent or guardian must agree.</p>
              <div className="fields">
                <label className="field">Parent or guardian&apos;s name
                  <input value={f.guardianName} onChange={(e) => setF({ ...f, guardianName: e.target.value })} required />
                </label>
                <label className="field">Parent or guardian&apos;s phone
                  <input type="tel" dir="ltr" value={f.guardianContact} onChange={(e) => setF({ ...f, guardianContact: e.target.value })} required />
                </label>
              </div>
              <label className="check"><input type="checkbox" checked={guardianConsent} onChange={(e) => setGuardianConsent(e.target.checked)} required />My parent or guardian agrees that I join the crew.</label>
            </fieldset>
          )}

          {error && <p className="error" role="alert">{error}</p>}
          <div className="send"><span /><button className="btn" disabled={busy}>{busy ? "Sending…" : "Apply"} <Arrow /></button></div>
        </form>
        <form className="card crew-return" onSubmit={(e) => { e.preventDefault(); if (codeIn.trim()) { setCode(codeIn.trim()); location.href = "/crew/me"; } }}>
          <h2>Already applied on another device?</h2>
          <label className="field">Your crew code
            <input dir="ltr" placeholder="CREW-XXXX" value={codeIn} onChange={(e) => setCodeIn(e.target.value)} />
          </label>
          <button className="btn secondary">Open my crew page</button>
        </form>
      </div>
    </main>
  );
}
