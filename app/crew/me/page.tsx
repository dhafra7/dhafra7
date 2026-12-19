"use client";
import { useEffect, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import { postJson } from "@/components/live";
import { clearCode, useCrewCode } from "@/components/crewCode";
import type { CrewApplicant, RosterEntry, Shift } from "@/lib/types";

interface Me {
  applicant: CrewApplicant;
  roster: (RosterEntry & { shift: Shift; hours: number; payAed: number; testCode?: string })[];
  totals: { hoursWorked: number; payAed: number };
}
const fmt = (iso: string) => new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });

export default function MePage() {
  const code = useCrewCode();
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [shownTestCodes, setShownTestCodes] = useState<Record<string, boolean>>({});
  const sending = useRef(false); // a second tap while a check-in is on its way is ignored

  async function load(c: string) {
    if (!c) return;
    const r = await fetch(`/api/crew/me?code=${encodeURIComponent(c)}`, { cache: "no-store" });
    const j = await r.json();
    if (!r.ok) return setError(j.error);
    setMe(j);
  }
  useEffect(() => { if (code) load(code); }, [code]);

  async function checkin(shiftId: string) {
    if (sending.current || !code) return;
    sending.current = true;
    setBusy(true); setError(null); setMsg(null);
    const { ok, data } = await postJson<{ alreadyCheckedIn?: boolean }>("/api/crew/checkin", { code, shiftId, checkinCode: codes[shiftId] ?? "" });
    sending.current = false;
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not check in");
    setMsg(data.alreadyCheckedIn ? "You were already checked in." : "Checked in. Have a good shift.");
    load(code);
  }

  const header = (title: string) => (
    <header className="page-header"><p className="eyebrow">Youth crew</p><h1>{title}</h1></header>
  );
  const notice = <>No crew code is saved on this device yet. <a href="/crew">Apply, or enter your code</a>.</>;
  if (code === null) return <main className="crew">{header("My crew page")}<p className="notice crew-out">{notice}</p><p className="muted crew-in" role="status">Loading…</p></main>;
  if (!code) return <main className="crew">{header("My crew page")}<p className="notice">{notice}</p></main>;
  if (error && !me) return <main className="crew">{header("My crew page")}<p className="error">{error}</p><p><a className="go" href="/crew">Enter a different code <Arrow /></a></p></main>;
  if (!me) return <main className="crew">{header("My crew page")}<p className="muted" role="status">Loading…</p></main>;
  const a = me.applicant;
  return (
    <main className="crew">
      <header className="page-header">
        <p className="eyebrow">Youth crew</p>
        <h1>{a.name}</h1>
        <p className="crew-meta"><span>Crew code <b dir="ltr">{a.id}</b></span><span>{a.town}</span><span className={`pill ${a.status}`}>{a.status}</span></p>
      </header>
      <div className="crew-me-grid">
        <section className="card">
          <h2>Training</h2>
          {a.certificateCode ? (
            <>
              <p>Certified</p>
              <p className="crew-cert" dir="ltr">{a.certificateCode}</p>
              <a className="go" href="/crew/learn">Role lessons <Arrow /></a>
            </>
          ) : (
            <>
              <p>Not yet certified ({a.quizScore ?? 0} of 4 core lessons passed).</p>
              <a className="go" href="/crew/learn">Continue the crew course <Arrow /></a>
            </>
          )}
        </section>
        <section className="card">
          <h2>Hours and pay record</h2>
          <div className="crew-figures">
            <div><b>{me.totals.hoursWorked} h</b><span>worked</span></div>
            <div><b>AED {me.totals.payAed}</b><span>earned (simulation)</span></div>
          </div>
          <small>You can show this on your CV.</small>
        </section>
      </div>
      <h2 className="crew-section-title">My shifts</h2>
      {me.roster.length === 0 && <p>No shifts yet. <a className="go" href="/crew/shifts">Pick one <Arrow /></a></p>}
      {me.roster.length > 0 && (
        <ul className="crew-list">
          {me.roster.map((r) => (
            <li key={r.id}>
              <div className="crew-row-title"><h3>{r.shift.title}</h3><span className="pill scheduled">{r.shift.role}</span></div>
              <p className="crew-facts"><span>{fmt(r.shift.startsAt)}</span><span>{r.shift.location}</span><span>{r.hours} h</span></p>
              {r.checkedInAt ? (
                <p className="success">Checked in at {new Date(r.checkedInAt).toLocaleTimeString("en-GB", { timeZone: "Asia/Dubai" })}, AED {r.payAed}</p>
              ) : (
                <form className="crew-checkin" onSubmit={(e) => { e.preventDefault(); checkin(r.shiftId); }}>
                  <label className="field">Shift lead&apos;s code
                    <input value={codes[r.shiftId] ?? ""} onChange={(e) => setCodes({ ...codes, [r.shiftId]: e.target.value })} />
                  </label>
                  <button className="btn" disabled={busy}>Check in</button>
                  <small className="crew-checkin-hint">Your shift lead gives you this code on the day. Find the lead at {r.shift.location} when your shift starts.</small>
                  {r.testCode && (shownTestCodes[r.shiftId] ? (
                    <small className="crew-checkin-hint" role="status">Test round code: <b dir="ltr">{r.testCode}</b></small>
                  ) : (
                    <button type="button" className="btn small secondary" onClick={() => setShownTestCodes({ ...shownTestCodes, [r.shiftId]: true })}>Test round: show the check-in code</button>
                  ))}
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {msg && <p className="success" role="status">{msg}</p>}
      <div className="crew-after">
        <a className="go" href="/crew/shifts">More shifts <Arrow /></a>
        <a className="link-btn" href="/crew" onClick={() => clearCode()}>Sign out on this device</a>
      </div>
    </main>
  );
}
