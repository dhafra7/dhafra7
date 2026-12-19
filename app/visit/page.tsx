import type { Metadata } from "next";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { DRIVE, PLACES, SEASON, SRC, STAYS, TRAINS } from "@/lib/content";
import { listCafes } from "@/lib/fanpass";
import "./visit.css";

export const metadata: Metadata = { title: "Follow your team" };
export const revalidate = 60;

// How a fan reaches each stop of the season. Only Round 1 has a festival train timetable today.
const GETTING_THERE: Record<string, { how: string; src?: string }> = {
  "Round 1": { how: "Festival train to Liwa, then a taxi. Or drive about 2.5 hours." , src: SRC.railFestival },
  "Round 2": { how: "Drive west from Abu Dhabi on the coast road." },
  "Round 3": { how: "Drive to Liwa. Train times for July are not announced yet." },
  "Round 4": { how: "Drive to Madinat Zayed. It also has an Etihad Rail station.", src: SRC.railOpening },
  "Round 5": { how: "Drive to Jebel Dhanna, then take the ferry. About 40 minutes.", src: SRC.dalmaFerry },
  "Round 6": { how: "Drive to Sila, on the far west coast." },
  "Final": { how: "Drive to Madinat Zayed. It also has an Etihad Rail station.", src: SRC.railOpening },
};

const TIPS = [
  "Days are warm but nights are cold. Bring a jacket.",
  "Bring water and sun cream, even in December.",
  "Ask before you take photos of people, especially families.",
  "The festival has prayer rooms, food and first aid. See the Liwa festival app for the programme.",
];

export default async function VisitPage() {
  const cafes = (await listCafes().catch(() => [])).filter((c) => !c.name.includes("(placeholder)"));
  return (
    <main className="visit-page">
      <header className="page-header">
        <p className="eyebrow">For fans · Proposed season 2026–27</p>
        <h1>Follow your team</h1>
        <p className="lead">
          Your emirate&apos;s team competes at seven festivals across Al Dhafra. Here is where each stop is,
          how to get there, and where your fan pass gets you a treat.
        </p>
      </header>

      <section className="section visit-stops-section" id="stops">
        <div className="section-head split">
          <div>
            <p className="eyebrow">Seven stops</p>
            <h2>Where your team plays</h2>
          </div>
          <p>Round dates are our proposal. Each festival must agree first. Festival dates link to their source.</p>
        </div>
        <ol className="visit-stops">
          {SEASON.map((r) => {
            const g = GETTING_THERE[r.round];
            return (
              <li key={r.round} data-now={r.status === "now" ? "true" : undefined}>
                <span className="visit-stop-round">{r.round}</span>
                <div className="visit-stop-main">
                  <h3>{r.place}</h3>
                  <p className="visit-stop-when">{r.when}</p>
                  <p>
                    Inside <a href={r.source} target="_blank" rel="noreferrer">{r.festival}</a>. {r.festivalWindow}.
                  </p>
                </div>
                <div className="visit-stop-how">
                  <span className="label">Getting there</span>
                  <p>{g?.how}</p>
                  {g?.src && <a className="visit-src" href={g.src} target="_blank" rel="noreferrer">Source <Arrow diagonal /></a>}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="section" id="fanpass">
        <div className="section-head split">
          <div>
            <p className="eyebrow">Free fan pass</p>
            <h2>Your pass gets you a treat</h2>
          </div>
          <p>Pick your emirate and get a free pass. Show it at a partner cafe. Staff scan it and give their offer. Each cafe chooses and pays for its own offer.</p>
        </div>
        <div className="visit-places">
          {cafes.map((c) => (
            <article key={c.id} className="visit-place">
              <h3>{c.name}</h3>
              <p>{c.placeholder ? "Offer being confirmed with the cafe." : c.offer}</p>
              <div className="visit-place-foot">
                <span>{c.placeholder || /to be confirmed/i.test(c.town) ? "Town being confirmed" : c.town}</span>
              </div>
            </article>
          ))}
        </div>
        <div className="actions">
          <Link className="btn" href="/fan">Get my fan pass <Arrow /></Link>
          <Link className="go" href="/experience">Try a simulated season first <Arrow /></Link>
        </div>
      </section>

      <div className="visit-round1-head">
        <p className="eyebrow">Round 1 · Liwa International Festival · 11 Dec 2026 – 2 Jan 2027</p>
        <h2>Getting to the Liwa round</h2>
        <p>Train, car, places to see and where to stay. Checked on 15 December 2026. Check times before you go.</p>
      </div>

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
            Close to the Liwa round. Make a weekend of it.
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
            Book early during the festival. We have no deal with these places.{" "}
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
            What to bring and how to behave.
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
        <Link className="btn" href="/fan">Get my fan pass <Arrow /></Link>
        <Link className="btn secondary" href="/season">Full season calendar <Arrow /></Link>
      </div>
    </main>
  );
}
