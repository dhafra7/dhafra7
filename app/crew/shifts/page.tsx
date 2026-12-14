"use client";
import { useEffect, useState } from "react";
import { postJson } from "@/components/live";
import { getCode } from "@/components/crewCode";
import type { Shift } from "@/lib/types";

type ShiftRow = Omit<Shift, "checkinCode"> & { booked: number };
const fmt = (iso: string) => new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
const fmtT = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });

export default function ShiftsPage() {
  const [code, setCodeState] = useState("");
  const [shifts, setShifts] = useState<ShiftRow[]>([]);
  const [mine, setMine] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function load(c: string) {
    const r = await fetch("/api/crew/shifts", { cache: "no-store" });
    setShifts((await r.json()).shifts);
    if (c) {
      const m = await fetch(`/api/crew/me?code=${encodeURIComponent(c)}`, { cache: "no-store" });
      if (m.ok) setMine(((await m.json()).roster as { shiftId: string }[]).map((x) => x.shiftId));
    }
  }
  useEffect(() => { const c = getCode(); setCodeState(c); load(c); }, []);

  async function book(shiftId: string, cancel = false) {
    setError(null); setMsg(null);
    const { ok, data } = await postJson("/api/crew/shifts", { code, shiftId, cancel });
    if (!ok) return setError(data.error ?? "Could not book");
    setMsg(cancel ? "Shift cancelled." : "You are on the roster. See you there. Check in with your shift lead's code on the day.");
    load(code);
  }

  return (
    <main>
      <p className="eyebrow">Youth crew</p>
      <h1>Round 1 shifts</h1>
      <p>Liwa, 18 to 19 December (simulation). Times are Gulf Standard Time. Pay is AED 40 an hour, logged when you check in. {!code && <strong><a href="/crew">Apply first</a> to book.</strong>}</p>
      {error && <p className="error">{error}</p>}
      {msg && <p className="success">{msg}</p>}
      {shifts.map((s) => {
        const left = s.capacity - s.booked;
        const have = mine.includes(s.id);
        const hours = (new Date(s.endsAt).getTime() - new Date(s.startsAt).getTime()) / 36e5;
        return (
          <div className="card" key={s.id}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>
                <strong>{s.title}</strong> <span className="pill scheduled">{s.role}</span><br />
                <small>{fmt(s.startsAt)} to {fmtT(s.endsAt)} · {hours} h · {s.location}</small><br />
                <small>{left > 0 ? `${left} of ${s.capacity} places left` : "Full"} · AED {hours * s.hourlyRateAed} for the shift</small>
              </div>
              {have ? (
                <button className="btn small secondary" onClick={() => book(s.id, true)}>Cancel</button>
              ) : (
                <button className="btn small" disabled={!code || left <= 0} onClick={() => book(s.id)}>Book</button>
              )}
            </div>
          </div>
        );
      })}
      <p><a href="/crew/me">My crew page</a></p>
    </main>
  );
}
