import Link from "next/link";
import SimBanner from "@/components/SimBanner";
import Standings from "@/components/Standings";
import { publicState } from "@/lib/api";
import { GUIDE } from "@/lib/guide";
import { BENEFITS, DRIVE, SRC, STAYS, TRAINS } from "@/lib/content";
import SeasonTimeline from "@/components/SeasonTimeline";
import { STATUS_LABEL } from "@/components/status";

const ROLES: [string, string, string][] = [
  ["Apply to compete", "/join", "Apply on your own for your emirate. Squads are picked through a shortlist and a trial."],
  ["Judge a challenge", "/judge", "Score from your phone with a PIN. The standings update within seconds."],
  ["Join the youth crew", "/crew", "Al Dhafra youth, 16 to 30: apply, pass a five-minute module, book a paid shift."],
  ["Give tester feedback", "/feedback", "Two minutes to tell us what happened when you tried Dhafra7."],
];

export const dynamic = "force-dynamic";

const dayMonth = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

// Photo credits shown on the challenge cards (placeholder images, licence not yet cleared).
const PHOTO_CREDIT: Record<string, string> = { c1: "Photo © Ira Block", c3: "Photo: MadGuru.dk" };

export default async function Home() {
  const s = await publicState();
  const r = s.round;
  return (
    <main>
      <section className="hero-band on-dark">
        <div className="shade" />
        <div className="hero">
          <div>
            <p className="eyebrow">Dhafra7 · Season 2026–27</p>
            <h1>Al Dhafra<br />Championship</h1>
            <p className="ar-title" lang="ar">بطولة الظفرة</p>
            <p className="lead">
              A season-long team championship between the seven emirates. Each round is held inside one of Al Dhafra&apos;s
              established festivals, judged by the region&apos;s masters and delivered by its people.
            </p>
            <div className="actions">
              <Link className="btn" href="/join">Apply to compete</Link>
              <Link className="btn secondary" href="/table">Full standings</Link>
            </div>
          </div>
          <div className="hero-panel">
            <div className="head">
              <h2>Standings</h2>
              <Link href="/overlay">Broadcast view</Link>
            </div>
            <Standings standings={s.standings} challenges={s.challenges} compact />
          </div>
        </div>
      </section>

      {r && (
        <div className="fixture">
          <div><span>Next round</span><b>{r.name}</b></div>
          <div><span>Host event</span><b>{r.festival}</b></div>
          <div><span>Venue</span><b>{r.venue}</b></div>
          <div><span>Dates</span><b>{dayMonth(r.startsOn)} – {dayMonth(r.endsOn)} {new Date(r.endsOn).getFullYear()}</b></div>
        </div>
      )}

      <SimBanner note={r?.simulationNote} />

      <section className="section">
        <div className="section-head">
          <div><p className="eyebrow">Take part</p><h2>Four ways in</h2></div>
          <p>Whether you compete, judge, work the round or test the system, start here.</p>
        </div>
        <div className="roles">
          {ROLES.map(([title, href, text], i) => (
            <Link key={href} href={href} className="role-card">
              <span className="role-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="role-text"><b>{title}</b><span>{text}</span></span>
              <span className="role-arrow" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div><p className="eyebrow">The format</p><h2>How the championship works</h2></div>
          <p>Seven teams of up to five residents, one per emirate, compete in three challenges at every round. Points carry across the year to a single season table.</p>
        </div>
        <div className="stats">
          <div className="stat"><b>7</b><span>Emirate teams of up to five residents</span></div>
          <div className="stat"><b>3</b><span>Challenges per round: physical, heritage, local knowledge</span></div>
          <div className="stat"><b>7–1</b><span>Points per challenge, from first place to seventh</span></div>
          <div className="stat"><b>21</b><span>Maximum points per team per round</span></div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div><p className="eyebrow">Season 1</p><h2>Where the season goes</h2></div>
          <p>Every round sits inside a festival Al Dhafra already holds, moving from town to town across the region. <Link href="/season">Full season calendar</Link></p>
        </div>
        <SeasonTimeline compact />
      </section>

      {r && (
        <section className="section">
          <div className="section-head">
            <div><p className="eyebrow">Round programme</p><h2>{r.name}</h2></div>
            <p>
              {r.venue}, {r.town}. Held within the {r.festival}, which runs 11 December 2026 to 2 January 2027
              (<a href={GUIDE.festivalSource} target="_blank" rel="noreferrer">source</a>).{" "}
              <a href={`https://www.google.com/maps?q=${r.lat},${r.lng}`} target="_blank" rel="noreferrer">View venue on map</a>.
            </p>
          </div>
          <div className="challenge-grid">
            {s.challenges.map((c) => (
              <article key={c.id} className="challenge">
                <div className="ch-photo" style={{ backgroundImage: `url(/photos/${c.id}.jpg)` }}>
                  <span className="ch-num">{String(c.order).padStart(2, "0")}</span>
                  {PHOTO_CREDIT[c.id] && <span className="ch-credit">{PHOTO_CREDIT[c.id]}</span>}
                </div>
                <div className="challenge-body">
                  <div className="challenge-top">
                    <span className="type">{c.type}</span>
                    <span className={`pill ${c.status}`}>{STATUS_LABEL[c.status]}</span>
                  </div>
                  <h3>{c.title}</h3>
                  <p>{c.description}</p>
                  <small>Judged by {c.judgeRole}</small>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <div><p className="eyebrow">Plan your visit</p><h2>Getting to Liwa</h2></div>
          <p>Checked against public sources on 15 December 2026. Times and fares change, so confirm before you travel. <Link href="/visit">Full visitor guide</Link></p>
        </div>
        <div className="travel-grid">
          <article className="info-card">
            <h3>By train</h3>
            <p>{TRAINS.summary}</p>
            <p>{TRAINS.festival} Abu Dhabi departures: {TRAINS.toLiwa.join(", ")}.</p>
            <small><a href={SRC.railFestival} target="_blank" rel="noreferrer">Source</a></small>
          </article>
          <article className="info-card">
            <h3>By car</h3>
            <ul>{DRIVE.slice(0, 3).map((d) => <li key={d}>{d}</li>)}</ul>
            <small><a href={SRC.liwaGuide} target="_blank" rel="noreferrer">Source</a></small>
          </article>
          <article className="info-card">
            <h3>Where to stay</h3>
            <ul>{STAYS.slice(0, 4).map((s) => <li key={s.name}>{s.name}, {s.where}</li>)}</ul>
            <small><Link href="/visit">More places to stay and see</Link></small>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div><p className="eyebrow">Who in Al Dhafra gains</p><h2>Built to keep money in the region</h2></div>
          <p>{GUIDE.souqNote} <Link href="/about">About Dhafra7</Link></p>
        </div>
        <div className="sel-steps">
          {BENEFITS.map((b, i) => (
            <div key={b.who}><span className="role-num">{String(i + 1).padStart(2, "0")}</span><b>{b.who}</b><p>{b.gain}</p></div>
          ))}
        </div>
      </section>


      <section className="crew-band on-dark">
        <div className="inner">
          <div>
            <p className="eyebrow">Youth Crew Programme</p>
            <h2>Delivered by the people of Al Dhafra</h2>
            <p>
              Every round is staffed by young residents of the region: ushers, marshal assistants, camera assistants, presenters
              and souq staff. Each completes a certification module before their first paid shift, and every hour is recorded.
            </p>
            <Link className="btn" href="/crew">Apply to the crew</Link>
          </div>
          <div className="facts">
            <div><span>Eligibility</span><b>Ages 16 to 30</b></div>
            <div><span>Rate (simulation)</span><b>AED 40 / hour</b></div>
            <div><span>Training</span><b>Certified module</b></div>
            <div><span>Licence</span><b>Not required</b></div>
          </div>
        </div>
      </section>
    </main>
  );
}
