"use client";
import { useEffect, useRef, useState } from "react";
import { TeamMascot } from "@/components/EmirateIcon";
import { postJson, useTypedEarly } from "@/components/live";
import type { FanPass, Redemption } from "@/lib/fanpass";

interface Cafe { id: string; name: string; town: string; offer: string; placeholder: boolean }

const FIRST_TIME = [
  ["yes", "Yes, first visit"],
  ["no", "No, been before"],
  ["unknown", "Don't know"],
] as const;

const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Dubai", dateStyle: "medium", timeStyle: "short" });

// Partner cafe screen: PIN in, scan or type the fan's code, give the offer, record the use.
export default function CafeDesk() {
  const [pin, setPin] = useState("");
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [history, setHistory] = useState<Redemption[]>([]);
  const [code, setCode] = useState("");
  const [checked, setChecked] = useState<{ pass: FanPass; usedHere: Redemption | null } | null>(null);
  const [value, setValue] = useState("");
  const [firstTime, setFirstTime] = useState("");
  const [test, setTest] = useState(true);
  const [canReal, setCanReal] = useState(false);
  const [rounds, setRounds] = useState<{ id: string; label: string }[]>([]);
  const [round, setRound] = useState("round-1");
  const [visits, setVisits] = useState<{ before: number; hereBefore: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false); // a second tap while a request is on its way is ignored
  const pinInput = useRef<HTMLInputElement>(null);
  useTypedEarly(pinInput, setPin);

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("code");
    if (c) setCode(c);
  }, []);

  async function call<T>(body: Record<string, unknown>) {
    if (sending.current) return { ok: false, data: {} as T & { error?: string } };
    sending.current = true;
    setBusy(true);
    setError(null);
    setMsg(null);
    const res = await postJson<T>("/api/cafe", { pin, ...body });
    sending.current = false;
    setBusy(false);
    if (!res.ok) setError(res.data.error ?? "Something went wrong");
    return res;
  }

  async function login(ev: React.FormEvent) {
    ev.preventDefault();
    const { ok, data } = await call<{ cafe: Cafe; canRecordReal: boolean; round: string; rounds: { id: string; label: string }[]; redemptions: Redemption[] }>({ action: "login" });
    if (!ok) return;
    setCafe(data.cafe);
    setCanReal(Boolean(data.canRecordReal));
    setRounds(data.rounds ?? []);
    setRound(data.round ?? "round-1");
    setHistory(data.redemptions);
  }

  async function check(ev: React.FormEvent) {
    ev.preventDefault();
    setChecked(null);
    const { ok, data } = await call<{ pass: FanPass; usedHere: Redemption | null; visitsBefore: number; visitsHereBefore: number }>({ action: "check", code, round });
    if (ok) {
      setChecked(data);
      setVisits({ before: data.visitsBefore ?? 0, hereBefore: data.visitsHereBefore ?? 0 });
      setValue("");
      setFirstTime("");
    }
  }

  async function redeem(ev: React.FormEvent) {
    ev.preventDefault();
    if (!checked) return;
    if (!firstTime) return setError("Is this the customer's first visit? Choose an answer.");
    const { ok, data } = await call<{ redemption: Redemption; redemptions: Redemption[] }>({
      action: "redeem",
      code: checked.pass.id,
      valueAed: value,
      firstTime,
      test,
      round,
    });
    if (!ok) return;
    setHistory(data.redemptions);
    setChecked({ ...checked, usedHere: data.redemption });
    setMsg(data.redemption.test ? "Saved as a test. Thank you." : "Saved. Thank you for welcoming a fan.");
  }

  if (!cafe) {
    return (
      <>
        <header className="page-header">
          <p className="eyebrow">For partner cafes</p>
          <h1>Cafe sign-in</h1>
          <p className="lead">Check a fan pass. Give your offer. Record the visit.</p>
        </header>
        <form className="sheet pin-form" onSubmit={login}>
          <p className="notice">
            Test PINs: <strong>4401</strong> 911 Cafe, <strong>4402</strong> Trove Sweets, <strong>4403</strong> Maison Aliza. Visits you record are marked as tests.
          </p>
          <label className="field" htmlFor="cafe-pin">
            Cafe PIN
            <input id="cafe-pin" ref={pinInput} className="pin-input" inputMode="numeric" autoComplete="one-time-code" value={pin}
              onChange={(e) => setPin(e.target.value)} aria-invalid={error ? "true" : undefined} autoFocus />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="send">
            <button type="submit" className="btn" disabled={busy}>{busy ? "Checking…" : "Sign in"}</button>
          </div>
        </form>
      </>
    );
  }

  const used = checked?.usedHere;
  return (
    <>
      <header className="page-header">
        <p className="eyebrow">Partner cafe, {cafe.town}</p>
        <h1>{cafe.name}</h1>
        <p className="lead"><strong>Your offer:</strong> {cafe.offer}</p>
      </header>

      <div className="cafe-desk">
        <section className="sheet" aria-label="Check a fan pass">
          <form onSubmit={check}>
            {rounds.length > 0 && (
              <label className="field" htmlFor="cafe-round">
                Round (test PINs only)
                <select id="cafe-round" value={round} onChange={(e) => { setRound(e.target.value); setChecked(null); }}>
                  {rounds.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                </select>
                <small>A pass works once per cafe in each round. Pick another round to try a returning fan.</small>
              </label>
            )}
            <label className="field" htmlFor="pass-code">
              Fan pass code
              <input id="pass-code" className="cafe-code-input" value={code} placeholder="D7-XXXXXX" autoCapitalize="characters"
                onChange={(e) => { setCode(e.target.value); setChecked(null); }} />
              <small>Scan the fan&apos;s QR with your phone camera, or type the code.</small>
            </label>
            <div className="send">
              <button type="submit" className="btn" disabled={busy || !code.trim()}>{busy && !checked ? "Checking…" : "Check code"}</button>
            </div>
          </form>

          {error && <p className="error" role="alert">{error}</p>}

          {checked && (
            <div className="cafe-pass">
              <div className="cafe-pass-head">
                <TeamMascot emirate={checked.pass.emirate} size={40} />
                <div>
                  <strong>Team {checked.pass.emirate} fan</strong>
                  {checked.pass.fanName && <span>Name: {checked.pass.fanName}</span>}
                  <code>{checked.pass.id}</code>
                </div>
              </div>
              {used ? (
                <p className="success" role="status">
                  {msg ?? "Already used here in this round."} Recorded {when(used.redeemedAt)}{used.test ? " as a test" : ""}.
                </p>
              ) : (
                <form onSubmit={redeem}>
                  <p className="success">
                    {visits && visits.before > 0
                      ? `Returning fan: this is visit ${visits.before + 1}${visits.hereBefore > 0 ? `, and visit ${visits.hereBefore + 1} at your cafe` : ""}. Give the offer.`
                      : "Valid pass. First visit with this pass. Give the offer."}
                  </p>
                  <label className="field" htmlFor="bill">
                    Bill total in AED (optional)
                    <input id="bill" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} placeholder="e.g. 28" />
                    <small>This helps show how much fans spend locally.</small>
                  </label>
                  <p className="prompt" id="first-label">Is this the customer&apos;s first visit?</p>
                  <div className="chips" role="radiogroup" aria-labelledby="first-label">
                    {FIRST_TIME.map(([v, label]) => (
                      <label className="chip" key={v}>
                        <input type="radio" name="first" value={v} checked={firstTime === v} onChange={() => setFirstTime(v)} />
                        <span className="box" aria-hidden="true" />
                        {label}
                      </label>
                    ))}
                  </div>
                  {canReal ? (
                    <label className="check">
                      <input type="checkbox" checked={test} onChange={(e) => setTest(e.target.checked)} />
                      <span>This is a test, not a real sale. Untick only for a real customer.</span>
                    </label>
                  ) : (
                    <p className="muted">This is a test PIN, so this visit is saved as a test. Real sales need the cafe's own PIN and an approved offer.</p>
                  )}
                  <div className="send">
                    <button type="submit" className="btn" disabled={busy}>{busy ? "Saving…" : "Record the visit"}</button>
                  </div>
                </form>
              )}
            </div>
          )}
        </section>

        <section className="sheet" aria-labelledby="recent-title">
          <h2 id="recent-title" className="cafe-recent-title">Recent visits ({history.length})</h2>
          {history.length === 0 ? (
            <p className="muted">No visits recorded yet.</p>
          ) : (
            <ul className="cafe-recent">
              {history.map((r) => (
                <li key={r.id}>
                  <TeamMascot emirate={r.emirate} size={24} />
                  <span>
                    <strong>{r.emirate}</strong> <code>{r.passCode}</code>
                    <small>{when(r.redeemedAt)}, {(r.round ?? "round-1").replace("round-", "round ")}{r.visitNumber ? `, visit ${r.visitNumber}` : ""}{r.valueAed != null ? `, AED ${r.valueAed}` : ""}, first visit: {r.firstTime}</small>
                  </span>
                  <span className={`badge ${r.test ? "scheduled" : "final"}`}>{r.test ? "Test" : "Real"}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
