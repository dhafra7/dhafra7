"use client";
import { useEffect, useState } from "react";
import Arrow from "@/components/Arrow";
import { TeamMascot } from "@/components/EmirateIcon";
import { useT } from "@/components/LangProvider";
import { postJson } from "@/components/live";
import { emirateName } from "@/lib/i18n";
import "@/components/fanpass.css";
import FanPassCard from "@/components/FanPassCard";
import PartnerCards from "@/components/PartnerCards";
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
  const [loaded, setLoaded] = useState(false);
  const t = useT();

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
      .catch(() => setError("Could not load the partner cafes. Please refresh."))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!pass) return;
    localStorage.setItem(SAVED, pass.id);
    document.documentElement.dataset.fan = "";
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
    delete document.documentElement.dataset.fan;
    setPass(null);
    window.history.replaceState(null, "", "/fan");
  }

  return (
    <>
      <header className="page-header">
        <p className="eyebrow">{t("Free fan pass")}</p>
        <h1>{t("Back your emirate")}</h1>
        <p className="lead">
          {t("Pick a team. Get a free pass. Show it at a partner cafe in Al Dhafra.")}
        </p>
      </header>
      {pass ? (
        <section className="fan-result" aria-label={t("Your fan pass")}>
          <FanPassCard pass={pass} />
          <div className="fan-howto">
            <h2>{t("How to use it")}</h2>
            <ol>
              <li>{t("Visit a partner cafe below.")}</li>
              <li>{t("Show this screen to the staff.")}</li>
              <li>{t("They scan the code and give you the offer.")}</li>
            </ol>
            <p className="notice">{t("The pass is free. It never changes team scores. Take a screenshot to keep it.")}</p>
            <button type="button" className="link-btn" onClick={startOver}>{t("Make a pass for another team")}</button>
          </div>
        </section>
      ) : (
        <form className="sheet fan-form" data-pending={loaded ? undefined : ""} onSubmit={make}>
          <fieldset>
            <legend><span className="step">1</span> {t("Pick your team")}</legend>
            <div className="fan-teams" role="radiogroup" aria-label={t("Emirate team")}>
              {EMIRATES.map((e) => (
                <label key={e} className="fan-team">
                  <input type="radio" name="emirate" value={e} checked={emirate === e} onChange={() => setEmirate(e)} />
                  <TeamMascot emirate={e} size={34} />
                  <span>{emirateName(e, t.lang)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend><span className="step">2</span> {t("Your first name")}</legend>
            <label className="field" htmlFor="fan-name">
              {t("First name (optional)")}
              <input id="fan-name" value={fanName} maxLength={20} autoComplete="given-name" onChange={(e) => setFanName(e.target.value)} />
              <small>{t("Some cafes write it on your drink. We ask for nothing else.")}</small>
            </label>
          </fieldset>
          {error && <p className="error" role="alert">{t(error)}</p>}
          <div className="send">
            <button type="submit" className="btn" disabled={busy}>
              {busy ? t("Making your pass…") : <>{t("Get my fan pass")} <Arrow /></>}
            </button>
          </div>
        </form>
      )}

      <section className="section fan-offers" data-pending={loaded ? undefined : ""} aria-labelledby="offers-title">
        <div className="section-head">
          <h2 id="offers-title">{t("Partner cafes")}</h2>
        </div>
        {cafes.some((c) => c.placeholder) && (
          <p className="notice fan-offers-note">
            {t("These cafes agreed in writing to join. Each cafe will set its own offer.")}
          </p>
        )}
        <PartnerCards partners={cafes.map((c) => ({ ...c, used: usedAt.includes(c.id) }))} />
      </section>
    </>
  );
}
