import type { Metadata } from "next";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { DRIVE, PLACES, SRC, STAYS, TRAINS } from "@/lib/content";
import "./visit.css";

export const metadata: Metadata = { title: "Plan your visit" };

const TIPS = [
  "Winter days are warm but nights in the desert are cold: bring a jacket for the evening challenges.",
  "Carry water and sun protection, even in December.",
  "Ask before photographing people, especially families and children.",
  "The festival has prayer areas, food and first aid; check the official Liwa festival app for the latest programme.",
];

export default function VisitPage() {
  return (
    <main className="visit-page">
      <header className="page-header">
        <p className="eyebrow">Round 1 · Liwa International Festival · 11 Dec 2026 – 2 Jan 2027</p>
        <h1>Plan your visit</h1>
        <p className="lead">
          How to get to Liwa, where to stay and what to see while you are there. Checked against public sources on 15 December 2026.
          Times, fares and opening days change, so confirm before you travel.
        </p>
      </header>

      <div className="visit-facts" aria-label="Round 1 visitor summary">
        <div className="visit-fact">
          <span className="label">Round 1 weekend</span>
          <strong>18–19 Dec 2026</strong>
          <small>Tal Moreeb, Liwa</small>
        </div>
        <div className="visit-fact">
          <span className="label">Host festival</span>
          <strong>11 Dec 2026 – 2 Jan 2027</strong>
          <small>Liwa International Festival</small>
        </div>
        <div className="visit-fact">
          <span className="label">By Etihad Rail</span>
          <strong>~80 min from Abu Dhabi</strong>
          <small>8 festival trains daily</small>
        </div>
        <div className="visit-fact">
          <span className="label">Public sources checked</span>
          <strong>15 December 2026</strong>
          <small>Confirm times before travel</small>
        </div>
      </div>

      <nav className="visit-jump" aria-label="Visitor guide sections">
        <a href="#train">Etihad Rail</a>
        <a href="#driving">Driving</a>
        <a href="#places">Places to see</a>
        <a href="#stays">Where to stay</a>
        <a href="#tips">Visitor tips</a>
      </nav>

      <section className="section" id="train">
        <div className="section-head split">
          <div>
            <p className="eyebrow">By train</p>
            <h2>Etihad Rail to Liwa</h2>
          </div>
          <p>
            {TRAINS.summary}{" "}
            <a className="visit-src" href={SRC.railOpening} target="_blank" rel="noreferrer">
              Source <Arrow diagonal />
            </a>
          </p>
        </div>

        <div className="visit-rail-grid">
          <article className="visit-card">
            <h3>Festival timetable</h3>
            <p>
              {TRAINS.festival}{" "}
              <a className="visit-src" href={SRC.railFestival} target="_blank" rel="noreferrer">
                Source <Arrow diagonal />
              </a>
            </p>
            <div className="table-wrap">
              <table className="visit-table" aria-label="Festival train departures">
                <thead>
                  <tr>
                    <th scope="col">Abu Dhabi → Liwa</th>
                    <th scope="col">Liwa → Abu Dhabi</th>
                  </tr>
                </thead>
                <tbody>
                  {TRAINS.toLiwa.map((t, i) => (
                    <tr key={t}>
                      <td>{t}</td>
                      <td>{TRAINS.fromLiwa[i]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="visit-card">
            <h3>One-way fares</h3>
            <div className="table-wrap">
              <table className="visit-table" aria-label="One-way Etihad Rail fares">
                <thead>
                  <tr>
                    <th scope="col">Route</th>
                    <th scope="col" className="num">Comfort</th>
                    <th scope="col" className="num">Premium</th>
                  </tr>
                </thead>
                <tbody>
                  {TRAINS.fares.map(([r, c, p]) => (
                    <tr key={r}>
                      <td>{r}</td>
                      <td className="num">{c}</td>
                      <td className="num">{p}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              <small>
                {TRAINS.booking}{" "}
                <a className="visit-src" href={SRC.etihadRail} target="_blank" rel="noreferrer">
                  etihadrail.ae <Arrow diagonal />
                </a>
              </small>
            </p>
          </article>
        </div>

        <div className="visit-lastmile" role="note">
          <span className="label">Last-mile warning · From Liwa station</span>
          <p>{TRAINS.lastMile}</p>
        </div>
      </section>

      <section className="section" id="driving">
        <div className="section-head split">
          <div>
            <p className="eyebrow">By car</p>
            <h2>Driving to Liwa</h2>
          </div>
          <p>
            Advice from a Liwa travel guide.{" "}
            <a className="visit-src" href={SRC.liwaGuide} target="_blank" rel="noreferrer">
              Source <Arrow diagonal />
            </a>
          </p>
        </div>
        <ol className="visit-list">
          {DRIVE.map((d, i) => (
            <li key={d}>
              <span className="step">{String(i + 1).padStart(2, "0")}</span>
              <span>{d}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" id="places">
        <div className="section-head split">
          <div>
            <p className="eyebrow">While you are there</p>
            <h2>Places to see</h2>
          </div>
          <p>
            Within reach of the round for teams, families and supporters.
          </p>
        </div>
        <div className="visit-places">
          {PLACES.map((p) => (
            <article key={p.name} className="visit-place">
              <h3>{p.name}</h3>
              <p>{p.what}</p>
              <div className="visit-place-foot">
                <span>{p.where}</span>
                <a className="visit-src" href={p.source} target="_blank" rel="noreferrer">
                  Source <Arrow diagonal />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="stays">
        <div className="section-head split">
          <div>
            <p className="eyebrow">Stay the weekend</p>
            <h2>Where to stay</h2>
          </div>
          <p>
            Rooms go fast during the festival, so book early. Listed for information only; Dhafra7 has no booking arrangement with them.{" "}
            <a className="visit-src" href={SRC.stays} target="_blank" rel="noreferrer">
              Source <Arrow diagonal />
            </a>
          </p>
        </div>
        <div className="visit-places">
          {STAYS.map((s) => (
            <article key={s.name} className="visit-place">
              <h3>{s.name}</h3>
              <p>{s.what}</p>
              <div className="visit-place-foot">
                <span>{s.where}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="tips">
        <div className="section-head split">
          <div>
            <p className="eyebrow">Good to know</p>
            <h2>Tips for first-time visitors</h2>
          </div>
          <p>
            Practical preparation and local etiquette for desert festival days and evenings.
          </p>
        </div>
        <ol className="visit-list">
          {TIPS.map((tip, i) => (
            <li key={tip}>
              <span className="step">{String(i + 1).padStart(2, "0")}</span>
              <span>{tip}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="actions">
        <Link className="btn" href="/season">Full season calendar <Arrow /></Link>
        <Link className="btn secondary" href="/join">Apply to compete <Arrow /></Link>
      </div>
    </main>
  );
}
