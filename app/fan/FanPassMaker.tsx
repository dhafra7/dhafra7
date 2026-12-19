"use client";
import { useEffect, useState } from "react";
import Arrow from "@/components/Arrow";
import { TeamMascot } from "@/components/EmirateIcon";
import { postJson } from "@/components/live";
import "@/components/fanpass.css";
import FanPassCard from "@/components/FanPassCard";
import { EMIRATES, type Emirate } from "@/lib/types";
import type { FanPass } from "@/lib/fanpass";

interface Cafe { id: string; name: string; town: string; offer: string; placeholder: boolean; logo?: string | null }

const SAVED = "dhafra7-fan-pass";

export default function FanPassMaker() {
  const [emirate, setEmirate] = useState<Emirate | null>(null);
  const [fanName, setFanName] = useState("");
  const [pass, setPass] = useState<FanPass | null>(null);
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [usedAt, setUsedAt] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Reopen a pass from the link (?code=) or from this phone's last pass.
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("code") || localStorage.getItem(SAVED);
    fetch(code ? `/api/fan?code=${encodeURIComponent(code)}` : "/api/fan", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.cafes) setCafes(j.cafes);
        if (j.pass) {
          setPass(j.pass);
          setUsedAt(j.usedAt ?? []);
        } else if (code) {
          fetch("/api/fan").then((r) => r.json()).then((x) => setCafes(x.cafes ?? []));
        }
      })
      .catch(() => setError("Could not load the partner cafes. Please refresh."));
  }, []);

  useEffect(() => {
    if (!pass) return;
    localStorage.setItem(SAVED, pass.id);
  }, [pass]);

  async function make(ev: React.FormEvent) {
    ev.preventDefault();
    if (!emirate) return setError("Choose a team first.");
    setBusy(true);
    setError(null);
    const { ok, data } = await postJson<{ pass: FanPass; cafes: Cafe[] }>("/api/fan", { emirate, fanName });
    setBusy(false);
    if (!ok) return setError(data.error ?? "Could not make your pass");
    setPass(data.pass);
    setCafes(data.cafes);
    setUsedAt([]);
  }

  function startOver() {
    localStorage.removeItem(SAVED);
    setPass(null);
    window.history.replaceState(null, "", "/fan");
  }

  return (
    <>
      {pass ? (
        <section className="fan-result" aria-label="Your fan pass">
          <FanPassCard pass={pass} />
          <div className="fan-howto">
            <h2>How to use it</h2>
            <ol>
              <li>Visit a partner cafe below.</li>
              <li>Show this screen to the staff.</li>
              <li>They scan the code and give you the offer.</li>
            </ol>
            <p className="notice">The pass is free. It never changes team scores. Take a screenshot to keep it.</p>
            <button type="button" className="link-btn" onClick={startOver}>Make a pass for another team</button>
          </div>
        </section>
      ) : (
        <form className="sheet fan-form" onSubmit={make}>
          <fieldset>
            <legend><span className="step">1</span> Pick your team</legend>
            <div className="fan-teams" role="radiogroup" aria-label="Emirate team">
              {EMIRATES.map((e) => (
                <label key={e} className="fan-team">
                  <input type="radio" name="emirate" value={e} checked={emirate === e} onChange={() => setEmirate(e)} />
                  <TeamMascot emirate={e} size={34} />
                  <span>{e}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend><span className="step">2</span> Your first name</legend>
            <label className="field" htmlFor="fan-name">
              First name (optional)
              <input id="fan-name" value={fanName} maxLength={20} autoComplete="given-name" onChange={(e) => setFanName(e.target.value)} />
              <small>Some cafes write it on your drink. We ask for nothing else.</small>
            </label>
          </fieldset>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="send">
            <button type="submit" className="btn" disabled={busy}>
              {busy ? "Making your pass…" : <>Get my fan pass <Arrow /></>}
            </button>
          </div>
        </form>
      )}

      <section className="section fan-offers" aria-labelledby="offers-title">
        <div className="section-head">
          <h2 id="offers-title">Partner cafes</h2>
        </div>
        {cafes.some((c) => c.placeholder) && (
          <p className="notice fan-offers-note">
            These cafes agreed in writing to join. Each cafe will set its own offer.
          </p>
        )}
        <div className="grid">
          {cafes.map((c) => (
            <article key={c.id} className="card fan-offer">
              {c.logo && <img className="fan-offer-logo" src={c.logo} alt={`${c.name} logo`} width={56} height={56} />}
              <small className="muted">{c.town}</small>
              <h3>{c.name}</h3>
              <p>{c.offer}</p>
              {usedAt.includes(c.id) && <span className="badge final">Used</span>}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
