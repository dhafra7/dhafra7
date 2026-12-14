"use client";

import { useEffect, useRef, useState } from "react";
import SimBanner from "@/components/SimBanner";
import { postJson, useLiveState } from "@/components/live";
import { EMIRATES, EMIRATE_ARABIC, type Emirate, type Team } from "@/lib/types";
import styles from "./register.module.css";

function Landscape() {
  return (
    <svg className={styles.landscape} viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="sand" x2="0.3" y2="1">
          <stop stopColor="#ffce89" /><stop offset="1" stopColor="#d36a35" />
        </linearGradient>
        <linearGradient id="shade" x2="0.1" y2="1">
          <stop stopColor="#b44e29" /><stop offset="1" stopColor="#782f1b" />
        </linearGradient>
        <g id="palm" fill="#73341e">
          <path d="M-3 1Q4-28 0-59Q8-31 3 1Z" />
          {[0, 1].map(i => (
            <path key={i} transform={i ? "scale(-1 1)" : undefined} d="M0-55Q13-75 30-62L22-64L23-62Q12-63 4-56Q31-64 36-42L29-49L30-46L23-52L24-49Q12-56 6-54Q25-52 19-30L16-38L15-35Q12-48 0-53Q10-74 0-81Q-3-70 0-55" />
          ))}
        </g>
        <g id="tower">
          <path fill="#ac512c" d="M0 0L4-66H1V-76H7V-71H12V-76H18V-71H24V-76H30V-71H36V-76H42V-66H39L43 0Z" />
          <path fill="#e59150" d="M0 0L4-66H1V-76H7V-71H12V-76H18V-66L15 0Z" />
          <path stroke="#74351e" strokeWidth="3" d="M25-58v7m8-7v7M25-37v7m8-7v7" />
        </g>
      </defs>
      <circle cx="1040" cy="137" r="82" fill="#fff4ca" />
      <path fill="none" stroke="#863f24" strokeWidth="2" d="M895 88q10-1 16 7q2-8 13-11m-70 24q8 0 12 5q4-7 11-7m63-43q7-1 11 5q4-6 10-7" />
      <path fill="#f3bb79" d="M0 263Q370 264 641 206T929 172Q1050 187 1163 145T1440 125V320H0Z" />
      <path fill="#e99858" d="M400 320Q780 132 873 183T1210 182L1440 142V320Z" />
      <path fill="url(#sand)" d="M0 320Q690 287 857 191Q889 174 990 204T1440 153V320Z" />
      <g transform="translate(1140 183)">
        <path fill="#b65d34" d="M10 0V-45H140V0Z" />
        <path stroke="#d58043" strokeWidth="8" strokeDasharray="6 5" d="M10-45H140" />
        <path fill="#76331d" d="M64 0V-21Q76-43 88-21V0" />
        <use href="#tower" transform="translate(-4) scale(.82)" /><use href="#tower" transform="translate(110) scale(1.15)" />
        <use href="#palm" transform="translate(175 7) scale(.8)" /><use href="#palm" transform="translate(203 5) scale(.55)" />
        <use href="#palm" transform="translate(-25 9) scale(.48)" />
      </g>
      <path fill="#c86936" d="M500 320Q750 286 1080 190Q1200 151 1440 199V320Z" />
      <path fill="url(#sand)" d="M0 320Q545 294 875 239T1170 174Q1058 207 1030 244T940 320Z" />
      <path fill="url(#shade)" d="M675 320Q950 246 1113 232T1440 167V320Z" />
      <path fill="url(#sand)" d="M475 320Q800 300 966 261T1203 223Q1090 231 1000 280T908 320Z" />
      <path fill="#e28444" d="M1010 320Q1190 296 1325 240T1440 212V320Z" />
      <use href="#palm" transform="translate(1375 288) scale(1.55)" /><use href="#palm" transform="translate(1321 293) scale(1.05)" />
      <path fill="#82381f" d="M1070 320Q1260 246 1440 270V320Z" />
    </svg>
  );
}

