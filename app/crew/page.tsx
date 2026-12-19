"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import LiwaBackdrop from "@/components/LiwaBackdrop";
import SimBanner from "@/components/SimBanner";
import { useT } from "@/components/LangProvider";
import { postJson } from "@/components/live";
import { rich } from "@/lib/i18n/rich";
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
  const t = useT();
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
          {t(v)}
        </label>
      ))}
    </div>
  );

  if (done) {
    return (
      <main className="crew">
        <header className="page-header">
          <p className="eyebrow">{t("Youth crew, application received")}</p>
          <h1 ref={confirmation} tabIndex={-1}>{t("Welcome to the crew, {name}", { name: done.name.split(" ")[0] })}</h1>
        </header>
        <div className="crew-done">
          <section className="crew-code-card">
            <span className="label">{t("Your crew code")}</span>
            <b dir="ltr">{done.id}</b>
            <p>{t("Write it down. You need it to log in.")}</p>
          </section>
          <section className="sheet">
            <h2>{t("What to do next")}</h2>
            <ol className="crew-next">
              <li>{rich(t("<0>Do the crew course</0>: 4 short lessons, each with a quick test."), [(s) => <Link href="/crew/learn">{s}</Link>])}</li>
              <li>{rich(t("Pass the lesson for your role, then <0>book a shift</0>."), [(s) => <Link href="/crew/shifts">{s}</Link>])}</li>
              <li>{rich(t("On the day, check in on <0>your crew page</0> with the code your leader gives you."), [(s) => <Link href="/crew/me">{s}</Link>])}</li>
            </ol>
            <Link className="btn" href="/crew/learn">{t("Start the course")} <Arrow /></Link>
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
          <p className="eyebrow">{t("Al Dhafra youth, ages 16 to 30")}</p>
          <h1>{t("Join the youth crew")}</h1>
          <p className="lead">
            {t("Paid work at every round for ages 16 to 30. Do a short course, then book shifts. No driving licence needed.")}
          </p>
        </div>
      </section>
      <div className="wrap crew-apply">
        <SimBanner />
        {existing !== "" && (
          <div className={existing === null ? "card crew-saved crew-in" : "card crew-saved"}>
            <span className="label">{t("On this device")}</span>
            {/* Until the saved code is read, a hidden stand-in of the same length keeps the line breaks. */}
            <p>{rich(t("You already have a crew code on this device: <0>{code}</0>.", { code: existing ?? "CREW-0000" }), [(x) => <strong dir="ltr" data-pending={existing === null || undefined}>{x}</strong>])}</p>
            <Link className="go" href="/crew/me">{t("Go to my crew page")} <Arrow /></Link>
          </div>
        )}
        <form className="sheet crew-form" onSubmit={submit}>
          <fieldset disabled={busy}>
            <legend><span className="step">01</span>{t("About you")}</legend>
            <div className="fields">
              <label className="field wide">{t("Full name")}
                <input autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
              </label>
              <label className="field">{t("Age")}
                <input inputMode="numeric" value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} required />
              </label>
              <label className="field">{t("Your town")}
                <select value={f.town} onChange={(e) => setF({ ...f, town: e.target.value })} required>
                  <option value="">{t("Choose…")}</option>
                  {AL_DHAFRA_TOWNS.map((x) => <option key={x} value={x}>{t(x)}</option>)}
                </select>
              </label>
              {f.town === "Other" && (
                <label className="field wide">{t("Your town")}
                  <input placeholder={t("Write your town")} value={f.townOther} onChange={(e) => setF({ ...f, townOther: e.target.value })} required maxLength={60} />
                </label>
              )}
              <label className="field wide">{t("Phone or email")}
                <input dir="ltr" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} required />
              </label>
            </div>
          </fieldset>

          <fieldset disabled={busy}>
            <legend><span className="step">02</span>{t("Your crew work")}</legend>
            <div className="fields">
              <div className="wide">
                <p className="prompt" id="roles-label">{t("Roles you would like")} <span className="opt">{t("(pick any)")}</span></p>
                {chips(CREW_ROLES, roles, (v, on) => toggle(roles, (x) => setRoles(x as CrewRole[]), v, on), "roles-label")}
              </div>
              <div className="wide">
                <p className="prompt" id="lang-label">{t("Languages you speak")}</p>
                <small>{t("Choose one or more.")}</small>
                {chips(CREW_LANGUAGES, languages, (v, on) => toggle(languages, setLanguages, v, on), "lang-label")}
              </div>
              {languages.includes("Other") && (
                <label className="field wide">{t("Other languages")}
                  <input placeholder={t("e.g. Swahili, Somali")} value={f.languagesOther} onChange={(e) => setF({ ...f, languagesOther: e.target.value })} required maxLength={80} />
                </label>
              )}
              <label className="field wide">{t("Do you study or work?")}
                <select value={f.occupation} onChange={(e) => setF({ ...f, occupation: e.target.value })} required>
                  <option value="">{t("Choose…")}</option>
                  {CREW_OCCUPATIONS.map((o) => <option key={o} value={o}>{t(o)}</option>)}
                </select>
              </label>
              {f.occupation === "Other" && (
                <label className="field wide">{t("What you do")}
                  <input placeholder={t("Tell us what you do")} value={f.occupationOther} onChange={(e) => setF({ ...f, occupationOther: e.target.value })} required maxLength={60} />
                </label>
              )}
              <div className="wide">
                <p className="prompt" id="exp-label">{t("Experience")} <span className="opt">{t("(pick any)")}</span></p>
                {chips(CREW_EXPERIENCE, experience, (v, on) => toggle(experience, setExperience, v, on), "exp-label")}
              </div>
              {experience.includes("Other") && (
                <label className="field wide">{t("Other experience")}
                  <input placeholder={t("Describe your other experience")} value={f.experienceOther} onChange={(e) => setF({ ...f, experienceOther: e.target.value })} required maxLength={60} />
                </label>
              )}
              <div className="wide">
                <p className="prompt" id="days-label">{t("Days you can work at a round")}</p>
                {chips(CREW_DAYS, days, (v, on) => toggle(days, setDays, v, on), "days-label")}
              </div>
              <label className="field wide">{t("Why do you want to join the crew?")}
                <textarea rows={3} value={f.why} onChange={(e) => setF({ ...f, why: e.target.value })} required minLength={15} maxLength={400} placeholder={t("One or two sentences")} />
              </label>
            </div>
          </fieldset>

          {minor && (
            <fieldset disabled={busy} className="crew-minor-fieldset">
              <legend><span className="step">03</span>{t("Parent or guardian")}</legend>
              <p className="hint">{t("You are under 18, so a parent or guardian must agree.")}</p>
              <div className="fields">
                <label className="field">{t("Parent or guardian's name")}
                  <input value={f.guardianName} onChange={(e) => setF({ ...f, guardianName: e.target.value })} required />
                </label>
                <label className="field">{t("Parent or guardian's phone")}
                  <input type="tel" dir="ltr" value={f.guardianContact} onChange={(e) => setF({ ...f, guardianContact: e.target.value })} required />
                </label>
              </div>
              <label className="check"><input type="checkbox" checked={guardianConsent} onChange={(e) => setGuardianConsent(e.target.checked)} required />{t("My parent or guardian agrees that I join the crew.")}</label>
            </fieldset>
          )}

          {error && <p className="error" role="alert">{t(error)}</p>}
          <div className="send"><span /><button className="btn" disabled={busy}>{t(busy ? "Sending…" : "Apply")} <Arrow /></button></div>
        </form>
        <form className="card crew-return" onSubmit={(e) => { e.preventDefault(); if (codeIn.trim()) { setCode(codeIn.trim()); location.href = "/crew/me"; } }}>
          <h2>{t("Already applied on another device?")}</h2>
          <label className="field">{t("Your crew code")}
            <input dir="ltr" placeholder="CREW-XXXX" value={codeIn} onChange={(e) => setCodeIn(e.target.value)} />
          </label>
          <button className="btn secondary">{t("Open my crew page")}</button>
        </form>
      </div>
    </main>
  );
}
