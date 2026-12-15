import type { Metadata } from "next";
import { DRIVE, PLACES, SRC, STAYS, TRAINS } from "@/lib/content";

export const metadata: Metadata = { title: "Plan your visit" };

export default function VisitPage() {
  return (
    <main>
      <p className="eyebrow">Round 1 · Liwa International Festival · 11 Dec 2026 – 2 Jan 2027</p>
      <h1>Plan your visit</h1>
      <p className="lead">
        How to get to Liwa, where to stay and what to see while you are there. Checked against public sources on 15 December 2026.
        Times, fares and opening days change, so confirm before you travel.
      </p>

      <section className="section">
        <div className="section-head">
          <div><p className="eyebrow">By train</p><h2>Etihad Rail to Liwa</h2></div>
          <p>{TRAINS.summary} <a href={SRC.railOpening} target="_blank" rel="noreferrer">Source</a></p>
        </div>
        <div className="travel-grid">
          <article className="info-card">
            <h3>Festival timetable</h3>
            <p>{TRAINS.festival} <a href={SRC.railFestival} target="_blank" rel="noreferrer">Source</a></p>
            <table className="timetable">
              <thead><tr><th>Abu Dhabi → Liwa</th><th>Liwa → Abu Dhabi</th></tr></thead>
              <tbody>{TRAINS.toLiwa.map((t, i) => <tr key={t}><td>{t}</td><td>{TRAINS.fromLiwa[i]}</td></tr>)}</tbody>
            </table>
          </article>
          <article className="info-card">
            <h3>One-way fares</h3>
            <table className="timetable">
              <thead><tr><th>Route</th><th>Comfort</th><th>Premium</th></tr></thead>
              <tbody>{TRAINS.fares.map(([r, c, p]) => <tr key={r}><td>{r}</td><td>{c}</td><td>{p}</td></tr>)}</tbody>
            </table>
            <p><small>{TRAINS.booking} <a href={SRC.etihadRail} target="_blank" rel="noreferrer">etihadrail.ae</a></small></p>
          </article>
          <article className="info-card">
            <h3>From Liwa station</h3>
            <p>{TRAINS.lastMile}</p>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div><p className="eyebrow">By car</p><h2>Driving to Liwa</h2></div>
          <p>Advice from a Liwa travel guide. <a href={SRC.liwaGuide} target="_blank" rel="noreferrer">Source</a></p>
        </div>
        <ul className="plain-list">{DRIVE.map((d) => <li key={d}>{d}</li>)}</ul>
      </section>

      <section className="section">
        <div className="section-head">
          <div><p className="eyebrow">While you are there</p><h2>Places to see</h2></div>
          <p>Within reach of the round for teams, families and supporters.</p>
        </div>
        <div className="place-grid">
          {PLACES.map((p) => (
            <article key={p.name} className="info-card place">
              <h3>{p.name}</h3>
              <p>{p.what}</p>
              <small>{p.where} · <a href={p.source} target="_blank" rel="noreferrer">Source</a></small>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div><p className="eyebrow">Stay the weekend</p><h2>Where to stay</h2></div>
          <p>Rooms go fast during the festival, so book early. Listed for information only; Dhafra7 has no booking arrangement with them. <a href={SRC.stays} target="_blank" rel="noreferrer">Source</a></p>
        </div>
        <div className="place-grid">
          {STAYS.map((s) => (
            <article key={s.name} className="info-card place">
              <h3>{s.name}</h3>
              <p>{s.what}</p>
              <small>{s.where}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div><p className="eyebrow">Good to know</p><h2>Tips for first-time visitors</h2></div>
          <p />
        </div>
        <ul className="plain-list">
          <li>Winter days are warm but nights in the desert are cold: bring a jacket for the evening challenges.</li>
          <li>Carry water and sun protection, even in December.</li>
          <li>Ask before photographing people, especially families and children.</li>
          <li>The festival has prayer areas, food and first aid; check the official Liwa festival app for the latest programme.</li>
        </ul>
      </section>
    </main>
  );
}
