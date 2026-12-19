import type { Metadata } from "next";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { DRIVE, PLACES, SRC, STAYS, TRAINS } from "@/lib/content";
import { getT } from "@/lib/i18n/server";
import "./visit.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("Plan your visit") };
}

const TIPS = [
  "Days are warm but nights are cold. Bring a jacket.",
  "Bring water and sun cream, even in December.",
  "Ask before you take photos of people, especially families.",
  "The festival has prayer rooms, food and first aid. See the Liwa festival app for the programme.",
];

export default async function VisitPage() {
  const t = await getT();
  return (
    <main className="visit-page">
      <header className="page-header">
        <p className="eyebrow">{t("Round 1 · Liwa International Festival · 11 Dec 2026 – 2 Jan 2027")}</p>
        <h1>{t("Plan your visit")}</h1>
        <p className="lead">
          {t("How to get to Liwa, where to stay and what to see. Checked on 15 December 2026. Check times before you go.")}
        </p>
      </header>

      <div className="visit-facts" aria-label={t("Round 1 visitor summary")}>
        <div className="visit-fact">
          <span className="label">{t("Round 1 weekend")}</span>
          <strong>{t("18–19 Dec 2026")}</strong>
          <small>{t("Tal Moreeb, Liwa")}</small>
        </div>
        <div className="visit-fact">
          <span className="label">{t("Host festival")}</span>
          <strong>{t("11 Dec 2026 – 2 Jan 2027")}</strong>
          <small>{t("Liwa International Festival")}</small>
        </div>
        <div className="visit-fact">
          <span className="label">{t("By Etihad Rail")}</span>
          <strong>{t("~80 min from Abu Dhabi")}</strong>
          <small>{t("8 festival trains daily")}</small>
        </div>
        <div className="visit-fact">
          <span className="label">{t("Public sources checked")}</span>
          <strong>{t("15 December 2026")}</strong>
          <small>{t("Confirm times before travel")}</small>
        </div>
      </div>

      <nav className="visit-jump" aria-label={t("Visitor guide sections")}>
        <a href="#train">{t("Etihad Rail")}</a>
        <a href="#driving">{t("Driving")}</a>
        <a href="#places">{t("Places to see")}</a>
        <a href="#stays">{t("Where to stay")}</a>
        <a href="#tips">{t("Visitor tips")}</a>
      </nav>

      <section className="section" id="train">
        <div className="section-head split">
          <div>
            <p className="eyebrow">{t("By train")}</p>
            <h2>{t("Etihad Rail to Liwa")}</h2>
          </div>
          <p>
            {t(TRAINS.summary)}{" "}
            <a className="visit-src" href={SRC.railOpening} target="_blank" rel="noreferrer">
              {t("Source")} <Arrow diagonal />
            </a>
          </p>
        </div>

        <div className="visit-rail-grid">
          <article className="visit-card">
            <h3>{t("Festival timetable")}</h3>
            <p>
              {t(TRAINS.festival)}{" "}
              <a className="visit-src" href={SRC.railFestival} target="_blank" rel="noreferrer">
                {t("Source")} <Arrow diagonal />
              </a>
            </p>
            <div className="table-wrap">
              <table className="visit-table" aria-label={t("Festival train departures")}>
                <thead>
                  <tr>
                    <th scope="col">{t("Abu Dhabi → Liwa")}</th>
                    <th scope="col">{t("Liwa → Abu Dhabi")}</th>
                  </tr>
                </thead>
                <tbody>
                  {TRAINS.toLiwa.map((time, i) => (
                    <tr key={time}>
                      <td>{time}</td>
                      <td>{TRAINS.fromLiwa[i]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="visit-card">
            <h3>{t("One-way fares")}</h3>
            <div className="table-wrap">
              <table className="visit-table" aria-label={t("One-way Etihad Rail fares")}>
                <thead>
                  <tr>
                    <th scope="col">{t("Route")}</th>
                    <th scope="col" className="num">{t("Comfort")}</th>
                    <th scope="col" className="num">{t("Premium")}</th>
                  </tr>
                </thead>
                <tbody>
                  {TRAINS.fares.map(([r, c, p]) => (
                    <tr key={r}>
                      <td>{t(r)}</td>
                      <td className="num">{t(c)}</td>
                      <td className="num">{t(p)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              <small>
                {t(TRAINS.booking)}{" "}
                <a className="visit-src" href={SRC.etihadRail} target="_blank" rel="noreferrer">
                  etihadrail.ae <Arrow diagonal />
                </a>
              </small>
            </p>
          </article>
        </div>

        <div className="visit-lastmile" role="note">
          <span className="label">{t("Last-mile warning · From Liwa station")}</span>
          <p>{t(TRAINS.lastMile)}</p>
        </div>
      </section>

      <section className="section" id="driving">
        <div className="section-head split">
          <div>
            <p className="eyebrow">{t("By car")}</p>
            <h2>{t("Driving to Liwa")}</h2>
          </div>
          <p>
            {t("Advice from a Liwa travel guide.")}{" "}
            <a className="visit-src" href={SRC.liwaGuide} target="_blank" rel="noreferrer">
              {t("Source")} <Arrow diagonal />
            </a>
          </p>
        </div>
        <ol className="visit-list">
          {DRIVE.map((d, i) => (
            <li key={d}>
              <span className="step">{String(i + 1).padStart(2, "0")}</span>
              <span>{t(d)}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" id="places">
        <div className="section-head split">
          <div>
            <p className="eyebrow">{t("While you are there")}</p>
            <h2>{t("Places to see")}</h2>
          </div>
          <p>
            {t("Close to the round.")}
          </p>
        </div>
        <div className="visit-places">
          {PLACES.map((p) => (
            <article key={p.name} className="visit-place">
              <h3>{t(p.name)}</h3>
              <p>{t(p.what)}</p>
              <div className="visit-place-foot">
                <span>{t(p.where)}</span>
                <a className="visit-src" href={p.source} target="_blank" rel="noreferrer">
                  {t("Source")} <Arrow diagonal />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="stays">
        <div className="section-head split">
          <div>
            <p className="eyebrow">{t("Stay the weekend")}</p>
            <h2>{t("Where to stay")}</h2>
          </div>
          <p>
            {t("Book early during the festival. We have no deal with these places.")}{" "}
            <a className="visit-src" href={SRC.stays} target="_blank" rel="noreferrer">
              {t("Source")} <Arrow diagonal />
            </a>
          </p>
        </div>
        <div className="visit-places">
          {STAYS.map((s) => (
            <article key={s.name} className="visit-place">
              <h3>{t(s.name)}</h3>
              <p>{t(s.what)}</p>
              <div className="visit-place-foot">
                <span>{t(s.where)}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="tips">
        <div className="section-head split">
          <div>
            <p className="eyebrow">{t("Good to know")}</p>
            <h2>{t("Tips for first-time visitors")}</h2>
          </div>
          <p>
            {t("What to bring and how to behave.")}
          </p>
        </div>
        <ol className="visit-list">
          {TIPS.map((tip, i) => (
            <li key={tip}>
              <span className="step">{String(i + 1).padStart(2, "0")}</span>
              <span>{t(tip)}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="actions">
        <Link className="btn" href="/season">{t("Full season calendar")} <Arrow /></Link>
        <Link className="btn secondary" href="/join">{t("Apply to compete")} <Arrow /></Link>
      </div>
    </main>
  );
}
