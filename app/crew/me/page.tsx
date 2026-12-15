"use client";
import { useEffect, useState } from "react";
import { postJson } from "@/components/live";
import { clearCode, getCode } from "@/components/crewCode";
import type { CrewApplicant, RosterEntry, Shift } from "@/lib/types";

interface Me {
  applicant: CrewApplicant;
  roster: (RosterEntry & { shift: Shift; hours: number; payAed: number })[];
  totals: { hoursWorked: number; payAed: number };
}
const fmt = (iso: string) => new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });

export default function MePage() {
  const [code, setCodeState] = useState("");
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);

  async function load(c: string) {
    if (!c) return;
    const r = await fetch(`/api/crew/me?code=${encodeURIComponent(c)}`, { cache: "no-store" });
    const j = await r.json();
    if (!r.ok) return setError(j.error);
    setMe(j);
  }
  useEffect(() => { const c = getCode(); setCodeState(c); load(c); }, []);

  async function checkin(shiftId: string) {
    setError(null); setMsg(null);
    const { ok, data } = await postJson<{ alreadyCheckedIn?: boolean }>("/api/crew/checkin", { code, shiftId, checkinCode: codes[shiftId] ?? "" });
    if (!ok) return setError(data.error ?? "Could not check in");
    setMsg(data.alreadyCheckedIn ? "You were already checked in." : "Checked in. Your hours are now counting. Have a good shift.");
    load(code);
  }

  if (!code) return <main><h1>My crew page</h1><p className="error">No crew code on this phone. <a href="/crew">Apply or enter your code</a>.</p></main>;
  if (error && !me) return <main><h1>My crew page</h1><p className="error">{error}</p><p><a href="/crew">Enter a different code</a></p></main>;
  if (!me) return <main><p>Loading…</p></main>;
  const a = me.applicant;
  return (
    <main>
      <p className="eyebrow">My crew page</p>
      <h1>{a.name}</h1>
      <p>Crew code <strong>{a.id}</strong> · {a.town} · <span className={`pill ${a.status}`}>{a.status}</span></p>
      <div className="grid">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Training</h3>
          {a.certificateCode ? <p>Certified: <strong>{a.certificateCode}</strong>. <a href="/crew/learn">Role lessons</a></p> : <p>Not yet certified ({a.quizScore ?? 0} of 4 core lessons passed). <a href="/crew/learn">Continue the crew course</a>.</p>}
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Hours and pay record</h3>
          <p><strong>{me.totals.hoursWorked} h</strong> worked · <strong>AED {me.totals.payAed}</strong> earned (simulation)</p>
          <small>Hours count from check-in. This record is yours to show on a CV.</small>
        </div>
      </div>
      <h2>My shifts</h2>
      {me.roster.length === 0 && <p>No shifts yet. <a href="/crew/shifts">Pick one</a>.</p>}
      {me.roster.map((r) => (
        <div className="card" key={r.id}>
          <strong>{r.shift.title}</strong> <span className="pill scheduled">{r.shift.role}</span><br />
          <small>{fmt(r.shift.startsAt)} · {r.shift.location} · {r.hours} h</small>
          {r.checkedInAt ? (
            <p className="success">Checked in at {new Date(r.checkedInAt).toLocaleTimeString("en-GB", { timeZone: "Asia/Dubai" })} · AED {r.payAed}</p>
          ) : (
            <div className="row" style={{ marginTop: 8 }}>
              <input style={{ maxWidth: 160 }} placeholder="Shift lead's code" value={codes[r.shiftId] ?? ""} onChange={(e) => setCodes({ ...codes, [r.shiftId]: e.target.value })} />
              <button className="btn small" onClick={() => checkin(r.shiftId)}>Check in</button>
            </div>
          )}
        </div>
      ))}
      {error && <p className="error">{error}</p>}
      {msg && <p className="success">{msg}</p>}
      <p><a href="/crew/shifts">More shifts</a> · <a href="/crew" onClick={() => clearCode()}>Sign out of this phone</a></p>
      <p><small>For the simulation, the shift lead&apos;s check-in codes are in the organiser view. Tester B gets one in their script.</small></p>
    </main>
  );
}