const landmarks: Record<Emirate, string> = {
  "Abu Dhabi": "M2 30h44M5 30V10l2-5 2 5v20m30 0V10l2-5 2 5v20M3 13h8m26 0h8M10 30V20h28v10M17 20c-4-8 7-8 7-14 0 6 11 6 7 14M24 6V3M21 30v-5q3-5 6 0v5M14 25v5m20-5v5",
  Dubai: "M3 30h42M14 30V20h4V13h4V8h2V1m0 7h2v8h4v8h4v6M7 30V18l4-3v15m26 0V13l4 5v12M22 21v9m4-11v11",
  Sharjah: "M3 30h42M6 30V11l2-6 2 6v19m28 0V11l2-6 2 6v19M4 15h8m24 0h8M11 21h26M15 21q-1-8 9-12 10 4 9 12M24 9V5M14 30v-4q2-5 4 0v4m4 0v-4q2-5 4 0v4m4 0v-4q2-5 4 0v4",
  Ajman: "M2 30h44M5 30V9h3v3h4V9h3v21m18 0V9h3v3h4V9h3v21M15 18h18M21 30v-6q3-5 6 0v6M10 17v3m28-3v3M24 18V4l7 3-7 2",
  "Umm Al Quwain": "M3 28q5 4 10 1t10 0 10 0 11 0M5 20l5 5h25l8-6q-14 4-38 1ZM24 18V3L9 17Zm4-11 11 10H28Z",
  "Ras Al Khaimah": "M2 30h44M3 26l10-14 5 6L28 5l17 21M11 30l11-16m1-2 5 4 4-5M9 18l4 3 3-4m9 13 9-11 8 11",
  Fujairah: "M2 30h44M2 20l8-10 6 7 7-12 10 12 5-6 8 10M9 30V19h4v3h4v-3h3v11m0-6h10m0 6V16h3v3h4v-3h3v14M15 26v1m20-4v2",
};

const rules = [
  ["One team per emirate", "M5 21V3m0 2c5-5 9 5 16 0v10c-7 5-11-5-16 0", "You can claim an emirate that still has a placeholder team."],
  ["Up to five people", "M15 21v-2a6 6 0 0 0-12 0v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8m7 1a4 4 0 0 1 0 7m1 3q5 1 5 7", "Start with a captain and add up to four other members."],
  ["Changes after registration", "M20 12v8H4V4h8m-3 11 1-4L19 2l3 3-9 9Z", "Only the organiser can change a registered team."],
];

function Guidelines() {
  return (
    <aside className={styles.aside}>
      <section className={styles.guide}>
        <h2>Registration guide</h2>
        {rules.map(([title, path, detail]) => (
          <div key={title}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d={path} /></svg>
            <div><strong>{title}</strong><p>{detail}</p></div>
          </div>
        ))}
      </section>
      <SimBanner />
    </aside>
  );
}

