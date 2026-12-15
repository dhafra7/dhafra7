import Image from "next/image";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import ChallengeDetails from "@/components/ChallengeDetails";
import LiwaBackdrop from "@/components/LiwaBackdrop";
import Standings, { hasFinalResults } from "@/components/Standings";
import { STATUS_LABEL } from "@/components/status";
import { publicState } from "@/lib/api";
import { BENEFITS, SEASON, SRC } from "@/lib/content";
import type { Round } from "@/lib/types";
import "./home.css";

// Served from cache and rebuilt in the background at most every 10 seconds, so the
// homepage opens instantly; /table and /overlay show results live.
export const revalidate = 10;

const weekendStatus = { now: "Simulation", planned: "Planned", proposed: "Proposed", final: "Final" };

function Calendar() {
  return (
    <section className="home-calendar section">
      <div className="section-head">
        <h2>Season calendar</h2>
        <Link className="go" href="/season">Full season <Arrow /></Link>
      </div>
      <ol>
        {SEASON.map((stop) => {
          // The full calendar includes weekdays, the year and any proposed date label.
          const weekend = stop.when.match(/Fri (\d+) – Sat (\d+ \w+)/);
          return (
            <li key={stop.round} className={stop.status}>
              <span className="label">{stop.round} · {stop.month.slice(-4)}</span>
              <b>{weekend ? `${weekend[1]}–${weekend[2]}` : stop.when}</b>
              <div>{stop.place}</div>
              <small>{weekendStatus[stop.status]}</small>
            </li>
          );
        })}
      </ol>
      <p>Dates after Round 1 are provisional. The spring round at Al Mirfa needs a host partner.</p>
    </section>
  );
}

function Fixture({ round, map }: { round: Round; map: string }) {
  const start = new Date(round.startsOn);
  const end = new Date(round.endsOn);
  const month = end.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

  return (
    <section className="home-fixture" aria-label="Next round">
      <div className="wrap">
        <div className="date">
          <b>{start.getUTCDate()}–{end.getUTCDate()}</b>
          <span className="label">{month}</span>
        </div>
        <div className="event">
          <div className="row">
            <h2>{round.name.replace(": ", " · ")}</h2>
            {round.isSimulation && <span className="badge simulation">Simulation</span>}
          </div>
          <p>{round.festival}</p>
        </div>
        <div className="venue">
          <b className="label">Venue</b>
          <a href={map} target="_blank" rel="noreferrer">{round.venue} <Arrow diagonal /></a>
        </div>
        <Link className="btn secondary" href="/visit">Plan your visit <Arrow /></Link>
      </div>
    </section>
  );
}

// Photo credits shown on the challenge cards (placeholder images, licence not yet cleared).
const PHOTO_CREDIT: Record<string, string> = { c1: "Photo © Ira Block", c3: "Photo: MadGuru.dk" };

export default async function Home() {
  const { round, challenges, standings } = await publicState();
  const map = round ? `https://www.google.com/maps?q=${round.lat},${round.lng}` : "";

  return (
    <main className="full-bleed home">
      <section className="land on-dark home-hero">
        <LiwaBackdrop />
        <div className="wrap">
          <div className="eyebrow">Season 2026–27 <span lang="ar" dir="rtl">بطولة الظفرة</span></div>
          <h1>Al Dhafra<br />Championship</h1>
          <p>Seven teams, one for each emirate, compete in challenges at Al Dhafra’s festivals.</p>
          <div className="actions">
            <Link className="btn light" href="/join">Apply to compete <Arrow /></Link>
            <Link className="go" href="/season">Season calendar <Arrow /></Link>
          </div>
        </div>
      </section>

      {round && <Fixture round={round} map={map} />}

      <div className="wrap">
        <div className="home-round section">
          <section>
            <div className="section-head">
              <h2>Round programme</h2>
              {round && <span className="label">{round.town.split(",")[0]} &nbsp; / &nbsp; {String(round.number).padStart(2, "0")}</span>}
            </div>
            <div className="posters">
              {challenges.map((c) => (
                <article key={c.id}>
                  <div className="still">
                    <Image src={`/photos/${c.id}.jpg`} alt="" fill unoptimized />
                    <span>C{c.order}</span>
                    {PHOTO_CREDIT[c.id] && <small className="credit">{PHOTO_CREDIT[c.id]}</small>}
                  </div>
                  <div className="story">
                    <span className="label">{c.type}</span>
                    <h3>{c.title}</h3>
                    <p className={`badge ${c.status}`}>{STATUS_LABEL[c.status]}</p>
                    <ChallengeDetails
                      id={c.id}
                      order={c.order}
                      type={c.type}
                      title={c.title}
                      description={c.description}
                      judgeRole={c.judgeRole}
                      credit={PHOTO_CREDIT[c.id]}
                    />
                  </div>
                </article>
              ))}
            </div>
            {round?.isSimulation && (
              <p className="notice">
                <strong>Round {round.number} is a simulation.</strong> The festival, dates and venue are real.
                The teams, judges, scores and shifts are placeholders. No real event has been staged.{" "}
                <a href={SRC.liwaFestival} target="_blank" rel="noreferrer">Festival dates <Arrow diagonal /></a>
              </p>
            )}
          </section>
          <section>
            <div className="section-head">
              <h2>Standings</h2>
              <Link className="go" href="/table">Full table <Arrow /></Link>
            </div>
            <Standings standings={standings} challenges={challenges} compact />
            <div className="board-note">
              <span>
                {round?.isSimulation && "Simulation · "}
                {hasFinalResults(standings) ? "Final results only." : "No final results yet."}
              </span>
              <Link className="go" href="/overlay">Broadcast view <Arrow diagonal /></Link>
            </div>
          </section>
        </div>

        <Calendar />

        <section className="home-format section">
          <div>
            <h2>How it works</h2>
            <Link className="go" href="/about">About Dhafra7 <Arrow /></Link>
          </div>
          <p>
            Seven teams of up to five residents, one per emirate, compete in three challenges at every round.
            Each challenge awards <strong>7 points for first place down to 1 for seventh.</strong>{" "}
            Only final results count towards the season standings.
          </p>
        </section>

        <section className="home-benefits section">
          <h2>Who in Al Dhafra gains</h2>
          <div>
            {BENEFITS.map(({ who, gain }, i) => (
              <article key={who}>
                <h3><span className="step">{String(i + 1).padStart(2, "0")}</span>{who}</h3>
                <p>{gain}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="home-invitations on-dark">
        <div className="wrap">
          <div>
            <div className="eyebrow">Team applications are open</div>
            <h2>Compete for your emirate</h2>
            <p>Apply on your own for your emirate. Squads are picked through a shortlist and a trial.</p>
            <div className="actions">
              <Link className="btn light" href="/join">Apply to compete <Arrow /></Link>
              <Link className="go" href="/register">Team selection <Arrow /></Link>
            </div>
          </div>
          <div>
            <div className="eyebrow">Ages 16 to 30</div>
            <h2>Join the youth crew</h2>
            <p>Young people from Al Dhafra can train for paid shifts at the festival. Round 1 uses a simulated rate of AED 40 an hour.</p>
            <Link className="btn light" href="/crew">Apply to the crew <Arrow /></Link>
          </div>
        </div>
      </section>
      <div className="wrap home-quick">
        <Link className="go" href="/visit">Getting to Liwa <Arrow /></Link>
        <Link className="go" href="/judge">Judge a challenge <Arrow /></Link>
        <Link className="go" href="/feedback">Give tester feedback <Arrow /></Link>
      </div>
    </main>
  );
}
