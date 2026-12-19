"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import { useT } from "@/components/LangProvider";
import { postJson } from "@/components/live";
import { locale, type Lang } from "@/lib/i18n";
import { rich } from "@/lib/i18n/rich";
import { useCrewCode } from "@/components/crewCode";
import { CORE_LESSONS, roleLesson } from "@/lib/module";
import { endsAfterMinorLimit, MINOR_LATEST_END, type CrewApplicant, type Shift } from "@/lib/types";

type ShiftRow = Omit<Shift, "checkinCode"> & { booked: number };
const fmt = (iso: string, lang: Lang) => new Date(iso).toLocaleString(locale(lang), { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
const fmtT = (iso: string, lang: Lang) => new Date(iso).toLocaleTimeString(locale(lang), { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });

export default function Shifts({ initial }: { initial: { shifts: ShiftRow[]; testRound: boolean } | null }) {
  const code = useCrewCode();
  const [shifts, setShifts] = useState<ShiftRow[]>(initial?.shifts ?? []);
  const [testRound, setTestRound] = useState(initial?.testRound ?? false);
  const [mine, setMine] = useState<string[]>([]);
  const [applicant, setApplicant] = useState<CrewApplicant | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [known, setKnown] = useState(false);
  const sending = useRef(false); // a second tap while a booking is on its way is ignored
  const t = useT();
  const lang = t.lang;

  async function load(c: string) {
    try {
      const [r, m] = await Promise.all([
        fetch("/api/crew/shifts", { cache: "no-store" }),
        c ? fetch(`/api/crew/me?code=${encodeURIComponent(c)}`, { cache: "no-store" }) : Promise.resolve(null),
      ]);
      const list = await r.json();
      setShifts(list.shifts);
      setTestRound(list.testRound);
      if (!m) return;
      if (m.ok) {
        const j = await m.json();
        setMine((j.roster as { shiftId: string }[]).map((x) => x.shiftId));
        setApplicant(j.applicant);
      } else {
        setApplicant(null);
        setError("This crew code is not recognised here. Apply again or enter the right code on the crew page.");
      }
    } finally {
      setKnown(true);
    }
  }
  useEffect(() => { if (code !== null) load(code); }, [code]);

  async function book(shiftId: string, cancel = false) {
    if (sending.current || !code) return;
    sending.current = true;
    setBusy(true); setError(null); setMsg(null);
    const { ok, data } = await postJson("/api/crew/shifts", { code, shiftId, cancel });
    sending.current = false;
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not book");
    setMsg(cancel ? "Shift cancelled." : "Booked. On the day, check in with your leader's code.");
    load(code);
  }

  const coreDone = applicant ? CORE_LESSONS.filter((l) => applicant.lessons?.[l.id]?.passed).length : 0;
  const nextCore = applicant ? CORE_LESSONS.find((l) => !applicant.lessons?.[l.id]?.passed) : null;
  const nextRole = applicant
    ? applicant.rolesWanted.map((r) => roleLesson(r)).find((l) => l && !applicant.lessons?.[l.id]?.passed)
    : null;
  const nextLesson = nextCore ?? nextRole;
  // A member's list is regrouped by role once their details load, so it stays hidden until then.
  const pending = code === null || (code !== "" && !known);
  const ownRole = (s: ShiftRow) => !!applicant?.rolesWanted.includes(s.role);
  const groups = applicant && shifts.some(ownRole) && !shifts.every(ownRole)
    ? [{ title: "Your roles", list: shifts.filter(ownRole) }, { title: "Other shifts", list: shifts.filter((s) => !ownRole(s)) }]
    : [{ title: null, list: shifts }];

  return (
    <main className="crew">
      <header className="page-header">
        <p className="eyebrow">{t("Youth crew")}</p>
        <h1>{t("Round 1 shifts")}</h1>
        <p className="lead">{t("Liwa, 18 to 19 December (test round). Pay: AED 60 an hour (proposed rate).")}</p>
        {!code && <p className={code === null ? "notice crew-out" : "notice"}><strong>{rich(t("<0>Apply first</0> to book."), [(x) => <Link href="/crew">{x}</Link>])}</strong></p>}
        {applicant && (
          <div className="shift-course">
            <p>{rich(t("<0>{n} of {total}</0> core lessons passed", { n: coreDone, total: CORE_LESSONS.length }), [(x) => <b>{x}</b>])}</p>
            {nextLesson ? (
              <Link className="go" href={`/crew/learn?lesson=${nextLesson.id}`}>
                {nextCore ? (coreDone === 0 ? t("Start {title}", { title: t(nextCore.title) }) : t("Continue course")) : t("Pass the {role} lesson", { role: nextRole?.role ? t(nextRole.role) : "" })} <Arrow />
              </Link>
            ) : (
              <span>{t("Course complete for your chosen roles.")}</span>
            )}
          </div>
        )}
        {applicant && testRound && nextLesson && (
          <p className="shift-test">{t("Test round: you can book before finishing the course. In a real round, the course comes first.")}</p>
        )}
      </header>
      {error && <p className="error" role="alert">{t(error)}</p>}
      {msg && <p className="success" role="status">{t(msg)} <Link href="/crew/me"><strong>{t("Open my crew page")}</strong></Link></p>}
      {groups.map((g) => (
        <section key={g.title ?? "all"} className="shift-group" data-pending={pending || undefined}>
          {g.title && <h2 className="crew-section-title">{t(g.title)}</h2>}
          <ul className="crew-list">
            {g.list.map((s) => {
              const left = s.capacity - s.booked;
              const have = mine.includes(s.id);
              const hours = (new Date(s.endsAt).getTime() - new Date(s.startsAt).getTime()) / 36e5;
              const start = new Date(s.startsAt);
              const age = applicant?.age ?? null;
              const tooLate = age !== null && age < 18 && endsAfterMinorLimit(s);
              const role = roleLesson(s.role);
              const needed = applicant?.status === "applied"
                ? nextCore
                : role && !applicant?.lessons?.[role.id]?.passed ? role : null;
              return (
                <li key={s.id} className="shift-row">
                  <div className="shift-date" aria-hidden="true">
                    <span suppressHydrationWarning>{start.toLocaleDateString(locale(lang), { weekday: "short", timeZone: "Asia/Dubai" })}</span>
                    <b suppressHydrationWarning>{fmtT(s.startsAt, lang)}</b>
                    <span suppressHydrationWarning>{start.toLocaleDateString(locale(lang), { day: "numeric", month: "short", timeZone: "Asia/Dubai" })}</span>
                  </div>
                  <div>
                    <div className="crew-row-title"><h3>{t(s.title)}</h3><span className="pill scheduled">{t(s.role)}</span>{have && <span className="pill selected">{t("Booked")}</span>}</div>
                    <p className="crew-facts"><span suppressHydrationWarning>{t("{from} to {to}", { from: fmt(s.startsAt, lang), to: fmtT(s.endsAt, lang) })}</span><span>{t("{n} h", { n: hours })}</span><span>{t(s.location)}</span></p>
                    {tooLate && !have && <p className="shift-minor">{t("Ends after {time}. Crew under 18 can book shifts that end by {time}.", { time: MINOR_LATEST_END })}</p>}
                  </div>
                  <div className="shift-side">
                    <span className={left > 0 ? "shift-left" : "shift-left full"}>{left > 0 ? t("{n} of {total} places left", { n: left, total: s.capacity }) : t("Full")}</span>
                    <span className="pay">{rich(t("<0>AED {n}</0> for the shift", { n: hours * s.hourlyRateAed }), [(x) => <b>{x}</b>])}</span>
                    {have ? (
                      <button className="btn small secondary" disabled={busy} onClick={() => book(s.id, true)}>{t("Cancel")}</button>
                    ) : applicant && needed && !testRound && !tooLate && left > 0 ? (
                      <Link className="btn small secondary" href={"/crew/learn?lesson=" + needed.id}>{needed.role ? t("{role} lesson", { role: t(needed.role) }) : coreDone === 0 ? t("Start course") : t("Continue course")} <Arrow /></Link>
                    ) : (
                      <button className="btn small" disabled={busy || !applicant || left <= 0 || tooLate} onClick={() => book(s.id)}>{t(left > 0 ? "Book" : "Full")}</button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <p className="crew-after"><Link className="go" href="/crew/me">{t("My crew page")} <Arrow /></Link></p>
    </main>
  );
}