export default function RegisterPage() {
  const { state, error: liveError } = useLiveState(5000);
  const [emirate, setEmirate] = useState<Emirate | "">("");
  const [name, setName] = useState("");
  const [captainName, setCaptainName] = useState("");
  const [captainContact, setCaptainContact] = useState("");
  const [members, setMembers] = useState(["", "", "", ""]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Team | null>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (done) confirmation.current?.focus();
  }, [done]);

  const ready = !liveError && Array.isArray(state?.teams);
  const taken = (e: Emirate) => ready && state?.teams.find(t => t.emirate === e && !t.placeholder);
  const full = ready && EMIRATES.every(taken);
  const claimed = emirate && taken(emirate);
  const canSubmit = ready && emirate && !claimed && !busy;
  const checking = !state && !liveError;
  const notice = !ready
    ? checking ? "Checking availability…" : "Unable to check availability. Retrying automatically…"
    : full ? "All seven emirates have registered. Contact the organiser for changes."
    : claimed ? `${emirate} has just been registered. Choose another emirate.` : "";

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    try {
      const { ok, data } = await postJson<{ team: Team }>("/api/teams", {
        emirate, name, captainName, captainContact, members,
      });
      if (!ok) return setError(data.error ?? "Registration failed. Please try again.");
      setDone(data.team);
    } catch {
      setError("We couldn’t confirm your registration. Check the season table before trying again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <Landscape />
        <div className={styles.intro}>
          <span>Al Dhafra Championship</span>
          <h1>Represent Your <em>Emirate</em></h1>
          <p>Join The Seven for a year of sport, culture and heritage challenges across Al Dhafra.</p>
        </div>
      </header>
      <div className={styles.layout}>
        {done ? (
          <section className={styles.success}>
            <span aria-hidden="true">✓</span>
            <h2 ref={confirmation} tabIndex={-1}>Your team is registered</h2>
            <p><strong>{done.name}</strong> now represents <strong>{done.emirate}</strong> in The Seven.</p>
            <p>Captain: {done.captainName}</p>
            {done.members.length > 0 && <p>Members: {done.members.join(", ")}</p>}
            <p>Your team is on the season table. Scores appear when judges publish each challenge.</p>
            <a className={styles.action} href="/table">View season table →</a>
            <a href="/register">Register another emirate</a>
          </section>
        ) : (
          <form className={styles.form} onSubmit={submit}>
            <fieldset disabled={busy}>
              <legend><span>1</span>Select your emirate</legend>
              <p role="status">{notice || "Choose an available emirate to represent."}</p>
              <div className={styles.cards}>
                {EMIRATES.map(e => {
                  const team = taken(e);
                  const selected = ready && !team && emirate === e;
                  return (
                    <label className={styles.choice} key={e}>
                      <input type="radio" name="emirate" value={e} required checked={selected}
                        disabled={!ready || !!team} onChange={() => { setEmirate(e); setError(null); }} />
                      <svg viewBox="0 0 48 34" aria-hidden="true"><path d={landmarks[e]} /></svg>
                      <strong>{e}</strong>
                      <span lang="ar" dir="rtl">{EMIRATE_ARABIC[e]}</span>
                      <small>{!ready ? checking ? "Checking…" : "Unknown"
                        : team ? "Registered" : selected ? "Selected" : "Available"}</small>
                      {team && <span className={styles.owner}>{team.name}</span>}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <fieldset disabled={busy}>
              <legend><span>2</span>Team and captain details</legend>
              <p>All three fields are required. Use demo details for this simulation. Names are public.</p>
              <div className={styles.fields}>
                <label className={styles.wide}>Team name
                  <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Sharjah Sands" required minLength={3} />
                  <small>At least 3 characters</small>
                </label>
                <label>Captain’s name
                  <input autoComplete="name" value={captainName} onChange={e => setCaptainName(e.target.value)} placeholder="Full name" required />
                </label>
                <label>Captain’s phone or email
                  <input value={captainContact} onChange={e => setCaptainContact(e.target.value)} placeholder="captain@example.com" required />
                  <small>Hidden from the public team list</small>
                </label>
              </div>
            </fieldset>
            <fieldset disabled={busy}>
              <legend><span>3</span>Additional team members</legend>
              <p>Optional. Add up to four names alongside your captain.</p>
              <div className={styles.fields}>
                {members.map((m, i) => (
                  <label key={i}>Member {i + 1}
                    <input value={m} placeholder="Full name" onChange={e => setMembers(members.map((x, j) => j === i ? e.target.value : x))} />
                  </label>
                ))}
              </div>
            </fieldset>
            {error && <p className="error" role="alert">{error}</p>}
            <div className={styles.submit}>
              <span>{notice || (emirate ? `Representing ${emirate}` : "Select an emirate to register.")}</span>
              <button className={styles.action} disabled={!canSubmit}>{busy ? "Registering…" : "Register team →"}</button>
            </div>
          </form>
        )}
        <Guidelines />
      </div>
    </main>
  );
}
