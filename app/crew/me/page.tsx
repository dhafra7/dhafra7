"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import { useT } from "@/components/LangProvider";
import { postJson } from "@/components/live";
import { locale, type Lang } from "@/lib/i18n";
import { rich } from "@/lib/i18n/rich";
import { clearCode, useCrewCode } from "@/components/crewCode";
import type { CrewApplicant, RosterEntry, Shift } from "@/lib/types";

interface Me {
  applicant: CrewApplicant;
  roster: (RosterEntry & { shift: Shift; hours: number; payAed: number; testCode?: string })[];
  totals: { hoursWorked: number; payAed: number };
}
const fmt = (iso: string, lang: Lang) => new Date(iso).toLocaleString(locale(lang), { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });

export default function MePage() {
  const code = useCrewCode();
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [shownTestCodes, setShownTestCodes] = useState<Record<string, boolean>>({});
  const sending = useRef(false); // a second tap while a check-in is on its way is ignored
  const t = useT();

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
    <header className="page-header"><p className="eyebrow">{t("Youth crew")}</p><h1>{t(title)}</h1></header>
  );
  const notice = <>{rich(t("No crew code is saved on this device yet. <0>Apply, or enter your code</0>."), [(x) => <Link href="/crew">{x}</Link>])}</>;
  if (code === null) return <main className="crew">{header("My crew page")}<p className="notice crew-out">{notice}</p><p className="muted crew-in" role="status">{t("Loading…")}</p></main>;
  if (!code) return <main className="crew">{header("My crew page")}<p className="notice">{notice}</p></main>;
  if (error && !me) return <main className="crew">{header("My crew page")}<p className="error">{t(error)}</p><p><Link className="go" href="/crew">{t("Enter a different code")} <Arrow /></Link></p></main>;
  if (!me) return <main className="crew">{header("My crew page")}<p className="muted" role="status">{t("Loading…")}</p></main>;
  const a = me.applicant;
  return (
    <main className="crew">
      <header className="page-header">
        <p className="eyebrow">{t("Youth crew")}</p>
        <h1>{a.name}</h1>
        <p className="crew-meta"><span>{t("Crew code")} <b dir="ltr">{a.id}</b></span><span>{t.soft(a.town)}</span><span className={`pill ${a.status}`}>{t.ctx("crew", a.status)}</span></p>
      </header>
      <div className="crew-me-grid">
        <section className="card">
          <h2>{t("Training")}</h2>
          {a.certificateCode ? (
            <>
              <p>{t("Certified")}</p>
              <p className="crew-cert" dir="ltr">{a.certificateCode}</p>
              <Link className="go" href="/crew/learn">{t("Role lessons")} <Arrow /></Link>
            </>
          ) : (
            <>
              <p>{t("Not yet certified ({n} of 4 core lessons passed).", { n: a.quizScore ?? 0 })}</p>
              <Link className="go" href="/crew/learn">{t("Continue the crew course")} <Arrow /></Link>
            </>
          )}
        </section>
        <section className="card">
          <h2>{t("Hours and pay record")}</h2>
          <div className="crew-figures">
            <div><b>{t("{n} h", { n: me.totals.hoursWorked })}</b><span>{t("worked")}</span></div>
            <div><b>{t("AED {n}", { n: me.totals.payAed })}</b><span>{t("earned (simulation)")}</span></div>
          </div>
          <small>{t("You can show this on your CV.")}</small>
        </section>
      </div>
      <h2 className="crew-section-title">{t("My shifts")}</h2>
      {me.roster.length === 0 && <p>{t("No shifts yet.")} <Link className="go" href="/crew/shifts">{t("Pick one")} <Arrow /></Link></p>}
      {me.roster.length > 0 && (
        <ul className="crew-list">
          {me.roster.map((r) => (
            <li key={r.id}>
              <div className="crew-row-title"><h3>{t(r.shift.title)}</h3><span className="pill scheduled">{t(r.shift.role)}</span></div>
              <p className="crew-facts"><span>{fmt(r.shift.startsAt, t.lang)}</span><span>{t(r.shift.location)}</span><span>{t("{n} h", { n: r.hours })}</span></p>
              {r.checkedInAt ? (
                <p className="success">{t("Checked in at {time}, AED {pay}", { time: new Date(r.checkedInAt).toLocaleTimeString(locale(t.lang), { timeZone: "Asia/Dubai" }), pay: r.payAed })}</p>
              ) : (
                <form className="crew-checkin" onSubmit={(e) => { e.preventDefault(); checkin(r.shiftId); }}>
                  <label className="field">{t("Shift lead's code")}
                    <input dir="ltr" value={codes[r.shiftId] ?? ""} onChange={(e) => setCodes({ ...codes, [r.shiftId]: e.target.value })} />
                  </label>
                  <button className="btn" disabled={busy}>{t("Check in")}</button>
                  <small className="crew-checkin-hint">{t("Your shift lead gives you this code on the day. Find the lead at {place} when your shift starts.", { place: t(r.shift.location) })}</small>
                  {r.testCode && (shownTestCodes[r.shiftId] ? (
                    <small className="crew-checkin-hint" role="status">{t("Test round code:")} <b dir="ltr">{r.testCode}</b></small>
                  ) : (
                    <button type="button" className="btn small secondary" onClick={() => setShownTestCodes({ ...shownTestCodes, [r.shiftId]: true })}>{t("Test round: show the check-in code")}</button>
                  ))}
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
      {error && <p className="error" role="alert">{t(error)}</p>}
      {msg && <p className="success" role="status">{t(msg)}</p>}
      <div className="crew-after">
        <Link className="go" href="/crew/shifts">{t("More shifts")} <Arrow /></Link>
        <Link className="link-btn" href="/crew" onClick={() => clearCode()}>{t("Sign out on this device")}</Link>
      </div>
    </main>
  );
}
