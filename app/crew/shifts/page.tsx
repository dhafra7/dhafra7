"use client";
import { useEffect, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import { postJson } from "@/components/live";
import { getCode } from "@/components/crewCode";
import { endsAfterMinorLimit, MINOR_LATEST_END, type Shift } from "@/lib/types";

type ShiftRow = Omit<Shift, "checkinCode"> & { booked: number };
const fmt = (iso: string) => new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
const fmtT = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });

export default function ShiftsPage() {
  const [code, setCodeState] = useState("");
  const [shifts, setShifts] = useState<ShiftRow[]>([]);
  const [mine, setMine] = useState<string[]>([]);
  const [age, setAge] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false); // a second tap while a booking is on its way is ignored

  async function load(c: string) {
    const r = await fetch("/api/crew/shifts", { cache: "no-store" });
    setShifts((await r.json()).shifts);
    if (c) {
      const m = await fetch(`/api/crew/me?code=${encodeURIComponent(c)}`, { cache: "no-store" });
      if (m.ok) {
        const j = await m.json();
        setMine((j.roster as { shiftId: string }[]).map((x) => x.shiftId));
        setAge(j.applicant.age);
      }
    }
  }
  useEffect(() => { const c = getCode(); setCodeState(c); load(c); }, []);

  async function book(shiftId: string, cancel = false) {
    if (sending.current) return;
    sending.current = true;
    setBusy(true); setError(null); setMsg(null);
    const { ok, data } = await postJson("/api/crew/shifts", { code, shiftId, cancel });
    sending.current = false;
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not book");
    setMsg(cancel ? "Shift cancelled." : "Booked. On the day, check in with your leader's code.");
    load(code);
  }

  return (
    <main className="crew">
      <header className="page-header">
        <p className="eyebrow">Youth crew</p>
        <h1>Round 1 shifts</h1>
        <p className="lead">Liwa, 18 to 19 December (test round). Pay: AED 60 an hour (proposed rate).</p>
        {!code && <p className="notice"><strong><a href="/crew">Apply first</a> to book.</strong></p>}
      </header>
      {error && <p className="error" role="alert">{error}</p>}
      {msg && <p className="success" role="status">{msg}</p>}
      <ul className="crew-list">
        {shifts.map((s) => {
          const left = s.capacity - s.booked;
          const have = mine.includes(s.id);
          const hours = (new Date(s.endsAt).getTime() - new Date(s.startsAt).getTime()) / 36e5;
          const start = new Date(s.startsAt);
          const tooLate = age !== null && age < 18 && endsAfterMinorLimit(s);
          return (
            <li key={s.id} className="shift-row">
              <div className="shift-date" aria-hidden="true">
                <span>{start.toLocaleDateString("en-GB", { weekday: "short", timeZone: "Asia/Dubai" })}</span>
                <b>{fmtT(s.startsAt)}</b>
                <span>{start.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dubai" })}</span>
              </div>
              <div>
                <div className="crew-row-title"><h3>{s.title}</h3><span className="pill scheduled">{s.role}</span>{have && <span className="pill selected">Booked</span>}</div>
                <p className="crew-facts"><span>{fmt(s.startsAt)} to {fmtT(s.endsAt)}</span><span>{hours} h</span><span>{s.location}</span></p>
                {tooLate && !have && <p className="shift-minor">Ends after {MINOR_LATEST_END}. Crew under 18 can book shifts that end by {MINOR_LATEST_END}.</p>}
              </div>
              <div className="shift-side">
                <span className={left > 0 ? "shift-left" : "shift-left full"}>{left > 0 ? `${left} of ${s.capacity} places left` : "Full"}</span>
                <span className="pay"><b>AED {hours * s.hourlyRateAed}</b> for the shift</span>
                {have ? (
                  <button className="btn small secondary" disabled={busy} onClick={() => book(s.id, true)}>Cancel</button>
                ) : (
                  <button className="btn small" disabled={busy || !code || left <= 0 || tooLate} onClick={() => book(s.id)}>{left > 0 ? "Book" : "Full"}</button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="crew-after"><a className="go" href="/crew/me">My crew page <Arrow /></a></p>
    </main>
  );
}
